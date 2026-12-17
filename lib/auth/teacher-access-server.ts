import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getSupabaseConfig, type SupabaseConfig } from "@/lib/supabase/config";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import type { TeacherChallenge } from "./teacher-access-types";

const secureCookies = process.env.NODE_ENV === "production";
const challengeCookie = secureCookies ? "__Host-connectphl-teacher-challenge" : "connectphl-teacher-challenge";
const cookieOptions = { httpOnly: true, secure: secureCookies, sameSite: "strict" as const, path: "/" };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const unavailable = "Teacher sign-in is temporarily unavailable. Please try again later.";
const maxBodyBytes = 8192;

class AccessError extends Error {
  constructor(message: string, readonly status = 400, readonly retryAfterSeconds?: number) { super(message); }
}

type RpcResult = {
  ok?: boolean;
  code?: string;
  lease_id?: string;
  email?: string;
  account_type?: string;
  approval_status?: string;
  kind?: string;
  user_id?: string | null;
  expires_at?: string;
  resend_after?: string;
  state?: string;
  verified?: boolean;
  retry_after_seconds?: number;
};

export function requireReadyConfig(): SupabaseConfig & { secret: string } {
  const config = getSupabaseConfig();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (IS_MAIN_APP_TERMS_DEMO || !config || !secret || secret === config.key || secret.startsWith("sb_publishable_")) {
    throw new AccessError(unavailable, 503);
  }
  return { ...config, secret };
}

function client(config: SupabaseConfig, key = config.key) {
  // Per-request memory only. No intermediate Auth tokens reach browser storage
  // or cookies. Never reuse the service client for a user sign-in operation.
  return createSupabaseClient(config.url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

function services() {
  const config = requireReadyConfig();
  return { config, admin: client(config, config.secret), auth: client(config) };
}

function response(body: unknown, status = 200): NextResponse {
  const result = NextResponse.json(body, { status });
  result.headers.set("Cache-Control", "no-store, private, max-age=0");
  result.headers.set("Pragma", "no-cache");
  result.headers.set("Vary", "Cookie, Origin");
  return result;
}

function failure(error: unknown): NextResponse {
  unstable_rethrow(error);
  const known = error instanceof AccessError ? error : new AccessError(unavailable, 503);
  const result = response({ error: known.message, ...(known.retryAfterSeconds ? { retryAfterSeconds: known.retryAfterSeconds } : {}) }, known.status);
  if (known.retryAfterSeconds) result.headers.set("Retry-After", String(known.retryAfterSeconds));
  return result;
}

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  // Next can normalize request.url to an internal listener host. The incoming
  // Host is the browser's actual destination (and cannot be chosen by browser
  // JavaScript). Do not substitute an arbitrary X-Forwarded-Host header.
  const host = request.headers.get("host") || requestUrl.host;
  const protocol = request.headers.get("x-forwarded-proto") || requestUrl.protocol.slice(0, -1);
  let expectedOrigin: string | null = null;
  if (/^[a-z0-9.:[\]-]+$/i.test(host) && (protocol === "https" || protocol === "http")) {
    try { expectedOrigin = new URL(`${protocol}://${host}`).origin; } catch { /* Reject malformed hosts. */ }
  }
  if (!origin || origin !== expectedOrigin || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new AccessError("Open the sign-in page and try again.", 403);
  }
}

async function jsonBody(request: NextRequest, allowedKeys: string[]): Promise<Record<string, unknown>> {
  sameOrigin(request);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new AccessError("Send a valid sign-in request.", 400);
  }
  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (!Number.isFinite(declaredLength) || declaredLength > maxBodyBytes) throw new AccessError("The request is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new AccessError("Send a valid sign-in request.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new AccessError("The request is too large.", 413);
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  let body: unknown;
  try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw new AccessError("Send a valid sign-in request."); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !allowedKeys.includes(key))) {
    throw new AccessError("Send a valid sign-in request.");
  }
  return body as Record<string, unknown>;
}

