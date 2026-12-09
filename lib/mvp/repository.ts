import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseConfig } from "../supabase/config";
import { isStudentGrade } from "../auth/student-eligibility";
import type { ProgramTime } from "../program-times";

export type Category = "education" | "opportunities" | "activities";
export type ProgramRecord = {
  program_id: string; category_id: Category; program_type: string; title: string;
  summary: string; organization_name: string; minimum_age: number;
  maximum_age: number | null; minimum_grade: number | null; maximum_grade: number | null;
  minimum_gpa: number | null; delivery_mode: string; venue_name: string | null;
  venue_zip_code: string | null; cost_kind: string; cost_amount: number;
  cost_details: string; source_url: string; application_url: string | null;
  application_deadline: string | null; residency_warning: string | null;
  matching_interest_count: number; schedule_match: boolean | null;
};
export type CreateGroupInput = {
  title: string; subject: string; gradeMin: number; gradeMax: number; meetingAt: string;
  durationMinutes: number; deliveryMode: "online" | "in_person" | "hybrid";
  locationDetails?: string; meetingUrl?: string; maxMembers?: number; description?: string;
};
export type ReportInput = {
  reason: "inappropriate_content" | "harassment" | "safety" | "incorrect_information" | "other";
  details?: string; programId?: string; groupId?: string; memberUserId?: string;
};
export class MvpDataError extends Error {
  constructor(message: string, public readonly code: "auth" | "invalid" | "unavailable" | "denied" | "failed") { super(message); }
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const groupColumns = "id,title,subject,description,grade_min,grade_max,meeting_at,duration_minutes,timezone,delivery_mode,max_members,status,moderation_status,created_at";
const reasons = new Set(["inappropriate_content", "harassment", "safety", "incorrect_information", "other"]);
function uuid(value: unknown): asserts value is string { if (typeof value !== "string" || !UUID.test(value)) throw new MvpDataError("Choose a valid resource.", "invalid"); }
function text(value: unknown, min: number, max: number): asserts value is string {
  if (typeof value !== "string" || value.trim().length < min || value.length > max) throw new MvpDataError("Check the information you entered.", "invalid");
}
function integer(value: unknown, min: number, max: number): asserts value is number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) throw new MvpDataError("Choose a valid grade, duration, or group size.", "invalid");
}
function https(value: unknown) {
  if (typeof value !== "string") return false;
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
}
function databaseError(error: unknown): MvpDataError {
  if (error instanceof MvpDataError) return error;
  const e = error && typeof error === "object" ? error as {code?: string; message?: string} : {};
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(e.code ?? "")) return new MvpDataError("This feature is unavailable while database setup is completed.", "unavailable");
  if (e.code === "42501") return new MvpDataError("This action needs an eligible profile, current consent, or trusted moderator access.", "denied");
  if (e.code === "23514") return new MvpDataError("Check the requirements. The group may be full, outside your grade, or missing required details.", "invalid");
  return new MvpDataError("We couldn’t complete that action. Refresh the page and try again.", "failed");
}
/** Per-request user client only. Never pass a service/admin client for a student. */
export async function browsePrograms(client: SupabaseClient, category?: Category): Promise<ProgramRecord[]> {
  if (category !== undefined && !["education", "opportunities", "activities"].includes(category)) throw new MvpDataError("Choose a category.", "invalid");
  const {data, error} = await client.rpc("browse_programs", {p_category_id: category ?? null});
  if (error) throw databaseError(error);
  if (!Array.isArray(data)) throw new MvpDataError("Program results are unavailable.", "failed");
  return data as ProgramRecord[];
}
/** Uses the same request identity and RLS as the catalog. Only load visible program IDs. */
export async function loadProgramTimes(client: SupabaseClient, programs: ProgramRecord[]) {
  const times: Map<string, ProgramTime[]> = new Map();
  if (!programs.length) return times;
  const ids = programs.map(program => program.program_id);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", dateStyle: "short" }).format(new Date());
  const minutes = (value: string) => {
    const [hour, minute, second = 0] = value.split(":").map(Number);
    return hour * 60 + minute + second / 60;
  };
  for (let start = 0; start < ids.length; start += 75) {
    // Page through the rows so an incomplete schedule never looks like a fit.
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await client.from("program_sessions")
        .select("program_id,weekday,starts_at,ends_at,first_date,last_date")
        .in("program_id", ids.slice(start, start + 75)).order("id").range(offset, offset + 499);
      if (error) return new Map<string, ProgramTime[]>();
      for (const row of data ?? []) {
        if (row.last_date && row.last_date < today) continue;
        const list = times.get(row.program_id) ?? [];
        list.push({
          day: row.weekday, start: minutes(row.starts_at), end: minutes(row.ends_at),
          firstDate: row.first_date, lastDate: row.last_date,
        });
        times.set(row.program_id, list);
      }
      if (!data || data.length < 500) break;
    }
  }
  for (const list of times.values()) list.sort((a, b) => a.day - b.day || a.start - b.start);
  return times;
}

