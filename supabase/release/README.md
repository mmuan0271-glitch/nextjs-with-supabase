# Reviewed release inputs — no automatic publication

These inputs are for the owner's final release confirmation. They are not
migrations and no release data has been written to production.

- `sensitive-data-agreement.md`: candidate text, including the proposed support
  contact. Its body starts after the `agreement-body` marker. Publish a versioned
  consent document only after explicit approval; never publish `demo-v1` instead.
- `starter-catalog.json`: three real online resources, one per category. These
  are public learning materials/community contributions, not local internships,
  verified service-hour placements, guaranteed tutor appointments or invented
  scholarships. No deadline, schedule, GPA or residency requirement is fabricated.

The sources checked are the providers' own public GitHub documentation:

- [Khan Academy](https://github.com/Khan/khan-exercises/blob/master/README.md)
  describes its independent exercise framework and free education mission. It
  also explains that new exercises use its newer platform. The listing links to
  Khan Academy's website, not a claim that the legacy framework is its current
  development platform.
- [Hack Club](https://github.com/hackclub/hackclub/blob/main/README.md) invites
  workshop contributions and links its contributor guidelines. The listing
  describes open-source volunteering without promising service credit or pay.
  Its minimum age of 13 reflects [GitHub's account terms](https://github.com/github/docs/blob/main/content/site-policy/github-terms/github-terms-of-service.md).
- [Chrome Music Lab](https://github.com/googlecreativelab/chrome-music-lab/blob/master/README.md)
  describes public hands-on music experiments and links its website.

Direct requests to the provider websites were blocked by the cloud network.
The official source repositories were read; live third-party website availability
and their account/enrollment processes have not been tested. No ConnectPHL profile
is submitted to these providers. Check each provider's current requirements.

For public learning resources, `minimum_age=0` means this catalog has no stated
minimum for accessing the public materials; it is not permission to create an
underage account at a provider. The app must display this as "No minimum listed"
rather than "Age 0+". Program-provider account terms still apply.

The proposed first moderator is the repository owner's existing, confirmed
ConnectPHL account, matched by its public commit email. The owner must explicitly
approve that assignment and the support contact in the final release. Never
select a sample identity, derive moderator authority from metadata, or create a
fake account for this purpose.

A deployment operator will recheck the verified Auth ID, add the approved staff
assignment, publish the reviewed agreement, and insert the reviewed catalog in
one transaction after the schema upgrade. Public release files deliberately do
not contain an Auth user UUID or service key. Review-only execution SQL is kept
outside the app under `/workspace/reviews/connectphl-live-release/`.