function emailAddress(value: unknown): string {
  if (typeof value !== "string") throw new AccessError("Enter a valid email address.");
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AccessError("Enter a valid email address.");
  return email;
}
function rpcError(result: RpcResult): never {
  const retry = typeof result.retry_after_seconds === "number" ? Math.max(1, Math.ceil(result.retry_after_seconds)) : undefined;
  switch (result.code) {
    case "rate_limited": throw new AccessError("Please wait before requesting another code.", 429, retry || 60);
    case "locked": throw new AccessError("Too many incorrect attempts. Please wait and sign in again.", 429, retry);
    case "expired": throw new AccessError("This sign-in attempt has expired. Start again to get a fresh code.", 401);
    case "busy": throw new AccessError("A verification request is already in progress. Please try again shortly.", 409);
    case "account_mismatch": throw new AccessError("Teacher sign-in requires an approved school account.", 403);
    case "invalid_code": throw new AccessError("That code is invalid or expired. Check your email and try again.", 400);
    default: throw new AccessError(unavailable, 503);
  }
}

async function rpc(admin: SupabaseClient, name: string, parameters: Record<string, unknown>) {
  const { data, error } = await admin.rpc(name, parameters);
  if (error || !data || typeof data !== "object" || Array.isArray(data)) throw new AccessError(unavailable, 503);
  const result = data as RpcResult;
  if (result.ok !== true) rpcError(result);
  return result;
}

function challengeMetadata(result: RpcResult): TeacherChallenge {
  if (!result.email || result.account_type !== "teacher" || result.kind !== "login" ||
      !result.expires_at || !Number.isFinite(Date.parse(result.expires_at)) ||
      !result.resend_after || !Number.isFinite(Date.parse(result.resend_after))) {
    throw new AccessError(unavailable, 503);
  }
  return { expiresAt: result.expires_at, resendAfter: result.resend_after };
}

function challengeHash(request: NextRequest): string {
  const token = request.cookies.get(challengeCookie)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) throw new AccessError("Start sign-in again to request an access code.", 401);
  return hash(token);
}
function hash(token: string) { return createHash("sha256").update(token).digest("hex"); }
function clearChallenge(result: NextResponse) { result.cookies.set(challengeCookie, "", { ...cookieOptions, maxAge: 0 }); }

