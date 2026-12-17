export type TeacherChallenge = {
  expiresAt: string;
  resendAfter: string;
};

export type TeacherReviewDecision = "pending" | "approved" | "rejected" | "revoked";
export type TeacherReview = { school_email: string; status: TeacherReviewDecision };
export type TeacherReviewResult = { message: string; error?: boolean };
