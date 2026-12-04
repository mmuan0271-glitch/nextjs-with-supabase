import "server-only";
import {STUDY_RESOURCES} from "./study-resources";
import {EMPTY_PREFERENCES,type MatchingPreferences} from "./matching";

export type ProgramCategory = "education" | "opportunities" | "activities";
export type EligibilityProfile = { age: number; grade_level: number; zip_code: string;gpa?:number|null };
export type SampleProgram = {
  id: string;
  category: ProgramCategory;
  title: string;
  organization: string;
  type: string;
  summary: string;
  description: string;
  minimumAge: number;
  maximumAge: number;
  minimumGrade: number;
  maximumGrade: number;
  eligibleZips: string[];
  cost: string;
  delivery: string;
  location: string;
  schedule: string;
  deadline: string;
  application: string;
  resourceUrl?:string;
  resourceEligibility?:string;
  local?:boolean;
  keywords?:string[];
  interestIds?:string[];
  sampleSlots?:string[];
  minimumGpa?:number;
};
export type VisibleProgram = SampleProgram & { residencyWarning: string | null;matchingInterestCount:number };

export const PROGRAM_CATEGORIES: {id: ProgramCategory; label: string; description: string}[] = [
  {id: "education", label: "Education", description: "Find support for your next learning goal."},
  {id: "opportunities", label: "Opportunities", description: "Explore a next step for your future."},
  {id: "activities", label: "Activities", description: "Make room for the things you enjoy."},
];

const PUBLIC_RESOURCES: SampleProgram[] = STUDY_RESOURCES.map(resource => ({
  id: resource.id,
  category: resource.category,
  title: resource.title,
  organization: resource.provider,
  type: resource.local?.kind ?? "Online resource",
  summary: resource.summary,
  description: resource.details ?? resource.summary,
  minimumAge: 0,
  maximumAge: 120,
  minimumGrade: 1,
  maximumGrade: 12,
  eligibleZips: [],
  cost: resource.local?.cost ?? "Check with provider",
  delivery: resource.local ? "See provider" : "Online",
  location: resource.local?.location ?? "Online",
  schedule: resource.local ? "Check the provider’s current schedule" : "Explore at your own pace",
  deadline: "Check with provider",
  application: "Visit the provider to confirm current eligibility, fees, and dates. ConnectPHL does not share your Smart Profile with the provider.",
  resourceUrl: resource.url,
  resourceEligibility: resource.local?.eligibility ?? "Check with provider",
  local: !!resource.local,
  keywords: resource.keywords,
  interestIds: resource.interests,
}));