function validatedSessionId(token: string, user: User): string {
  // Called only after Auth's getUser(token) validates this exact token. Decoding
  // alone is not authentication; the database separately verifies Auth session ownership.
  let claims: { session_id?: unknown; sub?: unknown; exp?: unknown };
  try { claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")); }
  catch { throw new AccessError(unavailable, 503); }
  if (typeof claims.session_id !== "string" || !uuid.test(claims.session_id) || claims.sub !== user.id || typeof claims.exp !== "number" || claims.exp * 1000 <= Date.now()) {
    throw new AccessError(unavailable, 503);
  }
  return claims.session_id;
}

async function revokeProviderSession(admin: SupabaseClient, accessToken: string) {
  const { error } = await admin.auth.admin.signOut(accessToken, "local");
  // Already expired, revoked or missing sessions are also safely signed out.
  if (error && ![401, 403, 404].includes(error.status || 0)) throw new AccessError(unavailable, 503);
}

async function abort(admin: SupabaseClient, tokenHash: string, lease?: string) {
  await admin.rpc("auth_cancel_challenge", { p_token_hash: tokenHash, ...(lease ? { p_lease_id: lease } : {}) });
}

function providerError(error: { status?: number; code?: string } | null): never {
  if (error?.status === 429) throw new AccessError("Too many requests. Please wait before trying again.", 429, 60);
  if (error?.code === "invalid_credentials") throw new AccessError("Email or password is incorrect.", 401);
  if (error?.code === "email_not_confirmed") throw new AccessError("Confirm your email before signing in. Open your school invitation to confirm it.", 401);
  if (error?.status && error.status >= 500) throw new AccessError(unavailable, 503);
  throw new AccessError("We could not complete that request. Check your details and try again.", 400);
}

export async function startAccess(request: NextRequest): Promise<NextResponse> {
  let reserved: { admin: SupabaseClient; hash: string; lease: string } | null = null;
  let passwordSession: { admin: SupabaseClient; accessToken: string } | null = null;
  try {
    const body = await jsonBody(request, ["email", "password"]);
    let email = emailAddress(body.email);
    if (typeof body.password !== "string" || !body.password || body.password.length > 1024) {
      throw new AccessError("Enter your password.");
    }
    const { config, admin, auth } = services();
    const { data, error } = await auth.auth.signInWithPassword({ email, password: body.password });
    if (error || !data.session) providerError(error);
    passwordSession = { admin, accessToken: data.session.access_token };

    const verified = await auth.auth.getUser(data.session.access_token);
    const user = verified.data.user;
    if (verified.error || !user?.email || !user.email_confirmed_at) {
      throw new AccessError("Confirm your school email before signing in.", 401);
    }
    email = user.email.toLowerCase();
    const token = randomBytes(32).toString("hex");
    const tokenHash = hash(token);
    const started = await rpc(admin, "auth_start_challenge", {
      p_token_hash: tokenHash, p_email: email, p_account_type: "teacher", p_kind: "login",
      p_user_id: user.id, p_password_session_id: validatedSessionId(data.session.access_token, user),
    });
    if (!started.lease_id || !uuid.test(started.lease_id)) throw new AccessError(unavailable, 503);
    reserved = { admin, hash: tokenHash, lease: started.lease_id };

    // The password-only session never reaches the browser.
    await revokeProviderSession(admin, passwordSession.accessToken);
    passwordSession = null;
    const { error: sendError } = await client(config).auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (sendError) providerError(sendError);

    const ready = await rpc(admin, "auth_challenge_ready", { p_token_hash: tokenHash, p_lease_id: started.lease_id });
    const metadata = challengeMetadata(ready);
    const result = response(metadata);
    result.cookies.set(challengeCookie, token, { ...cookieOptions, maxAge: Math.max(1, Math.floor((Date.parse(metadata.expiresAt) - Date.now()) / 1000)) });
    reserved = null;
    return result;
  } catch (error) {
    if (reserved) await abort(reserved.admin, reserved.hash, reserved.lease).catch(() => {});
    if (passwordSession) await revokeProviderSession(passwordSession.admin, passwordSession.accessToken).catch(() => {});
    return failure(error);
  }
}

export async function resendAccessCode(request: NextRequest): Promise<NextResponse> {
  let reserved: { admin: SupabaseClient; hash: string; lease: string } | null = null;
  try {
    await jsonBody(request, []);
    const tokenHash = challengeHash(request);
    const { admin, auth } = services();
    const sending = await rpc(admin, "auth_resend_challenge", { p_token_hash: tokenHash });
    challengeMetadata(sending);
    if (!sending.lease_id || !uuid.test(sending.lease_id)) throw new AccessError(unavailable, 503);
    reserved = { admin, hash: tokenHash, lease: sending.lease_id };
    const { error } = await auth.auth.signInWithOtp({ email: emailAddress(sending.email), options: { shouldCreateUser: false } });
    if (error) providerError(error);
    const ready = await rpc(admin, "auth_challenge_ready", { p_token_hash: tokenHash, p_lease_id: sending.lease_id });
    reserved = null;
    return response(challengeMetadata(ready));
  } catch (error) {
    if (reserved) await abort(reserved.admin, reserved.hash, reserved.lease).catch(() => {});
    return failure(error);
  }
}

export async function verifyAccessCode(request: NextRequest): Promise<NextResponse> {
  let locked: { admin: SupabaseClient; hash: string; lease: string } | null = null;
  let pendingSession: { admin: SupabaseClient; accessToken: string; userId?: string; sessionId?: string } | null = null;
  try {
    const body = await jsonBody(request, ["code"]);
    if (typeof body.code !== "string" || !/^[0-9]{6}$/.test(body.code.trim())) throw new AccessError("Enter the six-digit code from your email.");
    const tokenHash = challengeHash(request);
    const { config, admin, auth } = services();
    const challenge = await rpc(admin, "auth_lock_challenge", { p_token_hash: tokenHash });
    challengeMetadata(challenge);
    const email = emailAddress(challenge.email);
    if (!challenge.lease_id || !uuid.test(challenge.lease_id)) throw new AccessError(unavailable, 503);
    locked = { admin, hash: tokenHash, lease: challenge.lease_id };
    const { data, error } = await auth.auth.verifyOtp({ email, token: body.code.trim(), type: "email" });
    if (error || !data.session) {
      const { data: failed, error: failedError } = await admin.rpc("auth_fail_challenge", { p_token_hash: tokenHash, p_lease_id: challenge.lease_id });
      locked = null;
      if (failedError) throw new AccessError(unavailable, 503);
      rpcError((failed || { code: "invalid_code" }) as RpcResult);
    }
    pendingSession = { admin, accessToken: data.session.access_token };
    const verified = await auth.auth.getUser(data.session.access_token);
    const user = verified.data.user;
    if (verified.error || !user || !user.email || !user.email_confirmed_at || user.email.toLowerCase() !== email || user.id !== challenge.user_id) {
      throw new AccessError("This code does not belong to this sign-in attempt. Please start again.", 401);
    }
    const sessionId = validatedSessionId(data.session.access_token, user);
    pendingSession.userId = user.id;
    pendingSession.sessionId = sessionId;
    const completed = await rpc(admin, "auth_finish_challenge", { p_token_hash: tokenHash, p_lease_id: challenge.lease_id, p_user_id: user.id, p_session_id: sessionId });
    locked = null;
    if (completed.verified !== true || completed.account_type !== "teacher" || completed.approval_status !== "approved") {
      throw new AccessError(unavailable, 503);
    }
    const result = response({ verified: true });
    const sessionClient = createServerClient(config.url, config.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (entries) => entries.forEach(({ name, value, options }) => result.cookies.set(name, value, options)),
      },
    });
    const published = await sessionClient.auth.setSession({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
    if (published.error || !published.data.session || published.data.user?.id !== user.id) throw new AccessError(unavailable, 503);
    // Ensure the exact session written to cookies retains the registered id,
    // even if the SDK refreshed it while publishing the session.
    if (validatedSessionId(published.data.session.access_token, user) !== sessionId) throw new AccessError(unavailable, 503);
    clearChallenge(result);
    pendingSession = null;
    return result;
  } catch (error) {
    if (locked) await abort(locked.admin, locked.hash, locked.lease).catch(() => {});
    if (pendingSession) {
      const pending = pendingSession;
      if (pending.userId && pending.sessionId) {
        try { await pending.admin.rpc("auth_revoke_session_admin", { p_session_id: pending.sessionId, p_user_id: pending.userId }); }
        catch { /* No cookies were published. Also revoke the underlying Auth session below. */ }
      }
      await revokeProviderSession(pending.admin, pending.accessToken).catch(() => {});
    }
    return failure(error);
  }
}

export async function cancelAccess(request: NextRequest): Promise<NextResponse> {
  try {
    await jsonBody(request, []);
    const token = request.cookies.get(challengeCookie)?.value;
    if (token && /^[0-9a-f]{64}$/.test(token)) {
      const { admin } = services();
      await rpc(admin, "auth_cancel_challenge", { p_token_hash: hash(token) });
    }
    const result = response({ ok: true });
    clearChallenge(result);
    return result;
  } catch (error) {
    return failure(error);
  }
}
