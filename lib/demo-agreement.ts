// Review copy only. Never publish this sample as an approved consent document.
export const DEMO_AGREEMENT_VERSION = "demo-v1";
export type DemoSignupConsent = {
  acceptedAt: string;
  agreementVersion: typeof DEMO_AGREEMENT_VERSION;
};
export type DemoProfileSnapshot = {
  details: { age: string; grade: string; zip: string };
  acceptedAt: string;
  agreementVersion: typeof DEMO_AGREEMENT_VERSION;
};
export const DEMO_AGREEMENT_SECTIONS = [
  { title: "The information you share", body: "A Smart Profile asks for your age, school grade, and five-digit ZIP code. You do not need to share your home address or precise GPS location." },
  { title: "How your information would be used", body: "ConnectPHL would use these details to help check program age and grade requirements and flag ZIP-code restrictions. Basic browsing would remain free, with a guest option available." },
  { title: "Keeping student profiles private", body: "The proposed policy is to keep student eligibility details private, never sell youth profiles, and never expose them to public searches or recruiting organizations. The final agreement must identify exactly who may access the information." },
  { title: "Your choices and requests", body: "Creating a Smart Profile is optional. You can choose guest browsing instead. Before launch, your team must add a real support contact, explain how to request changes or deletion, and define how long information is kept." },
  { title: "Your free-time calendar", body: "The calendar is available to guests. Remembering a schedule on this device is optional. Anyone using the same browser may see a saved plan. Turn off ‘Remember this schedule on this device’ to remove its saved copy. In this demo, profile details and agreement acceptance are not saved with your calendar." },
  { title: "Students under 13", body: "Verified guardian approval is required before creating a profile for a student under 13. The live app needs a reviewed guardian-verification process; checking a box is not guardian approval." },
];