// Fictional fixtures for the isolated preview. They are never described as
// verified providers and have no real application links. Keep them server-only:
// restricted program metadata must not be included in the browser bundle.
const SAMPLE_PROGRAMS: SampleProgram[] = [
  ...PUBLIC_RESOURCES,
  {
    id: "sample-neighborhood-tutoring", category: "education", title: "Neighborhood tutoring circle",interestIds:["academic-support","stem"],sampleSlots:["2:16","4:16"],
    organization: "Sample Learning Collective", type: "Tutoring",
    summary: "Build confidence in math and reading with a small group.",
    description: "This fictional program shows how a tutoring listing would explain the support students receive. A small-group session includes practice time and help with questions from school.",
    minimumAge: 12, maximumAge: 18, minimumGrade: 6, maximumGrade: 12, eligibleZips: [],
    cost: "Free · $0", delivery: "In person", location: "Sample community learning center · ZIP 19104",
    schedule: "Tuesday and Thursday, 4–5pm · sample schedule", deadline: "Rolling enrollment · sample",
    application: "A verified provider’s application instructions would appear here. This sample does not accept applications.",
  },
  {
    id: "sample-stem-certification", category: "education", title: "STEM skills lab",interestIds:["stem"],sampleSlots:["6:10","6:11"],minimumGpa:3,
    organization: "Sample Skills Studio", type: "Certification preparation",
    summary: "Try hands-on projects and explore a technical certification path.",
    description: "This fictional listing demonstrates a low-cost course. Students would learn through guided projects and receive information about possible next steps in training.",
    minimumAge: 14, maximumAge: 17, minimumGrade: 8, maximumGrade: 12, eligibleZips: [],
    cost: "$15 per week · sample fee", delivery: "Online", location: "Online · sample program",
    schedule: "Saturday, 10am–noon · sample schedule", deadline: "May 31, 2027 · sample deadline",
    application: "A real listing would link to the provider’s reviewed application page. No application is available for this fictional program.",
  },
  {
    id: "sample-youth-mentorship", category: "opportunities", title: "Youth career mentorship",interestIds:["college-careers"],sampleSlots:["3:16"],
    organization: "Sample Future Network", type: "Mentorship",
    summary: "Explore careers with a mentor and plan a small personal project.",
    description: "This fictional mentorship shows how an opportunity can describe its goals, time commitment, and residency requirements. It includes career conversations and project planning.",
    minimumAge: 13, maximumAge: 17, minimumGrade: 7, maximumGrade: 12, eligibleZips: ["19104", "19143"],
    cost: "Free · $0", delivery: "Hybrid", location: "Sample youth center · ZIP 19104, plus online sessions",
    schedule: "Wednesday, 4–5pm · sample schedule", deadline: "June 15, 2027 · sample deadline",
    application: "The live provider would review applications. This is a sample opportunity and cannot be applied to.",
  },
  {
    id: "sample-community-volunteering", category: "opportunities", title: "Community volunteer team",interestIds:["community-service"],sampleSlots:["6:13","6:14"],
    organization: "Sample Neighborhood Partners", type: "Volunteering",
    summary: "Work with other students on a neighborhood service project.",
    description: "This fictional opportunity demonstrates a volunteer listing with a clear time commitment and age requirements. A real provider would explain any permission or supervision needed.",
    minimumAge: 12, maximumAge: 17, minimumGrade: 6, maximumGrade: 12, eligibleZips: [],
    cost: "Free · $0", delivery: "In person", location: "Sample public community venue · ZIP 19139",
    schedule: "Saturday, 1–3pm · sample schedule", deadline: "Rolling enrollment · sample",
    application: "No application is available. A verified listing would provide the organization’s instructions and application link.",
  },
  {
    id: "sample-creative-arts", category: "activities", title: "Creative arts studio",interestIds:["arts","music"],sampleSlots:["5:16","5:17"],
    organization: "Sample Arts House", type: "Arts and music",
    summary: "Make art, try music, and meet other students who enjoy creating.",
    description: "This fictional activity demonstrates how a low-cost arts program would explain its materials, meeting times, and eligible neighborhoods. The cost below is an example only.",
    minimumAge: 11, maximumAge: 17, minimumGrade: 6, maximumGrade: 12, eligibleZips: ["19139", "19143"],
    cost: "$5 per session · sample fee", delivery: "In person", location: "Sample arts center · ZIP 19143",
    schedule: "Friday, 4–6pm · sample schedule", deadline: "Rolling enrollment · sample",
    application: "This fictional activity does not take registrations. Real listings would link to reviewed registration information.",
  },
  {
    id: "sample-weekend-sports", category: "activities", title: "Weekend sports club",interestIds:["sports"],sampleSlots:["0:12","0:13"],
    organization: "Sample Youth Recreation", type: "Sports and clubs",
    summary: "Get active, learn a new skill, and enjoy being part of a team.",
    description: "This fictional sports activity shows a free program with a regular weekend schedule. A real listing would explain equipment, supervision, and the registration process.",
    minimumAge: 12, maximumAge: 17, minimumGrade: 6, maximumGrade: 12, eligibleZips: [],
    cost: "Free · $0", delivery: "In person", location: "Sample public recreation center · ZIP 19104",
    schedule: "Sunday, noon–2pm · sample schedule", deadline: "August 1, 2027 · sample deadline",
    application: "This sample club has no registration link. A real provider’s verified registration instructions would appear here.",
  },
  {
    id: "sample-adult-career-bridge", category: "opportunities", title: "Adult career bridge",
    organization: "Sample Career Institute", type: "Career program",
    summary: "An adult-only sample used to check eligibility enforcement.",
    description: "This fictional adult-only program is available only when the server has a usable profile showing an age of at least 18. Guest and minor responses exclude the listing and detail page.",
    minimumAge: 18, maximumAge: 24, minimumGrade: 12, maximumGrade: 12, eligibleZips: [],
    cost: "Free · $0", delivery: "Online", location: "Online · sample program",
    schedule: "Monday, 6–8pm · sample schedule", deadline: "September 1, 2027 · sample deadline",
    application: "There is no application for this fictional adult-only test program.",
  },
];

export function normalizeProgramCategory(value: unknown): ProgramCategory {
  return value === "opportunities" || value === "activities" ? value : "education";
}

function usableProfile(profile?: EligibilityProfile): EligibilityProfile | undefined {
  return profile && Number.isInteger(profile.age) && profile.age >= 1 && profile.age <= 120
    && Number.isInteger(profile.grade_level) && profile.grade_level >= 1 && profile.grade_level <= 12
    && /^[0-9]{5}$/.test(profile.zip_code) ? profile : undefined;
}

function canViewProgram(program: SampleProgram, profile?: EligibilityProfile): boolean {
  const me = usableProfile(profile);
  if (!me) return program.minimumAge < 18 && program.minimumGpa===undefined;
  return me.age >= program.minimumAge && me.age <= program.maximumAge
    && me.grade_level >= program.minimumGrade && me.grade_level <= program.maximumGrade
    && (program.minimumGpa===undefined||(me.gpa!=null&&me.gpa>=program.minimumGpa));
}

function visibleProgram(program: SampleProgram, profile?: EligibilityProfile,preferences=EMPTY_PREFERENCES): VisibleProgram {
  const me = usableProfile(profile);
  return {...program,matchingInterestCount:(program.interestIds??[]).filter(id=>preferences.interestIds.includes(id)).length, residencyWarning: program.eligibleZips.length === 0 ? null
    : !me ? "Residency restricted: check the eligible ZIP codes before applying."
    : !program.eligibleZips.includes(me.zip_code) ? "Residency warning: your ZIP code is outside this program’s eligible area."
    : null};
}

export function getVisiblePrograms(category: ProgramCategory, profile?: EligibilityProfile,preferences:MatchingPreferences=EMPTY_PREFERENCES): VisibleProgram[] {
  return SAMPLE_PROGRAMS.filter(program => program.category === category && canViewProgram(program, profile))
    .map(program => visibleProgram(program, profile,preferences));
}

export function findVisibleProgram(id: string, profile?: EligibilityProfile): VisibleProgram | null {
  const program = SAMPLE_PROGRAMS.find(candidate => candidate.id === id);
  return program && canViewProgram(program, profile) ? visibleProgram(program, profile) : null;
}

export function findPublicResource(id: string): VisibleProgram | null {
  const program = PUBLIC_RESOURCES.find(candidate => candidate.id === id);
  return program ? visibleProgram(program) : null;
}
