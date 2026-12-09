import "server-only";

import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { ProfileError } from "@/lib/profiles/validation";
import { loadSensitiveAgreement, loadSmartProfile } from "@/lib/profiles/repository";
import { accountAccess, groupSummaries } from "@/lib/mvp/application";
import { browsePrograms, getProgram, listReports, loadAvailability, loadProgramTimes, MvpDataError, studyGroupDetails, type ProgramRecord } from "@/lib/mvp/repository";
import { createGroupAction, groupAction, moderationAction, reportAction, saveAvailabilityAction, saveProfileAction, withdrawProfileAction } from "@/lib/mvp/actions";
import { CATEGORY_LABELS, profileBrowseHref, profileHref, type JourneyReturn } from "@/lib/journey";
import { ListingFacts } from "./listing-facts";
import { ProgramSave } from "./bookmarks";
import { programFilterTags, programSchedule, type ProgramTime } from "@/lib/program-times";
import { BackToPrograms, ProgramLink } from "./program-links";
import { ConnectedForm, ConnectedGroupFields, ConnectedPlannerForm, type ConnectedAction } from "./connected-forms";
import { ProgramTabs } from "./program-tabs";
import { RememberCategory } from "./journey-navigation";
import styles from "./study-groups.module.css";
import profileStyles from "./profile-setup.module.css";
import { accountHref } from "@/lib/auth/journey";
import { isEligibleStudent, STUDENT_ELIGIBILITY, STUDENT_GRADES } from "@/lib/auth/student-eligibility";
import { AgreementBody } from "./agreement-body";
import { MatchingPreferencesEditor } from "./matching-preferences";
import { saveMatchingPreferencesAction } from "@/lib/mvp/actions";
import {ProgramOptions} from "./program-options";
import { StudyGroupGuide } from "./study-group-guide";
import {StudyGroupStarters} from "./study-group-starters";
import {studyGroupStarter} from "@/lib/study-group-starters";
import {STUDY_RESOURCES,type StudyResource} from "@/lib/study-resources";
import type { BrowseCategory, ProgramSearch } from "@/lib/program-search";

export function ConnectedFrame({ children }: { children: ReactNode }) {
  return <div className={styles.page}><div className={styles.frame}>
    <main className={styles.main}>{children}</main>
    <footer className={styles.footer}><Link href="/terms">Terms &amp; Privacy</Link><Link href="/planner">Plan my week</Link><Link href="/study-groups">Study groups</Link><span>Built by Tech Nova</span></footer>
  </div></div>;
}

function errorMessage(error: unknown) {
  return error instanceof ProfileError || error instanceof MvpDataError ? error.message : "This feature is temporarily unavailable. Please try again shortly.";
}
function Unavailable({ error }: { error: unknown }) {
  return <ConnectedFrame><h1>We couldn’t load this right now.</h1><p className={styles.error} role="alert">{errorMessage(error)}</p><Link className={styles.link} href="/home">Back to home</Link></ConnectedFrame>;
}
function ProfileGate({ signedIn, next }: { signedIn: boolean; next: string }) {
  return (
    <ConnectedFrame>
      <h1>Study groups</h1>
      <StudyGroupGuide signedIn={signedIn} />
      <div className={styles.actions}>
        <Link className={styles.button} href={signedIn ? profileHref(next, true) : accountHref("login", profileHref(next))}>{signedIn ? "Review Smart Profile" : "Sign in"}</Link>
        {!signedIn && <Link className={styles.link} href={accountHref("sign-up", profileHref(next))}>Create account</Link>}
        <Link className={styles.link} href="/programs?category=education">{signedIn ? "Browse Education programs" : "Browse programs as a guest"}</Link>
      </div>
    </ConnectedFrame>
  );
}

function ProfileScreen({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className={profileStyles.page}>
      <main className={profileStyles.frame} aria-labelledby="smart-profile-title">
        <h1 id="smart-profile-title" className={profileStyles.heading}>{title}</h1>
        {intro && <p className={profileStyles.intro}>{intro}</p>}
        {children}
      </main>
    </div>
  );
}

