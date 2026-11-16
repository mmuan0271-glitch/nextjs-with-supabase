import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseConfig } from "../supabase/config";
import { ProfileError, validateSmartProfileInput } from "./validation";

export type SmartProfile = { userId: string; age: number; gradeLevel: number; zipCode: string };
export type SensitiveAgreement = { id: string; version: string; title: string; body: string };

function profileError(error: unknown): ProfileError {
  if (error instanceof ProfileError) return error;
  const details = error && typeof error === "object" ? error as { code?: string; message?: string } : {};
  if (/guardian approval/i.test(details.message ?? "")) {
    return new ProfileError("Verified guardian approval is required before saving an under-13 profile. You can continue as a guest.", "guardian");
  }
  if (details.code === "23505") return new ProfileError("A profile already exists. Open your saved profile to make changes.", "exists");
  if (/current published|agreement/i.test(details.message ?? "")) {
    return new ProfileError("The agreement has changed. Read and accept the current version before saving.", "agreement");
  }
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details.code ?? "")) {
    return new ProfileError("Profile setup is unavailable. You can still browse as a guest.", "unavailable");
  }
  return new ProfileError("We couldn’t save your profile. Check your connection and try again.", "save");
}

function readProfile(row: unknown, userId: string): SmartProfile {
  if (!row || typeof row !== "object" || Array.isArray(row)) throw new ProfileError("We couldn’t confirm your saved profile.", "save");
  const p = row as Record<string, unknown>;
  if (p.user_id !== userId || typeof p.age !== "number" || !Number.isInteger(p.age)
    || p.age < 1 || p.age > 120 || typeof p.grade_level !== "number"
    || !Number.isInteger(p.grade_level) || p.grade_level < 1 || p.grade_level > 12
    || typeof p.zip_code !== "string" || !/^[0-9]{5}$/.test(p.zip_code)) {
    throw new ProfileError("We couldn’t confirm your saved profile.", "save");
  }
  return { userId, age: p.age, gradeLevel: p.grade_level, zipCode: p.zip_code };
}

async function currentAgreement(client: SupabaseClient): Promise<SensitiveAgreement | null> {
  const { data, error } = await client.from("consent_documents")
    .select("id,version,title,body,published_at,current_for_onboarding")
    .eq("current_for_onboarding", true).lte("published_at", new Date().toISOString()).maybeSingle();
  if (error) throw profileError(error);
  if (!data) return null;
  if (typeof data.id !== "string" || typeof data.version !== "string" || !data.version
    || typeof data.title !== "string" || !data.title || typeof data.body !== "string"
    || data.body.length < 40 || data.current_for_onboarding !== true
    || typeof data.published_at !== "string" || !Number.isFinite(Date.parse(data.published_at))
    || Date.parse(data.published_at) > Date.now()) {
    throw new ProfileError("The current agreement is unavailable. You can still browse as a guest.", "unavailable");
  }
  return { id: data.id, version: data.version, title: data.title, body: data.body };
}

/** Published content can be read before signup without opening a student profile. */
export async function loadSensitiveAgreement(client: SupabaseClient) {
  return currentAgreement(client);
}

/** Pass a fresh, per-request Supabase user client, never an admin/service client. */
export async function loadSmartProfile(client: SupabaseClient) {
  try {
    const { data: identity, error } = await client.auth.getUser();
    if (error || !identity.user?.id) throw new ProfileError("Sign in to open your private profile.", "auth");
    const userId = identity.user.id;
    const { data, error: readError } = await client.from("profiles")
      .select("user_id,age,grade_level,zip_code").eq("user_id", userId).maybeSingle();
    if (readError) throw profileError(readError);
    return { userId, profile: data ? readProfile(data, userId) : null, agreement: await currentAgreement(client) };
  } catch (error) { throw profileError(error); }
}

type RepositoryOptions = {
  // Bind this to the account that rendered the form using trusted server-side
  // action/session context. It is only a stale-form precondition, never owner
  // authority and never an RPC argument or untrusted form field.
  expectedUserId: string;
  // Trusted server-side composition/test seam; never take this from request data.
  createAuthorizedClient?: (verifiedToken: string) => SupabaseClient;
};

/** Owner always comes from the verified token, never a form/URL user identifier. */
export async function saveSmartProfile(client: SupabaseClient, value: unknown,
  mode: "create" | "update", options: RepositoryOptions): Promise<SmartProfile> {
  const input = validateSmartProfileInput(value);
  if (mode !== "create" && mode !== "update") throw new ProfileError("Choose a valid profile action.", "invalid");
  if (!options || typeof options.expectedUserId !== "string"
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(options.expectedUserId)) {
    throw new ProfileError("Reload your profile before entering your details.", "auth");
  }
  try {
    const { data: session, error: sessionError } = await client.auth.getSession();
    const token = session.session?.access_token;
    if (sessionError || !token) throw new ProfileError("Sign in again to save your profile.", "auth");
    const { data: identity, error: identityError } = await client.auth.getUser(token);
    if (identityError || !identity.user?.id) throw new ProfileError("Sign in again to save your profile.", "auth");
    if (identity.user.id !== options.expectedUserId) {
      throw new ProfileError("Your signed-in account has changed. Reload your profile before saving.", "auth");
    }

    const pinned = options.createAuthorizedClient ? options.createAuthorizedClient(token) : (() => {
      const config = requireSupabaseConfig();
      return createClient(config.url, config.key, {
        accessToken: async () => token,
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
    })();
    const agreement = await currentAgreement(pinned);
    if (!agreement || agreement.id !== input.agreementId) {
      throw new ProfileError("Read and accept the current published sensitive-data agreement before saving.", "agreement");
    }
    const { data, error } = await pinned.rpc(mode === "create" ? "complete_onboarding" : "update_profile", {
      p_age: input.age, p_grade_level: input.gradeLevel, p_zip_code: input.zipCode,
      p_document_id: agreement.id, p_accept_sensitive_terms: true,
    });
    if (error) throw profileError(error);
    const row = Array.isArray(data) && data.length === 1 ? data[0] : data;
    const saved = readProfile(row, identity.user.id);
    if (saved.age !== input.age || saved.gradeLevel !== input.gradeLevel || saved.zipCode !== input.zipCode) {
      throw new ProfileError("We couldn’t confirm that your changes were saved. Reload your profile to check.", "save");
    }
    return saved;
  } catch (error) { throw profileError(error); }
}
