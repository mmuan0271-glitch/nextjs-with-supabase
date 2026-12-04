// Review copy only. Never publish this sample as an approved consent document.
export const DEMO_AGREEMENT_VERSION = "demo-high-school-v2";
export type DemoProfileSnapshot = {
  details: { age: string; grade: string; zip: string };
  acceptedAt: string;
  agreementVersion: typeof DEMO_AGREEMENT_VERSION;
};
export const DEMO_AGREEMENT_SECTIONS = [
  { title: "Student eligibility", body: "Student registration is for ages 13–19 in grades 9–12. Other visitors can browse as guests. Age and grade are self-reported, not independent school or identity verification." },
  { title: "The information you share", body: "Registration asks for age and grade along with login credentials. Supabase Auth holds the initial eligibility metadata. A private Smart Profile adds a five-digit ZIP code. Interests, a goal, GPA and availability are optional. We do not ask for a birth date, home address or precise GPS location. This preview uses fictional accounts and sample details only." },
  { title: "How your information would be used", body: "ConnectPHL would use these details to help check program age and grade requirements and flag ZIP-code restrictions. Basic browsing would remain free, with a guest option available." },
  { title: "Keeping student profiles private", body: "The proposed policy is to keep student eligibility details private, never sell youth profiles, and never expose them to public searches or recruiting organizations. The final agreement must identify exactly who may access the information." },
  { title: "Your choices and requests", body: "Basic browsing is free and does not require a profile. Optional matching details can be cleared and saved again. The published agreement lists the contact for account, privacy and safety requests. Withdrawing a live Smart Profile does not automatically delete the login account or safety records; those require the operator's account-deletion/retention process." },
  { title: "Your free-time calendar", body: "The calendar is available to guests. Remembering a schedule on this device is optional. Anyone using the same browser may see a saved plan. Turn off ‘Remember this schedule on this device’ to remove its saved copy. In this demo, profile details and agreement acceptance are not saved with your calendar." },
  { title: "Study resources and groups", body: "College Board and other resources have their own terms. Opening a resource does not transfer your Smart Profile or guarantee a place, admission or scholarship. Topic starters are not existing meetings. Fictional preview groups are labeled; real groups need a host, future meeting details and moderator approval." },
];