function ProfilePrivacy({ userId }: { userId: string }) {
  return (
    <details className={profileStyles.settings}>
      <summary>Privacy controls</summary>
      <p>Withdraw your consent to remove your profile, close your groups, and leave your memberships. Your account and minimal consent and report records stay.</p>
      <ConnectedForm action={withdrawProfileAction.bind(null, userId)} label="Withdraw consent and remove profile">
        <label className={profileStyles.acceptance}><input name="confirmWithdrawal" type="checkbox" required />I want to withdraw consent and remove my profile.</label>
      </ConnectedForm>
    </details>
  );
}

export async function ConnectedProfile({ returnTo, edit }: { returnTo?: JourneyReturn; edit: boolean }) {
  const browseHref = profileBrowseHref(returnTo);
  let state, access;
  try {
    const client = await createClient();
    state = await loadSmartProfile(client);
    access = await accountAccess(client);
  } catch (error) {
    if (error instanceof ProfileError && error.code === "auth") {
      const next = profileHref(returnTo?.href);
      return (
        <ProfileScreen title="Smart Profile" intro="Sign in to save your profile and find programs that fit.">
          <div className={profileStyles.actions}>
            <Link className={profileStyles.primary} href={accountHref("login", next)}>Sign in</Link>
            <Link className={profileStyles.secondary} href={accountHref("sign-up", next)}>Create account</Link>
            <Link className={profileStyles.secondary} href={browseHref}>Browse as a guest</Link>
          </div>
        </ProfileScreen>
      );
    }
    return (
      <ProfileScreen title="Smart Profile">
        <p className={profileStyles.error} role="alert">{errorMessage(error)}</p>
        <Link className={profileStyles.secondary} href={browseHref}>Browse programs</Link>
      </ProfileScreen>
    );
  }
  const { profile, agreement, userId, registration } = state;
  const needsReview = !!profile && !access.canUseProfile;

  if (!profile || edit || needsReview) {
    const currentGrade = profile?.gradeLevel ?? registration?.gradeLevel;
    const legacy = profile && !isEligibleStudent(profile.age, profile.gradeLevel);
    const grades = legacy ? Array.from({ length: 12 }, (_, index) => index + 1) : STUDENT_GRADES;
    return (
      <ProfileScreen
        title={profile ? "Edit Smart Profile" : "Smart Profile"}
        intro="Your age, grade, and ZIP code help us find programs that fit."
      >
        {needsReview && <p className={profileStyles.notice} role="status">Review your details and accept the current agreement to join groups.</p>}
        {agreement ? (
          <ConnectedForm
            action={saveProfileAction.bind(null, userId, profile ? "update" : "create")}
            label={profile ? "Save changes" : "Save profile"}
            successHref={profileHref(returnTo?.href)}
            className={profileStyles.card}
            submitClassName={profileStyles.primary}
          >
            <div className={profileStyles.sampleFields}>
              <div className={profileStyles.field}>
                <label htmlFor="profile-age">Age</label>
                <input id="profile-age" name="age" type="number" required min={legacy ? 1 : STUDENT_ELIGIBILITY.minAge} max={legacy ? 120 : STUDENT_ELIGIBILITY.maxAge} defaultValue={profile?.age ?? registration?.age} />
              </div>
              <div className={profileStyles.field}>
                <label htmlFor="profile-grade">Grade</label>
                <select id="profile-grade" name="gradeLevel" required defaultValue={currentGrade ?? ""}>
                  <option value="" disabled>Choose grade</option>
                  {grades.map(value => <option key={value} value={value}>Grade {value}</option>)}
                </select>
              </div>
              <div className={profileStyles.field}>
                <label htmlFor="profile-zip">ZIP code</label>
                <input id="profile-zip" name="zipCode" type="text" inputMode="numeric" autoComplete="postal-code" required pattern="[0-9]{5}" minLength={5} maxLength={5} defaultValue={profile?.zipCode} />
              </div>
            </div>
            <div className={profileStyles.agreement}>
              <details>
                <summary>Read Terms &amp; Privacy</summary>
                <p className={profileStyles.notice}>{agreement.version}</p>
                <AgreementBody title={agreement.title} body={agreement.body} />
              </details>
              <input type="hidden" name="agreementId" value={agreement.id} />
              <label className={profileStyles.acceptance}>
                <input name="acceptSensitiveTerms" type="checkbox" required />
                I have read and accept the sensitive-data agreement.
              </label>
            </div>
          </ConnectedForm>
        ) : (
          <p className={profileStyles.notice} role="status">You can save a profile once ConnectPHL publishes its sensitive-data agreement.</p>
        )}
        <div className={profileStyles.actions}>
          {profile && edit && !needsReview && <Link className={profileStyles.secondary} href={profileHref(returnTo?.href)}>Cancel changes</Link>}
          <Link className={profileStyles.secondary} href={browseHref}>Browse programs</Link>
          {access.isStaff && <Link className={profileStyles.secondary} href="/moderation">Open moderator queue</Link>}
        </div>
        {profile && needsReview && <ProfilePrivacy userId={userId} />}
      </ProfileScreen>
    );
  }

  const canReturn = !returnTo?.href.startsWith("/study-groups") || access.canUseProfile || access.isStaff;
  const next = canReturn && returnTo ? returnTo : { href: browseHref, action: "Browse programs" };
  return (
    <ProfileScreen title="Smart Profile">
      <section className={profileStyles.card} aria-label="Saved profile">
        <dl className={profileStyles.summary}>
          <div><dt>Age</dt><dd>{profile.age}</dd></div>
          <div><dt>Grade</dt><dd>{profile.gradeLevel}</dd></div>
          <div><dt>ZIP code</dt><dd>{profile.zipCode}</dd></div>
        </dl>
        <Link className={profileStyles.secondary} href={profileHref(returnTo?.href, true)}>Edit profile</Link>
      </section>
      <div className={profileStyles.actions}>
        <Link className={profileStyles.primary} href={next.href}>{next.action}</Link>
        {access.isStaff && <Link className={profileStyles.secondary} href="/moderation">Open moderator queue</Link>}
      </div>
      {access.canUseProfile && agreement && state.preferences && (
        <details className={profileStyles.settings}>
          <summary>Matching preferences</summary>
          <MatchingPreferencesEditor initial={state.preferences} agreementId={agreement.id} action={saveMatchingPreferencesAction.bind(null, userId)} />
        </details>
      )}
      <ProfilePrivacy userId={userId} />
    </ProfileScreen>
  );
}

