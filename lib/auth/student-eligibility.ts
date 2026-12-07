export const STUDENT_ELIGIBILITY = { minAge: 13, maxAge: 19, minGrade: 9, maxGrade: 12 } as const;
export const HIGH_SCHOOL_DATA_AGREEMENT_VERSION = "connectphl-high-school-2026-11-16-v1";
export const STUDENT_ELIGIBILITY_MESSAGE = "Student accounts are for ages 13–19 in grades 9–12. You can still browse as a guest.";
export const STUDENT_GRADES: readonly number[] = Array.from(
  { length: STUDENT_ELIGIBILITY.maxGrade - STUDENT_ELIGIBILITY.minGrade + 1 },
  (_, index) => STUDENT_ELIGIBILITY.minGrade + index,
);

export function isStudentGrade(grade: unknown): grade is number {
  return typeof grade === "number" && STUDENT_GRADES.includes(grade);
}

export function isEligibleStudent(age: unknown, grade: unknown): boolean {
  return typeof age === "number" && Number.isInteger(age)
    && age >= STUDENT_ELIGIBILITY.minAge && age <= STUDENT_ELIGIBILITY.maxAge
    && isStudentGrade(grade);
}

export function registrationEligibility(metadata: unknown): { age: number; gradeLevel: number } | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  const values = metadata as Record<string, unknown>;
  return isEligibleStudent(values.connectphl_age, values.connectphl_grade_level)
    ? { age: values.connectphl_age as number, gradeLevel: values.connectphl_grade_level as number } : null;
}
