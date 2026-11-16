// Fictional accounts for the isolated preview. These are never Supabase users.
export type DemoPersona = {
  id: string; user_id: string; label: string; role: "student" | "moderator";
  age: number; grade_level: number; zip_code: string;
};
export const DEMO_PERSONAS: DemoPersona[] = [
  { id: "student-13", user_id: "00000000-0000-4000-8000-000000000013", label: "Student, age 13 · Grade 9", role: "student", age: 13, grade_level: 9, zip_code: "19104" },
  { id: "student-15", user_id: "00000000-0000-4000-8000-000000000015", label: "Student, age 15 · Philadelphia", role: "student", age: 15, grade_level: 10, zip_code: "19104" },
  { id: "student-16-outside", user_id: "00000000-0000-4000-8000-000000000016", label: "Student, age 16 · outside eligible ZIP", role: "student", age: 16, grade_level: 11, zip_code: "19001" },
  { id: "adult-18", user_id: "00000000-0000-4000-8000-000000000018", label: "Student, age 18 · Philadelphia", role: "student", age: 18, grade_level: 12, zip_code: "19104" },
  { id: "student-19", user_id: "00000000-0000-4000-8000-000000000020", label: "Student, age 19 · Grade 12", role: "student", age: 19, grade_level: 12, zip_code: "19104" },
  { id: "moderator-18", user_id: "00000000-0000-4000-8000-000000000019", label: "Moderator demo account", role: "moderator", age: 18, grade_level: 12, zip_code: "19104" },
];
export const DEMO_PROFILE_COOKIE = "connectphl_demo_profile";
export const DEMO_PREFERENCES_COOKIE="connectphl_demo_preferences_v1";