function date(value: string | null) { return value ? new Date(value).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) + " (Philadelphia time)" : "No deadline listed"; }
function SafeExternalLink({ href, children }: { href: string; children: ReactNode }) {
  try { const url = new URL(href); if (url.protocol !== "https:" || url.username || url.password) return null; }
  catch { return null; }
  return <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
function ProgramFacts({ program, times, compact = false }: { program: ProgramRecord; times: ProgramTime[]; compact?: boolean }) {
  const cost = program.cost_kind === "free" ? "Free" : program.cost_amount == null ? "Check with provider" : `$${program.cost_amount}`;
  const ages = program.minimum_age === 0 && program.maximum_age === null ? "No age limit listed"
    : `Ages ${program.minimum_age}${program.maximum_age === null ? "+" : `–${program.maximum_age}`}`;
  const grades = program.minimum_grade != null && program.maximum_grade != null
    ? `Grades ${program.minimum_grade}–${program.maximum_grade}`
    : program.minimum_grade != null ? `Grade ${program.minimum_grade}+`
    : program.maximum_grade != null ? `Through grade ${program.maximum_grade}` : null;
  const eligibility = [ages, grades, program.minimum_gpa != null ? `GPA ${program.minimum_gpa}+` : null].filter(Boolean).join(" · ");
  const location = [program.delivery_mode.replaceAll("_", " "), program.venue_name, program.venue_zip_code].filter(Boolean).join(" · ");
  return <>
    <ListingFacts className={styles.list} cost={cost} eligibility={eligibility} location={location} schedule={programSchedule(times, compact ? 2 : times.length)} />
    {!compact && <dl className={styles.list}><div><dt>Cost details</dt><dd>{program.cost_details}</dd></div>
      <div><dt>Application deadline</dt><dd>{date(program.application_deadline)}</dd></div></dl>}
    {program.residency_warning && <p className={styles.error} role="note">{program.residency_warning}</p>}
  </>;
}

function StudyResourceCard({ resource }: { resource: StudyResource }) {
  return <article className={styles.card}>
    <span className={styles.badge}>{resource.local ? "Philadelphia resource" : "Online resource"}</span>
    <h3><ProgramLink id={resource.id}>{resource.title}</ProgramLink></h3>
    <p>{resource.provider}</p><p>{resource.summary}</p>
    <ListingFacts className={styles.list} cost={resource.local?.cost ?? "Check with provider"}
      eligibility={resource.local?.eligibility ?? "Check with provider"} location={resource.local?.location ?? "Online"}
      schedule={resource.local ? "Time varies. Check with the provider." : "Explore at your own pace"} />
    <div className={styles.actions}>
      <ProgramLink className={styles.link} id={resource.id} aria-label={`View details for ${resource.title}`}>View details</ProgramLink>
      <ProgramSave id={resource.id} title={resource.title} />
    </div>
  </article>;
}

export async function ConnectedPrograms({ category, id, search }: { category: BrowseCategory; id?: string; search?: ProgramSearch }) {
  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  let programs: ProgramRecord[] = [];
  let times = new Map<string, ProgramTime[]>();
  let catalogUnavailable = false;
  let actor: { id: string } | null = null;
  let canReport = false;
  let interests:string[]=[];
  try {
    const client = await createClient();
    if (id) { const program = await getProgram(client, id); programs = program ? [program] : []; }
    else programs = await browsePrograms(client, category === "all" ? undefined : category);
    times = await loadProgramTimes(client, programs);
    const { data } = await client.auth.getUser(); actor = data.user;
    if (actor) {
      canReport = (await accountAccess(client)).canUseProfile;
      if (canReport && !id) interests = (await loadSmartProfile(client)).preferences?.interestIds ?? [];
    }
  } catch (error) {
    if (id) return <Unavailable error={error} />;
    catalogUnavailable = !programs.length;
  }
  if (id && !programs.length) notFound();
  const selected = id ? programs[0].category_id : category;
  // General public study links are reviewed with the app code. Program
  // enrollment records still come from Supabase and its eligibility predicate.
  const resources = id ? [] : STUDY_RESOURCES.filter(resource =>
    (selected === "all" || resource.category === selected)
    && !programs.some(program => program.application_url === resource.url),
  );
  const results = <ProgramOptions key={id ?? selected} controls={!id} devicePlan={!actor || !canReport} category={selected} initialSearch={search} items={[
    ...resources.map(resource => ({
      id: resource.id,
      searchText: `${resource.title} ${resource.provider} ${resource.summary} ${resource.local?.kind ?? ""} ${resource.keywords?.join(" ") ?? ""}`,
      interestCount: resource.interests.filter(interest => interests.includes(interest)).length,
      scheduleMatch: null,
      tags: programFilterTags({ online: !resource.local, afterSchool: /after.school/i.test(resource.local?.kind ?? "") }),
      card: <StudyResourceCard resource={resource} />,
    })),
    ...programs.map(program => ({
      id: program.program_id,
      searchText: `${program.title} ${program.summary} ${program.organization_name} ${program.program_type}`,
      interestCount: Number(program.matching_interest_count),
      scheduleMatch: program.schedule_match,
      times: times.get(program.program_id),
      tags: programFilterTags({
        free: program.cost_kind === "free",
        online: program.delivery_mode === "online" || program.delivery_mode === "hybrid",
        times: times.get(program.program_id),
      }),
      card: <article className={styles.card}>
        {!id && <h3><ProgramLink id={program.program_id}>{program.title}</ProgramLink></h3>}
        <p>{program.organization_name} · {program.program_type.replaceAll("_", " ")}</p>
        <p>{id ? program.summary : program.summary.split(/(?<=\.)\s+/u)[0]}</p>
        <ProgramFacts program={program} times={times.get(program.program_id) ?? []} compact={!id} />
        {id ? (
          <>
            <div className={styles.actions}><ProgramSave id={program.program_id} title={program.title} showSavedLink /></div>
            <SafeExternalLink href={program.source_url}>Read provider information</SafeExternalLink>
            {program.application_url && <SafeExternalLink href={program.application_url}>Visit program website</SafeExternalLink>}
            {canReport && actor
              ? <Report action={reportAction.bind(null, actor.id, { programId: program.program_id })} />
              : <p><Link className={styles.link} href={profileHref(`/programs/${program.program_id}`)}>Set up your profile</Link> to report a concern.</p>}
          </>
        ) : <div className={styles.actions}>
          <ProgramLink className={styles.link} id={program.program_id} aria-label={`View details for ${program.title}`}>View details</ProgramLink>
          <ProgramSave id={program.program_id} title={program.title} />
        </div>}
      </article>,
    })),
  ]} />;

  return (
    <ConnectedFrame>
      {selected !== "all" && <RememberCategory category={selected} />}
      {id ? (
        <>
          <BackToPrograms className={styles.link} category={selected} />
          <h1>{programs[0].title}</h1>
          {results}
        </>
      ) : (
        <>
          <h1>Browse programs</h1>
          <ProgramTabs key={selected} category={selected} />
          <section id="program-results" role="tabpanel" aria-labelledby={`category-${selected}`} tabIndex={0}>
            <h2 className="mt-5 font-bold">{selected === "all" ? "All programs" : CATEGORY_LABELS[selected]}</h2>
            {catalogUnavailable && <p className={styles.note}>Some listings are temporarily unavailable. You can still browse the public resources below.</p>}
            {results}
          </section>
          {selected === "education" && <StudyGroupStarters />}
        </>
      )}
    </ConnectedFrame>
  );
}

function Report({ action }: { action: ConnectedAction }) {
  return <details className={styles.report}><summary>Report a concern</summary><ConnectedForm action={action} label="Send private report" once>
    <div className={styles.field}><label>Reason<select name="reason" required><option value="inappropriate_content">Inappropriate content</option><option value="harassment">Harassment</option><option value="safety">Safety concern</option><option value="incorrect_information">Incorrect information</option><option value="other">Other</option></select></label></div>
    <div className={styles.field}><label>Details (optional)<textarea name="details" maxLength={2000} placeholder="Describe your concern without passwords or unnecessary personal details." /></label></div>
  </ConnectedForm></details>;
}

export async function ConnectedGroups({ id, create = false,starterId }: { id?: string; create?: boolean;starterId?:string }) {
  let state, groups, details, canModerate = false, canParticipate = false;
  const starter=studyGroupStarter(starterId);
  const next = create ? `/study-groups/new${starter?`?template=${starter.id}`:""}` : id ? `/study-groups/${id}` : "/study-groups";
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") throw error;
    if (!data.user) return <ProfileGate signedIn={false} next={next} />;
    state = await loadSmartProfile(client);
    const access = await accountAccess(client);
    canModerate = access.isStaff;
    canParticipate = access.canUseProfile;
    if ((!access.canUseProfile && !access.isStaff) || (create && (!state.profile || !access.canUseProfile))) return <ProfileGate signedIn next={next} />;
    groups = await groupSummaries(client, id);
    details = id ? await studyGroupDetails(client, id) : null;
  } catch {
    return <ConnectedFrame><h1>Study groups</h1><p className={styles.note} role="status">Study groups are temporarily unavailable. Please try again later.</p><Link className={styles.link} href="/programs?category=education">Browse Education programs</Link></ConnectedFrame>;
  }
  if (id && !groups.length) notFound();
  const userId = state.userId;
  if (create) return <ConnectedFrame><Link className={styles.link} href="/study-groups">Back to study groups</Link><h1>Create a study group.</h1><ConnectedForm action={createGroupAction.bind(null, userId)} label="Create study group"><ConnectedGroupFields grade={state.profile!.gradeLevel} starterId={starter?.id}/></ConnectedForm></ConnectedFrame>;
  return <ConnectedFrame><h1>{id ? groups[0].title : "Study groups"}</h1>
    {id ? (
      <Link className={styles.link} href="/study-groups">Back to study groups</Link>
    ) : (
      <>
        <p className={styles.intro}>{groups.length ? `${groups.length} ${groups.length === 1 ? "group" : "groups"} you can view.` : "No groups are available to you yet."}</p>
        <div className={styles.actions}>{canParticipate && <Link className={styles.button} href="/study-groups/new">Create a study group</Link>}</div>
      </>
    )}
    <div className={styles.grid}>{groups.map(g => <article className={styles.card} key={g.id}>
      <span className={styles.badge}>{g.moderation_status === "pending" ? "Awaiting approval" : g.moderation_status === "hidden" ? "Hidden" : g.status === "closed" || Date.parse(g.meeting_at) <= Date.now() ? "Closed" : g.member_count >= g.max_members ? "Full" : "Open"}</span>
      {!id && <h2>{g.title}</h2>}
      <p>{g.subject} · Grades {g.grade_min}–{g.grade_max}</p>{id && g.description && <p>{g.description}</p>}<p>{date(g.meeting_at)} · {g.duration_minutes} minutes</p><p>{g.delivery_mode.replaceAll("_", " ")} · {g.member_count}/{g.max_members} members</p>
      {!id ? <Link className={styles.link} href={`/study-groups/${g.id}`}>View study group</Link> : <>
        {g.membership_status === "active" ? <><p className={styles.success}>{g.is_owner ? "You own this study group." : "You’re a member of this group."}</p>
          {g.is_owner && g.status === "open" ? <ConnectedForm action={groupAction.bind(null, userId, g.id, "close")} label="Close study group" /> : <ConnectedForm action={groupAction.bind(null, userId, g.id, "leave")} label="Leave study group" />}</>
          : g.membership_status === "removed" ? <p className={styles.note}>A moderator removed your membership.</p>
          : g.status !== "open" || g.moderation_status !== "approved" || Date.parse(g.meeting_at) <= Date.now() ? <p className={styles.note}>This group is not accepting new members.</p>
          : g.member_count >= g.max_members ? <p className={styles.note}>This group is full.</p>
          : !canParticipate ? <p className={styles.note}>Joining requires an eligible Smart Profile.</p> : <ConnectedForm action={groupAction.bind(null, userId, g.id, "join")} label="Join study group" />}
        <section><h3>Meeting details</h3>{details?.meeting ? <>{details.meeting.location_details && <p>{details.meeting.location_details}</p>}{details.meeting.meeting_url && <SafeExternalLink href={details.meeting.meeting_url}>Open online meeting</SafeExternalLink>}</> : <p>Join an approved group to see its private meeting place or online link.</p>}</section>
        {details?.meeting && !!details.participants.length && <section><h3>Group participation</h3>{details.participants.map((member, index) => <div className={styles.card} key={member.user_id}><p>{member.user_id === userId ? "You" : `Group member ${index + 1}`}{member.role === "owner" ? " · owner" : ""}</p>
          {canParticipate && member.user_id !== userId && <Report action={reportAction.bind(null, userId, { groupId: g.id, memberUserId: member.user_id })} />}
          {canModerate && member.role !== "owner" && <ConnectedForm action={moderationAction.bind(null, userId, "member", g.id, member.user_id)} label="Remove member" />}
        </div>)}</section>}
        {canParticipate && <Report action={reportAction.bind(null, userId, { groupId: g.id })} />}
      </>}
    </article>)}</div>
    {!id && canParticipate && <StudyGroupStarters interests={state.preferences?.interestIds} />}
  </ConnectedFrame>;
}

