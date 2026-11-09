# Study groups, reports, and moderation preview

This branch's isolated app copy includes `/study-groups`, `/study-groups/new`,
`/study-groups/[id]`, and `/moderation`. These flows use fictional groups,
profiles, meeting links, and reports. They never modify real accounts, Supabase
records, email, or main/production.

## Try the flow

1. Choose the 15-year-old sample profile on `/profile` and accept the sample
   agreement. Open Education → study groups.
2. Open Algebra practice circle. Its meeting link is not included in the
   nonmember response. Join to reveal the fictional meeting link and member list.
   Leave to remove access. Biology review team is deliberately full.
3. Create a group with a subject, grade range including your sample grade,
   future time, duration, capacity, and public location and/or HTTPS online link.
   It starts pending and is visible only to its creator and sample moderator.
4. Choose the Moderator demo account on `/profile`, then open `/moderation`.
   Approve the new group, or hide a group. Remove a nonowner member when needed.
   A removed member cannot immediately rejoin. Owners must close before leaving.
5. Send a sample group, member, or visible program report. Reporting creates a
   review item without automatically hiding content. Only shared active group
   members can report another member. The moderator can review, resolve, or
   dismiss the report.

## Backend checks in the preview

The JSON APIs validate the request Origin and content type, derive the actor
from the selected server-side sample profile, validate input sizes and required
fields, and check grade, capacity, membership, ownership, group moderation, and
sample role before applying an action. Unsupported actions fail. Group/list
server rendering omits private links and member identities from guest and
nonmember responses; hidden groups remove students' private meeting access.

These rules operate on a **bounded, compressed, HTTP-only demo cookie** holding
only fictional workspace state. The cookie lasts up to one hour, is private to
this browser, and is not a shared database. Switching sample profiles in the
same browser allows the team to try the different roles against the same
fictional groups and reports. Clearing the cookie or restarting the browser
workspace loses that demo state. The preview has room for four newly created
groups and twelve reports; size limits fail with a visible error.

## Production limits

HTTP-only does not make this cookie a trusted authorization record. Its fixture
state and selected sample role can be changed outside the interface. The demo
moderator is not an approved teacher or real staff account. Concurrent cookie
mutations in multiple tabs can overwrite one another; this cookie workflow is
not a production membership-capacity or moderation system.

For real shared groups and private reports, use authenticated Supabase identities,
RLS, trusted staff assignments, the SQL group's locking/capacity checks, and
member-only meeting-detail reads. Keep reports private in the database, define
real moderation operations, and finalize retention/deletion rules. Do not store
real student information in this demo or promote its fixture cookies as real
account authority. The SQL/database rollout remains separate from this preview.

## Verification

Twenty-one pure backend/store checks are saved outside the repository at
`/workspace/reviews/connectphl-mvp-next/groups/store-results.json`. They cover
actor ownership, anonymous denial, invalid inputs, membership privacy,
capacity/grade restrictions, moderation, removed-member behavior, report target
validation, and bounded cookie round trips. Root also runs integrated API and
browser checks against the production build before publishing a preview.
