"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { IS_MAIN_APP_TERMS_DEMO } from "@/lib/main-app-demo";
import { createClient } from "@/lib/supabase/server";
import type { TeacherReviewResult } from "./teacher-access-types";

export async function reviewTeacherAccess(expectedUser: string, _previous: TeacherReviewResult, formData: FormData): Promise<TeacherReviewResult> {
  if (IS_MAIN_APP_TERMS_DEMO) return { message: "Use the sample reviewer in the preview.", error: true };
  const email = formData.get("email");
  const decision = formData.get("decision");
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      (decision !== "approved" && decision !== "rejected" && decision !== "revoked")) {
    return { message: "Enter a school email and choose a decision.", error: true };
  }
  if (decision === "approved" && formData.get("verified") !== "on") {
    return { message: "Confirm you verified the educator with their school.", error: true };
  }

  try {
    const client = await createClient();
    const { data: identity, error: identityError } = await client.auth.getUser();
    if (identityError || identity.user?.id !== expectedUser) {
      return { message: "Sign in with your administrator account and try again.", error: true };
    }
    const { error } = await client.rpc("review_teacher_access", { p_email: email.trim().toLowerCase(), p_decision: decision });
    if (error?.code === "22023") return { message: "Ask the educator to confirm their school account before review.", error: true };
    if (error?.code === "42501") return { message: "Only an authorized administrator can review another account.", error: true };
    if (error) return { message: "The decision could not be saved. Try again.", error: true };
    revalidatePath("/admin/teachers");
    return { message: `Teacher access ${decision === "rejected" ? "denied" : decision}.` };
  } catch (error) {
    unstable_rethrow(error);
    return { message: "The decision could not be saved. Try again.", error: true };
  }
}
