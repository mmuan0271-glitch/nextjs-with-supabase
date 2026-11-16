# Review candidate — high-school student registration and matching

Proposed version: `connectphl-high-school-2026-11-16-v1`.
This is a new version for review, not permission to overwrite the published agreement.

<!-- agreement-body -->
# ConnectPHL sensitive-data and privacy agreement

ConnectPHL is operated by Team Tech Nova. Contact mmuan0271@launchpadphilly.org for account, privacy or safety requests. Never email a password or verification code.

## Student eligibility and guest access

Public student registration is for students ages 13–19 in grades 9–12. Age and grade are self-reported; this is not independent school or identity verification. Other visitors can browse Education, Opportunities and Activities as guests. Basic discovery is free. The current public student signup does not provide teacher approval or permission to access student information.

## Registration and Smart Profile information

Registration asks for email, password, age and grade. Supabase Auth handles login credentials and stores the initial age/grade eligibility metadata with the account. Passwords are not copied into public profile tables. A private Smart Profile stores age, grade and a five-digit ZIP code. The app does not request a birth date, home address or precise GPS location.

Interests, a goal, GPA and free-time slots are optional matching details. Add only the information you want to use for matching. You can clear optional matching details and save again. Initial registration age/grade metadata is separate from the current Smart Profile; changing matching details does not change the account’s initial registration information.

## Matching and external resources

Backend rules hide adult-only programs from minor profiles and guests. Eligibility uses self-reported age, grade and any optional GPA. Out-of-zone ZIP restrictions produce warnings. Interests and availability can help compare options when programs include matching metadata and session times. Information may be incomplete; check the provider's full current requirements before applying.

College Board and other external services have their own terms and account requirements. Opening a resource does not submit an application, transfer your private Smart Profile, or guarantee admission, an award or a program place. ConnectPHL is not represented as a College Board-sponsored service or study group.

## Privacy and operators

Profiles and matching details are private through the app. Trusted backend operators may access necessary records for support and security. Youth profiles are not sold, made publicly searchable or supplied to recruiting organizations or program providers. Supabase and Vercel provide authentication/hosting and may process technical request/session information to operate the app.

## Calendar choices

Guest device storage is optional. Someone using the same browser may see a remembered plan. Turning off the device-storage option removes that copy. Availability saved with an eligible account is private and is used for schedule comparisons.

## Study groups and safety

Group topic starters are suggestions, not existing meetings. Real groups need a host, a future meeting time, and a public venue or online meeting link. New groups require moderator approval. Never enter a student home address. Exact meeting details are limited to authorized members and trusted moderators. Reports are private to their reporter and trusted moderation staff; a report queues human review.

## Consent, withdrawal and retention

Profile and preference saves require explicit acceptance of the current agreement. A receipt records the document and acceptance time with the authenticated user ID.

Withdrawing consent removes the Smart Profile, optional preferences and saved availability, closes owned groups and ends memberships. It does not delete the Auth account or its initial registration metadata, consent receipts, group records or safety reports. The current version does not implement scheduled deletion of those retained records. Contact support for account deletion, registration-metadata correction or other privacy/retention requests. Profile withdrawal is not complete account deletion.
