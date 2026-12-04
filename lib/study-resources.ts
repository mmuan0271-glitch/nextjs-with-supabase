export type StudyResource = {
  id: string;
  category: "education" | "opportunities" | "activities";
  title: string;
  provider: string;
  summary: string;
  url: string;
  interests: string[];
  keywords?: string[];
  details?: string;
  local?: { kind: string; location: string; eligibility: string; cost: string };
};

// Public provider information only. Specific enrollment records, including any
// 18+ programs, must use the database's eligibility and publication rules.
export const STUDY_RESOURCES:StudyResource[]=[
 {
  id: "resource-philly-library-leap",
  category: "education",
  title: "Library homework help",
  provider: "Free Library of Philadelphia",
  summary: "Ask about homework support through the library’s LEAP after-school program.",
  url: "https://libwww.freelibrary.org/programs/leap/",
  interests: ["academic-support"],
  keywords: ["tutoring"],
  local: { kind: "Homework help", location: "Participating Philadelphia libraries", eligibility: "School-age students", cost: "Ask your branch" },
  details: "The Literacy Enrichment Afterschool Program (LEAP) supports school-age students. Ask your library branch about its schedule and which grades it serves.",
 },
 {
  id: "resource-philly-goes-to-college",
  category: "education",
  title: "PhillyGoes2College",
  provider: "PhillyGoes2College",
  summary: "Find help planning for college, applying, and paying for school.",
  url: "https://phillygoes2college.org/",
  interests: ["academic-support", "college-careers"],
  local: { kind: "College planning", location: "Philadelphia-focused online resources", eligibility: "High school students", cost: "Check with provider" },
 },
 {
  id: "resource-philly-education-fund",
  category: "education",
  title: "College Access Program",
  provider: "Philadelphia Education Fund",
  summary: "Explore college and career advising for students at participating schools.",
  url: "https://philaedfund.org/",
  interests: ["academic-support", "college-careers"],
  local: { kind: "College advising", location: "Participating Philadelphia schools", eligibility: "Check participating schools", cost: "Check with provider" },
  details: "Contact the Philadelphia Education Fund or your school counselor to ask whether your school participates, who can join, and when advising is available.",
 },
 {
  id: "resource-philly-c2l",
  category: "opportunities",
  title: "Career Connected Learning PHL",
  provider: "Career Connected Learning PHL",
  summary: "Explore work experience and career programs for Philadelphia youth.",
  url: "https://c2lphl.org/",
  interests: ["college-careers"],
  keywords: ["internships", "summer jobs"],
  local: { kind: "Youth work experience", location: "Philadelphia", eligibility: "Varies by placement", cost: "Check with provider" },
  details: "Use the provider’s youth program site to check ages, Philadelphia residency requirements, placement details, application dates, and whether a particular placement is paid.",
 },
 {
  id: "resource-philly-youth-commission",
  category: "opportunities",
  title: "Philadelphia Youth Commission",
  provider: "City of Philadelphia",
  summary: "Learn how young Philadelphians can help shape city policy.",
  url: "https://www.phila.gov/programs/philadelphia-youth-commission/",
  interests: ["community-service"],
  local: { kind: "Youth leadership", location: "Philadelphia", eligibility: "Check youth membership rules", cost: "Check with provider" },
  details: "Ask the City about current membership requirements, meeting access, and applications. Openings can change.",
 },
 {
  id: "resource-philly-youth-network",
  category: "opportunities",
  title: "Philadelphia Youth Network",
  provider: "Philadelphia Youth Network",
  summary: "Find youth career preparation and connections to local employers.",
  url: "https://www.pyninc.org/",
  interests: ["college-careers"],
  local: { kind: "Career readiness", location: "Philadelphia", eligibility: "Varies by program", cost: "Check with provider" },
 },
 {
  id: "resource-philly-rec-centers",
  category: "activities",
  title: "Activities at recreation centers",
  provider: "Philadelphia Parks & Recreation",
  summary: "Find a nearby recreation center and ask about youth activities.",
  url: "https://www.phila.gov/services/culture-recreation/find-a-playground-or-recreation-center/",
  interests: ["sports", "arts"],
  local: { kind: "Recreation directory", location: "Philadelphia recreation centers", eligibility: "Varies by activity", cost: "Varies by activity" },
  details: "The City lists local facilities. Contact the facility to learn about teen sports, arts, clubs, and hours.",
 },
 {
  id: "resource-philly-ost",
  category: "activities",
  title: "Find an after-school program",
  provider: "City of Philadelphia",
  summary: "Look up out-of-school-time activities during the school year.",
  url: "https://www.phila.gov/ost/program-locator/",
  interests: ["sports", "arts", "academic-support"],
  local: { kind: "After-school directory", location: "Philadelphia", eligibility: "Grades K–12 directory", cost: "Varies by program" },
  details: "The City’s out-of-school-time finder covers grades K–12. Contact the listed program to confirm schedules, fees, grade limits, and availability.",
 },
 {
  id: "resource-philly-summer",
  category: "activities",
  title: "Philadelphia summer programs",
  provider: "City of Philadelphia",
  summary: "Explore seasonal activities and camps for children and teens.",
  url: "https://www.phila.gov/summer-programs/",
  interests: ["sports", "arts"],
  local: { kind: "Summer program directory", location: "Philadelphia", eligibility: "Varies by program", cost: "Varies by program" },
  details: "Programming is seasonal. Use the City’s summer program finder and check dates, age limits, fees, and openings directly with the provider.",
 },
 {id:"resource-khan-academy",category:"education",title:"Khan Academy learning and practice",provider:"Khan Academy",summary:"Learn and practice at your own pace.",url:"https://www.khanacademy.org/",interests:["academic-support","stem"]},
 {id:"resource-sat-practice",category:"education",title:"College Board SAT practice",provider:"College Board",summary:"Find official SAT practice tools.",url:"https://satsuite.collegeboard.org/practice",interests:["academic-support","college-careers"]},
 {id:"resource-ap-students",category:"education",title:"AP courses and study resources",provider:"College Board · AP Students",summary:"Explore AP courses and study resources.",details:"Some classroom features require enrollment or teacher access. See the provider's current requirements.",url:"https://apstudents.collegeboard.org/",interests:["academic-support","stem","college-careers"]},
 {id:"resource-freecodecamp",category:"education",title:"freeCodeCamp coding curriculum",provider:"freeCodeCamp",summary:"Practice programming through projects.",details:"See the provider’s account and certificate requirements.",url:"https://www.freecodecamp.org/learn/",interests:["stem","college-careers"]},
 {id:"resource-bigfuture-planning",category:"opportunities",title:"BigFuture college planning",provider:"College Board · BigFuture",summary:"Explore college-planning tools.",url:"https://bigfuture.collegeboard.org/plan-for-college",interests:["college-careers"]},
 {id:"resource-bigfuture-aid",category:"opportunities",title:"BigFuture: paying for college",provider:"College Board · BigFuture",summary:"Learn about college costs, aid, and scholarships.",details:"Each award has its own eligibility and deadlines.",url:"https://bigfuture.collegeboard.org/pay-for-college",interests:["college-careers"]},
 {id:"resource-hack-club",category:"opportunities",title:"Hack Club workshop contributions",provider:"Hack Club",summary:"Learn how to contribute to an open-source workshop.",details:"Contributions are self-directed volunteering. Ask your school whether they count toward service hours.",url:"https://github.com/hackclub/hackclub/blob/main/CONTRIBUTING.md",interests:["stem","community-service"]},
 {id:"resource-music-lab",category:"activities",title:"Chrome Music Lab experiments",provider:"Chrome Music Lab",summary:"Try hands-on music experiments in your browser.",url:"https://musiclab.chromeexperiments.com/",interests:["music","arts"]},
 {id:"resource-scratch",category:"activities",title:"Scratch creative projects",provider:"Scratch",summary:"Explore creative coding projects, stories, and games.",details:"Check Scratch’s community rules and account requirements.",url:"https://scratch.mit.edu/",interests:["stem","arts","gaming"]},
];