/** Detail lookup uses the same server-side predicate as the listing, including 18+. */
export async function getProgram(client: SupabaseClient, id: string): Promise<ProgramRecord | null> {
  uuid(id);
  return (await browsePrograms(client)).find(p => p.program_id === id) ?? null;
}

type AuthorizedClientFactory = (verifiedToken: string) => SupabaseClient;
/** Pin the exact verified token so a concurrent account switch cannot retarget a write. */
async function authorized(client: SupabaseClient, factory?: AuthorizedClientFactory) {
  const {data: session, error: sessionError} = await client.auth.getSession();
  const token = session.session?.access_token;
  if (sessionError || !token) throw new MvpDataError("Sign in to use your private profile and study groups.", "auth");
  const {data: identity, error} = await client.auth.getUser(token);
  if (error || !identity.user?.id) throw new MvpDataError("Sign in again to continue.", "auth");
  const config = factory ? null : requireSupabaseConfig();
  const pinned = factory ? factory(token) : createClient(config!.url, config!.key, {
    accessToken: async () => token,
    auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false},
  });
  return {client: pinned, userId: identity.user.id};
}
async function mutation(client: SupabaseClient, name: string, args: Record<string, unknown>, factory?: AuthorizedClientFactory) {
  const owner = await authorized(client, factory);
  const {data, error} = await owner.client.rpc(name, args);
  if (error) throw databaseError(error);
  return data;
}
export async function listStudyGroups(client: SupabaseClient, factory?: AuthorizedClientFactory) {
  const owner = await authorized(client, factory);
  const {data, error} = await owner.client.from("study_groups").select(groupColumns).order("meeting_at");
  if (error) throw databaseError(error);
  return data ?? [];
}
export async function studyGroupDetails(client: SupabaseClient, id: string, factory?: AuthorizedClientFactory) {
  uuid(id);
  const owner = await authorized(client, factory);
  const group = await owner.client.from("study_groups").select(groupColumns).eq("id", id).maybeSingle();
  if (group.error) throw databaseError(group.error);
  if (!group.data) return null;
  const meeting = await owner.client.from("study_group_meeting_details").select("location_details,meeting_url").eq("group_id", id).maybeSingle();
  if (meeting.error) throw databaseError(meeting.error);
  const membership = await owner.client.from("study_group_memberships").select("role,status").eq("group_id", id).eq("user_id", owner.userId).maybeSingle();
  if (membership.error) throw databaseError(membership.error);
  const participants = await owner.client.from("study_group_memberships").select("user_id,role,status").eq("group_id", id).eq("status", "active");
  if (participants.error) throw databaseError(participants.error);
  return {group: group.data, meeting: meeting.data, membership: membership.data, participants: participants.data ?? []};
}
export async function createStudyGroup(client: SupabaseClient, value: CreateGroupInput, factory?: AuthorizedClientFactory): Promise<string> {
  text(value.title, 3, 120); text(value.subject, 2, 100);
  integer(value.gradeMin, 1, 12); integer(value.gradeMax, value.gradeMin, 12);
  integer(value.durationMinutes, 15, 240); integer(value.maxMembers ?? 8, 2, 30);
  if (!Number.isFinite(Date.parse(value.meetingAt)) || Date.parse(value.meetingAt) <= Date.now()
    || !["online", "in_person", "hybrid"].includes(value.deliveryMode)) throw new MvpDataError("Choose a future meeting and valid meeting mode.", "invalid");
  if (value.deliveryMode !== "online") text(value.locationDetails, 3, 500);
  if (value.deliveryMode !== "in_person" && !https(value.meetingUrl)) throw new MvpDataError("Use an HTTPS meeting link.", "invalid");
  if (value.description !== undefined) text(value.description, 0, 2000);
  const owner = await authorized(client, factory);
  if (!isStudentGrade(value.gradeMin)) {
    const { data, error } = await owner.client.from("profiles").select("grade_level").eq("user_id", owner.userId).maybeSingle();
    if (error) throw databaseError(error);
    if (!data || !Number.isInteger(data.grade_level) || isStudentGrade(data.grade_level)
      || data.grade_level < value.gradeMin || data.grade_level > value.gradeMax) {
      throw new MvpDataError("Choose a grade range from 9 to 12, with the minimum grade first.", "invalid");
    }
  }
  const { data, error } = await owner.client.rpc("create_study_group", {
    p_title: value.title.trim(), p_subject: value.subject.trim(), p_grade_min: value.gradeMin,
    p_grade_max: value.gradeMax, p_meeting_at: value.meetingAt, p_duration_minutes: value.durationMinutes,
    p_delivery_mode: value.deliveryMode, p_location_details: value.locationDetails?.trim() || null,
    p_meeting_url: value.meetingUrl?.trim() || null, p_max_members: value.maxMembers ?? 8,
    p_description: value.description?.trim() ?? "",
  });
  if (error) throw databaseError(error);
  uuid(data); return data;
}
export async function actOnStudyGroup(client: SupabaseClient, id: string, action: "join" | "leave" | "close", factory?: AuthorizedClientFactory) {
  uuid(id);
  const procedures = {join: "join_study_group", leave: "leave_study_group", close: "close_study_group"};
  if (!Object.hasOwn(procedures, action)) throw new MvpDataError("Choose a valid group action.", "invalid");
  await mutation(client, procedures[action], {p_group_id: id}, factory);
}
export async function submitReport(client: SupabaseClient, value: ReportInput, factory?: AuthorizedClientFactory): Promise<string> {
  if (!reasons.has(value.reason) || Boolean(value.programId) === Boolean(value.groupId)
    || value.memberUserId && !value.groupId) throw new MvpDataError("Choose one program, group, or group member to report.", "invalid");
  for (const id of [value.programId, value.groupId, value.memberUserId]) if (id !== undefined) uuid(id);
  if (value.details !== undefined) text(value.details, 1, 2000);
  const result = await mutation(client, "submit_report", {p_reason: value.reason, p_details: value.details?.trim() || null,
    p_program_id: value.programId ?? null, p_group_id: value.groupId ?? null, p_member_user_id: value.memberUserId ?? null}, factory);
  uuid(result); return result;
}
/** RLS limits students to their own reports and trusted staff to the safety queue. */
export async function listReports(client: SupabaseClient, factory?: AuthorizedClientFactory) {
  const owner = await authorized(client, factory);
  const {data, error} = await owner.client.from("reports").select("id,target_type,target_reference,reason,details,status,created_at,resolved_at").order("created_at", {ascending: false});
  if (error) throw databaseError(error);
  return data ?? [];
}
export async function moderateStudyGroup(client: SupabaseClient, groupId: string, status: "pending" | "approved" | "hidden", factory?: AuthorizedClientFactory) {
  uuid(groupId);
  if (!["pending", "approved", "hidden"].includes(status)) throw new MvpDataError("Choose a valid moderation status.", "invalid");
  await mutation(client, "moderate_study_group", {p_group_id: groupId, p_moderation_status: status}, factory);
}
export async function moderateGroupMember(client: SupabaseClient, groupId: string, memberUserId: string, factory?: AuthorizedClientFactory) {
  uuid(groupId); uuid(memberUserId);
  await mutation(client, "moderate_group_member", {p_group_id: groupId, p_member_user_id: memberUserId}, factory);
}
export async function moderateReport(client: SupabaseClient, reportId: string, status: "open" | "reviewing" | "resolved" | "dismissed", factory?: AuthorizedClientFactory) {
  uuid(reportId);
  if (!["open", "reviewing", "resolved", "dismissed"].includes(status)) throw new MvpDataError("Choose a valid report status.", "invalid");
  await mutation(client, "moderate_report", {p_report_id: reportId, p_status: status}, factory);
}
export async function withdrawConsent(client: SupabaseClient, factory?: AuthorizedClientFactory) {
  await mutation(client, "withdraw_consent", {}, factory);
}

export async function saveAvailability(client: SupabaseClient, slots: string[], factory?: AuthorizedClientFactory) {
  if (!Array.isArray(slots) || slots.length > 105 || slots.some(slot => typeof slot !== "string" || !/^[0-6]:(7|8|9|1[0-9]|2[01])$/.test(slot))) {
    throw new MvpDataError("Choose valid hours in the weekly grid.", "invalid");
  }
  await mutation(client, "replace_availability", { p_slots: [...new Set(slots)] }, factory);
}

export async function loadAvailability(client: SupabaseClient, factory?: AuthorizedClientFactory): Promise<string[]> {
  const owner = await authorized(client, factory);
  const { data, error } = await owner.client.from("student_availability").select("weekday,starts_at,ends_at").eq("user_id", owner.userId);
  if (error) throw databaseError(error);
  const slots = new Set<string>();
  for (const row of data ?? []) for (let hour = 7; hour <= 21; hour++) {
    const start = `${String(hour).padStart(2, "0")}:00:00`;
    const end = `${String(hour + 1).padStart(2, "0")}:00:00`;
    if (row.starts_at <= start && row.ends_at >= end) slots.add(`${row.weekday}:${hour}`);
  }
  return [...slots].sort();
}
