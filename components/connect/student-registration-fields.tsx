"use client";

import { STUDENT_ELIGIBILITY, STUDENT_GRADES } from "@/lib/auth/student-eligibility";

export function StudentRegistrationFields({ age, grade, onAgeChange, onGradeChange }: {
  age: string; grade: string; onAgeChange: (value: string) => void; onGradeChange: (value: string) => void;
}) {
  return <fieldset className="grid min-w-0 gap-4 rounded-2xl border border-[#b5beca] p-4">
    <legend className="px-2 text-sm font-bold">Student eligibility</legend>
    <p className="text-sm leading-6">ConnectPHL student accounts are for ages 13–19 in grades 9–12. Browsing stays open to guests.</p>
    <div className="grid grid-cols-2 gap-4">
      <div className="auth-field"><label className="auth-label" htmlFor="signup-age">Age</label><input className="auth-input" id="signup-age" name="age" type="number" min={STUDENT_ELIGIBILITY.minAge} max={STUDENT_ELIGIBILITY.maxAge} step={1} required value={age} onChange={event => onAgeChange(event.target.value)} /></div>
      <div className="auth-field"><label className="auth-label" htmlFor="signup-grade">Grade</label><select className="auth-input" id="signup-grade" name="gradeLevel" required value={grade} onChange={event => onGradeChange(event.target.value)}><option value="" disabled>Choose grade</option>{STUDENT_GRADES.map(value => <option value={value} key={value}>Grade {value}</option>)}</select></div>
    </div>
    <p className="text-xs leading-5">These details are self-reported. We do not ask for a birth date or GPS location.</p>
  </fieldset>;
}
