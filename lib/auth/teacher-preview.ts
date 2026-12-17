import type { TeacherReviewDecision } from "./teacher-access-types";

const previewDecisionKey = "connectphl-preview-teacher-decision";

export function readTeacherPreviewDecision(): TeacherReviewDecision {
  try {
    const value = sessionStorage.getItem(previewDecisionKey);
    if (value === "rejected" || value === "revoked") return value;
  } catch { /* The sample can still be opened when browser storage is unavailable. */ }
  return "approved";
}

export function writeTeacherPreviewDecision(decision: TeacherReviewDecision) {
  try { sessionStorage.setItem(previewDecisionKey, decision); } catch { /* Preview only. */ }
}