export async function ConnectedModeration() {
  let userId: string, groups, reports;
  try {
    const client = await createClient();
    const { data } = await client.auth.getUser();
    if (!data.user || !(await accountAccess(client)).isStaff) return <ConnectedFrame><h1>Moderator access required.</h1><p className={styles.intro}>Only approved ConnectPHL staff can review this private queue.</p><Link className={styles.link} href="/home">Back to home</Link></ConnectedFrame>;
    userId = data.user.id;
    [groups, reports] = await Promise.all([groupSummaries(client), listReports(client)]);
  } catch (error) { return <Unavailable error={error} />; }
  return <ConnectedFrame><h1>Keep the community safe.</h1><h2>Student reports</h2>
    {!reports.length && <p>No reports to review.</p>}
    {reports.map(report => <article className={styles.card} key={report.id}><h3>{report.reason.replaceAll("_", " ")}</h3><p>{report.target_type} · {report.status}</p><p>{report.details || "No additional details."}</p><div className={styles.actions}>{(["reviewing", "resolved", "dismissed"] as const).map(status => <ConnectedForm key={status} action={moderationAction.bind(null, userId, "report", report.id, status)} label={`Mark ${status}`} />)}</div></article>)}
    <h2>Study groups</h2>{!groups.length && <p>No groups to review.</p>}
    {groups.map(group => <article className={styles.card} key={group.id}><h3>{group.title}</h3><p>{group.moderation_status} · {group.subject}</p><Link className={styles.link} href={`/study-groups/${group.id}`}>Review group</Link><div className={styles.actions}>{(["approved", "hidden", "pending"] as const).map(status => <ConnectedForm key={status} action={moderationAction.bind(null, userId, "group", group.id, status)} label={status === "approved" ? "Approve group" : status === "hidden" ? "Hide group" : "Return to review"} />)}</div></article>)}
  </ConnectedFrame>;
}

