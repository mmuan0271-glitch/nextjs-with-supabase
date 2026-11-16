import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MvpDataError } from "./repository";

export type GroupSummary = {
  id: string; title: string; subject: string; description: string;
  grade_min: number; grade_max: number; meeting_at: string;
  duration_minutes: number; delivery_mode: string; max_members: number;
  status: "open" | "closed"; moderation_status: "pending" | "approved" | "hidden";
  member_count: number; is_owner: boolean; membership_role: "owner" | "member" | null;
  membership_status: "active" | "left" | "removed" | null;
};

export async function accountAccess(client: SupabaseClient) {
  const { data, error } = await client.rpc("get_account_access");
  if (error || !Array.isArray(data) || data.length !== 1
    || typeof data[0].is_staff !== "boolean" || typeof data[0].can_use_profile !== "boolean") {
    throw new MvpDataError("Account features are unavailable while database setup is completed.", "unavailable");
  }
  return { isStaff: data[0].is_staff as boolean, canUseProfile: data[0].can_use_profile as boolean };
}

export async function groupSummaries(client: SupabaseClient, id?: string): Promise<GroupSummary[]> {
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return [];
  const { data, error } = await client.rpc("browse_study_groups", { p_group_id: id ?? null });
  if (error || !Array.isArray(data)) {
    throw new MvpDataError("Study groups are unavailable while database setup is completed.", "unavailable");
  }
  return data as GroupSummary[];
}
