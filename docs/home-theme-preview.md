# Homepage following the signup theme

Historical preview notes for the earlier commit described below. For the current
integrated flow and storage/security limits, see [MVP preview](mvp-preview.md).

This demo builds on `demo/main-app-with-terms` (`4b04c9e`). It changes the normal
`/home` page in the disposable app copy. Main and production remain unchanged.

The page uses the signup screen's existing Figma-exported logo and learning
illustration, Righteous/ADLaM/Roboto typography, cream `#eeebd3` panel, slate
`#808a9f` primary action, dark teal `#022f40` text, light gray outer canvas, and
rounded panel and pill shapes. On phones, the illustration is hidden as it is
on signup, leaving room for the welcome message and category cards.

The flow remains signup or guest entry → homepage → category topics or calendar.
The three native disclosure cards expose the existing Education, Opportunities,
and Activities topics. They do not claim to load real program listings. The
weekly calendar and Terms & Privacy links use the existing preview app routes.

Figma tools were not exposed in this chat and the original public Figma link
was blocked by the workspace network. This implementation uses the existing
exported assets and signup styles; it does not claim to edit a Figma document.

The preview's sample authentication, draft agreement, and no-write safeguards
remain in place. Do not merge the demo authentication harness as a real release.
The user requires two separate explicit approvals before changes to main.
