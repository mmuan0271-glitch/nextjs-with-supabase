"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { ProfileError } from "@/lib/profiles/validation";
import { saveSmartProfile, saveMatchingPreferences } from "@/lib/profiles/repository";
import {preferencesFromForm} from "@/lib/matching";
import { actOnStudyGroup, createStudyGroup, moderateGroupMember, moderateReport,
  moderateStudyGroup, MvpDataError, saveAvailability, submitReport, withdrawConsent,
  type CreateGroupInput, type ReportInput } from "./repository";

export type ActionResult = { ok: boolean; message: string; groupId?: string };

async function clientFor(expectedUserId: string) {
  if (IS_MAIN_APP_TERMS_DEMO) throw new MvpDataError("Real account actions are disabled in this preview.", "unavailable");
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user || data.user.id !== expectedUserId) {
    throw new MvpDataError("Your signed-in account has changed. Reload this page before saving.", "auth");
  }
  return client;
}

async function attempt(work: () => Promise<Omit<ActionResult, "ok">>): Promise<ActionResult> {
  try {
    const result = await work();
    revalidatePath("/", "layout");
    return { ok: true, ...result };
  } catch (error) {
    return { ok: false, message: error instanceof ProfileError || error instanceof MvpDataError
      ? error.message : "We couldn’t save that change. Please try again." };
  }
}

// expectedUserId is bound by the server that rendered the form. It is a stale
// form precondition; Supabase Auth and auth.uid() remain the actor authority.
export async function saveProfileAction(expectedUserId: string, mode: "create" | "update", form: FormData) {
  return attempt(async () => {
    const client = await clientFor(expectedUserId);
    await saveSmartProfile(client, { age: Number(form.get("age")),
      gradeLevel: Number(form.get("gradeLevel")), zipCode: form.get("zipCode"),
      agreementId: form.get("agreementId"), acceptSensitiveTerms: form.get("acceptSensitiveTerms") === "on" },
    mode, { expectedUserId });
    return { message: "Your Smart Profile is saved. Your program matches are up to date." };
  });
}

export async function withdrawProfileAction(expectedUserId: string, form: FormData) {
  return attempt(async () => {
    if (form.get("confirmWithdrawal") !== "on") throw new MvpDataError("Confirm that you want to withdraw consent.", "invalid");
    await withdrawConsent(await clientFor(expectedUserId));
    return { message: "Consent withdrawn and your Smart Profile removed. Your login account is still available." };
  });
}

export async function saveMatchingPreferencesAction(expectedUserId:string,form:FormData){
  return attempt(async()=>{
    let preferences;
    try{preferences=preferencesFromForm(form);}catch(error){throw new ProfileError(error instanceof Error?error.message:"Check your preferences.","invalid");}
    await saveMatchingPreferences(await clientFor(expectedUserId),preferences,{agreementId:String(form.get("agreementId")??""),accepted:form.get("acceptSensitiveTerms")==="on"},{expectedUserId});
    return {message:"Matching preferences saved. Your program matches are updated."};
  });
}

export async function createGroupAction(expectedUserId: string, form: FormData) {
  return attempt(async () => {
    const value: CreateGroupInput = {
      title: String(form.get("title") ?? ""), subject: String(form.get("subject") ?? ""),
      gradeMin: Number(form.get("gradeMin")), gradeMax: Number(form.get("gradeMax")),
      meetingAt: String(form.get("meetingAt") ?? ""), durationMinutes: Number(form.get("durationMinutes")),
      deliveryMode: String(form.get("deliveryMode")) as CreateGroupInput["deliveryMode"],
      locationDetails: String(form.get("locationDetails") ?? ""), meetingUrl: String(form.get("meetingUrl") ?? ""),
      maxMembers: Number(form.get("maxMembers")), description: String(form.get("description") ?? ""),
    };
    const groupId = await createStudyGroup(await clientFor(expectedUserId), value);
    return { message: "Your study group is saved and waiting for moderator approval.", groupId };
  });
}

export async function groupAction(expectedUserId: string, id: string, action: "join" | "leave" | "close", _form: FormData) {
  void _form;
  return attempt(async () => {
    await actOnStudyGroup(await clientFor(expectedUserId), id, action);
    return { message: action === "join" ? "You joined the study group." : action === "leave" ? "You left the study group." : "Study group closed." };
  });
}

export async function reportAction(expectedUserId: string, target: { programId?: string; groupId?: string; memberUserId?: string }, form: FormData) {
  return attempt(async () => {
    await submitReport(await clientFor(expectedUserId), { ...target,
      reason: String(form.get("reason")) as ReportInput["reason"],
      details: String(form.get("details") ?? "").trim() || undefined });
    return { message: "Your report was sent privately to the moderation team." };
  });
}

export async function moderationAction(expectedUserId: string, kind: "group" | "report" | "member", id: string, value: string, _form: FormData) {
  void _form;
  return attempt(async () => {
    const client = await clientFor(expectedUserId);
    if (kind === "group") await moderateStudyGroup(client, id, value as "pending" | "approved" | "hidden");
    else if (kind === "report") await moderateReport(client, id, value as "open" | "reviewing" | "resolved" | "dismissed");
    else if (kind === "member") await moderateGroupMember(client, id, value);
    else throw new MvpDataError("Choose a valid moderation action.", "invalid");
    return { message: "Moderation update saved." };
  });
}

export async function saveAvailabilityAction(expectedUserId: string, form: FormData) {
  return attempt(async () => {
    const raw = String(form.get("slots") ?? "");
    if (raw.length > 2048) throw new MvpDataError("Availability grid is too large.", "invalid");
    let slots;
    try { slots = JSON.parse(raw); } catch { throw new MvpDataError("Choose valid hours in the weekly grid.", "invalid"); }
    await saveAvailability(await clientFor(expectedUserId), slots);
    return { message: "Availability saved to your private profile. Your schedule matches are up to date." };
  });
}
