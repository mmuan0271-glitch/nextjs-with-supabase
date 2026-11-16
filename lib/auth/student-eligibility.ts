export const STUDENT_ELIGIBILITY = { minAge: 13, maxAge: 19, minGrade: 9, maxGrade: 12 } as const;
export const STUDENT_ELIGIBILITY_MESSAGE = "Student accounts are for ages 13–19 in grades 9–12. You can still browse as a guest.";

export function isEligibleStudent(age: unknown, grade: unknown): age is number {
  return typeof age === "number" && Number.isInteger(age) && age >= 13 && age <= 19
    && typeof grade === "number" && Number.isInteger(grade) && grade >= 9 && grade <= 12;
}

export function registrationEligibility(metadata: unknown): { age: number; gradeLevel: number } | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  const values = metadata as Record<string, unknown>;
  return isEligibleStudent(values.connectphl_age, values.connectphl_grade_level)
    ? { age: values.connectphl_age as number, gradeLevel: values.connectphl_grade_level as number } : null;
}