export async function ConnectedTerms() {
  let agreement;
  try { agreement = await loadSensitiveAgreement(await createClient()); }
  catch (error) { return <Unavailable error={error} />; }
  return <ConnectedFrame><h1>Terms &amp; privacy</h1>{agreement ? <article className={styles.card}><h2>{agreement.title}</h2><p>Version {agreement.version}</p><AgreementBody title={agreement.title} body={agreement.body} /></article> : <p className={styles.note}>ConnectPHL has not published its sensitive-data agreement yet. Profile setup will remain unavailable until it is published. You can still browse as a guest.</p>}<Link className={styles.link} href="/profile">Back to Smart Profile</Link></ConnectedFrame>;
}

export async function ConnectedPlanner() {
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") throw error;
    if (!data.user) return <ConnectedPlannerForm />;
    const access = await accountAccess(client);
    if (!access.canUseProfile) return <ConnectedPlannerForm key={`${data.user.id}:device`} accountNotice="Set up your Smart Profile to save hours to your account. You can still keep a schedule on this device." />;
    const slots = await loadAvailability(client);
    return <ConnectedPlannerForm key={`${data.user.id}:profile`} initialSlots={slots} saveAction={saveAvailabilityAction.bind(null, data.user.id)} />;
  } catch {
    return <ConnectedPlannerForm accountNotice="Saving to your account is temporarily unavailable. You can still plan on this device." />;
  }
}
