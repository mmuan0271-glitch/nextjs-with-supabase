-- ConnectPHL: additive catalog, availability, study groups, and safety queue.
-- REVIEW ONLY. Apply after 202611090001_smart_profile.sql to the known installed
-- seven-table profile subset. Do not run the original full baseline afterward.
-- Existing accounts, profiles, consent content, trusted staff, and guardian
-- receipts are preserved. This script does not publish terms or seed programs,
-- student data, staff authority, or guardian verification. A conflict rolls back
-- the entire installation; resolve it deliberately rather than dropping data.
begin;
do $$
begin
  if to_regprocedure('connectphl_private.validate_smart_profile(integer,integer,text,uuid,boolean)') is null
    or to_regprocedure('connectphl_private.can_use_profile()') is null then
    raise exception 'Install the reviewed Smart Profile migration first.';
  end if;
  if to_regprocedure('connectphl_private.has_verified_access(text)') is not null then
    raise exception 'Verified-access broker detected: reconcile its policies before installing this migration.';
  end if;
end;
$$;

create table public.categories (
  id text primary key check (id in ('education', 'opportunities', 'activities')),
  name text not null unique,
  description text not null
);
insert into public.categories(id, name, description) values
  ('education', 'Education', 'Educational resources, degree programs, certifications, tutoring, test preparation, and bootcamps.'),
  ('opportunities', 'Opportunities', 'Internships, scholarships, mentorships, volunteering, summer programs, and career programs.'),
  ('activities', 'Activities', 'Free or low-cost sports, clubs, arts, music, gaming, and after-school programs.');


create table public.student_availability (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6), -- Sunday = 0
  starts_at time not null,
  ends_at time not null,
  timezone text not null default 'America/New_York' check (timezone = 'America/New_York'),
  check (ends_at > starts_at),
  unique (user_id, weekday, starts_at, ends_at)
);
comment on table public.student_availability is
  'Optional recurring availability foundation, not an implemented calendar UI. Split overnight slots into two days. No student school/address/location is stored.';

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  website_url text not null check (website_url ~ '^https://[^[:space:]]+$'),
  is_verified boolean not null default false,
  verified_at timestamptz,
  check (not is_verified or verified_at is not null)
);

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  category_id text not null references public.categories(id) on delete restrict,
  program_type text not null,
  title text not null check (char_length(title) between 3 and 160),
  summary text not null check (char_length(summary) between 20 and 3000),
  minimum_age integer not null default 0 check (minimum_age between 0 and 120),
  maximum_age integer check (maximum_age between 1 and 120),
  minimum_grade integer check (minimum_grade between 1 and 12),
  maximum_grade integer check (maximum_grade between 1 and 12),
  minimum_gpa numeric(3,2) check (minimum_gpa between 0 and 4),
  residency_restricted boolean not null default false,
  delivery_mode text not null check (delivery_mode in ('online', 'in_person', 'hybrid')),
  venue_name text,
  public_venue_address text,
  venue_zip_code text check (venue_zip_code ~ '^[0-9]{5}$'),
  cost_kind text not null check (cost_kind in ('free', 'low_cost', 'paid', 'unknown')),
  cost_amount numeric(10,2) check (cost_amount >= 0),
  cost_details text not null check (char_length(cost_details) between 2 and 500),
  currency text not null default 'USD' check (currency = 'USD'),
  source_url text not null check (source_url ~ '^https://[^[:space:]]+$'),
  application_url text check (application_url ~ '^https://[^[:space:]]+$'),
  application_deadline timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived', 'hidden')),
  reviewed_by uuid references connectphl_private.staff_accounts(user_id) on delete restrict,
  reviewed_at timestamptz,
  updated_at timestamptz not null default now(),
  check (maximum_age is null or maximum_age >= minimum_age),
  check (minimum_grade is null or maximum_grade is null or maximum_grade >= minimum_grade),
  check (cost_kind <> 'free' or cost_amount = 0),
  check (cost_kind not in ('low_cost', 'paid') or cost_amount > 0),
  check (category_id <> 'activities' or cost_kind in ('free', 'low_cost', 'unknown')),
  check (status <> 'published' or (reviewed_by is not null and reviewed_at is not null
    and cost_kind <> 'unknown' and cost_amount is not null)),
  check (
    (category_id = 'education' and program_type in ('educational_resource', 'degree', 'certification', 'tutoring', 'test_prep', 'bootcamp', 'academic_support'))
    or (category_id = 'opportunities' and program_type in ('internship', 'scholarship', 'mentorship', 'volunteering', 'career_program', 'summer_program'))
    or (category_id = 'activities' and program_type in ('sports', 'club', 'arts', 'music', 'gaming', 'after_school'))
  )
);
create index programs_category_status_idx on public.programs(category_id, status);
create index programs_organization_idx on public.programs(organization_id);
comment on table public.programs is
  'Curated catalog, never a youth profile. Known costs and a verified provider/reviewer are prerequisites for publication. ZIP mismatch produces a warning, not invisibility.';

create table public.program_interests (
  program_id uuid not null references public.programs(id) on delete cascade,
  interest_id text not null references public.interests(id) on delete restrict,
  primary key (program_id, interest_id)
);

create table public.program_eligible_zips (
  program_id uuid not null references public.programs(id) on delete cascade,
  zip_code text not null check (zip_code ~ '^[0-9]{5}$'),
  primary key (program_id, zip_code)
);

create table public.program_sessions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6),
  starts_at time not null,
  ends_at time not null,
  timezone text not null default 'America/New_York' check (timezone = 'America/New_York'),
  first_date date,
  last_date date,
  check (ends_at > starts_at),
  check (first_date is null or last_date is null or last_date >= first_date)
);
create index program_sessions_program_idx on public.program_sessions(program_id);

create table public.study_groups (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  subject text not null check (char_length(subject) between 2 and 100),
  description text not null default '' check (char_length(description) <= 2000),
  grade_min integer not null check (grade_min between 1 and 12),
  grade_max integer not null check (grade_max between grade_min and 12),
  meeting_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes between 15 and 240),
  timezone text not null default 'America/New_York' check (timezone = 'America/New_York'),
  delivery_mode text not null check (delivery_mode in ('online', 'in_person', 'hybrid')),
  max_members integer not null default 8 check (max_members between 2 and 30),
  status text not null default 'open' check (status in ('open', 'closed')),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now()
);
create index study_groups_discovery_idx on public.study_groups(moderation_status, status, meeting_at);

create table public.study_group_memberships (
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  status text not null default 'active' check (status in ('active', 'left', 'removed')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (group_id, user_id),
  check ((status = 'active' and left_at is null) or (status <> 'active' and left_at is not null))
);
create index study_group_memberships_user_idx on public.study_group_memberships(user_id);

create table public.study_group_meeting_details (
  group_id uuid primary key references public.study_groups(id) on delete cascade,
  location_details text check (char_length(location_details) between 3 and 500),
  meeting_url text check (meeting_url ~ '^https://[^[:space:]]+$'),
  check (location_details is not null or meeting_url is not null)
);
comment on table public.study_group_meeting_details is
  'Exact meeting address/online link is limited to active, currently consented members and trusted safety moderators. Not catalog or guest data; never enter a student home address.';

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  program_id uuid references public.programs(id) on delete set null,
  group_id uuid references public.study_groups(id) on delete set null,
  member_user_id uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('program', 'group', 'group_member')),
  target_reference uuid not null,
  reason text not null check (reason in ('inappropriate_content', 'harassment', 'safety', 'incorrect_information', 'other')),
  details text check (char_length(details) between 1 and 2000),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (num_nonnulls(program_id, group_id) <= 1),
  check ((status in ('open', 'reviewing') and resolved_at is null)
    or (status in ('resolved', 'dismissed') and resolved_at is not null))
);
create index reports_reporter_idx on public.reports(reporter_id);
create index reports_queue_idx on public.reports(status, created_at);
comment on table public.reports is
  'Private safety queue: reporter reads own reports, trusted moderators read queue. Deleting an account/resource unlinks live FKs instead of silently deleting a safety report. target_reference retains its original opaque identifier; define a reviewed retention/deletion policy before launch.';


create function connectphl_private.can_view_program(p_program_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.programs p
    join public.organizations o on o.id = p.organization_id
    left join public.profiles me on me.user_id = auth.uid() and connectphl_private.can_use_profile()
    where p.id = p_program_id and p.status = 'published' and o.is_verified
      and o.verified_at is not null and p.reviewed_at is not null and p.reviewed_by is not null
      and (not p.residency_restricted or exists (
        select 1 from public.program_eligible_zips z where z.program_id = p.id
      ))
      and ((me.user_id is null and p.minimum_age < 18
          and p.minimum_grade is null and p.maximum_grade is null and p.minimum_gpa is null)
        or (me.user_id is not null and me.age >= p.minimum_age
          and (p.maximum_age is null or me.age <= p.maximum_age)
          and (p.minimum_grade is null or me.grade_level >= p.minimum_grade)
          and (p.maximum_grade is null or me.grade_level <= p.maximum_grade)
          and (p.minimum_gpa is null or (me.gpa is not null and me.gpa >= p.minimum_gpa))))
  );
$$;

create function connectphl_private.is_group_member(p_group_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select connectphl_private.can_use_profile() and exists (
    select 1 from public.study_group_memberships m
    where m.group_id = p_group_id and m.user_id = auth.uid() and m.status = 'active'
  );
$$;

create function connectphl_private.can_view_group(p_group_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select connectphl_private.can_use_profile() and exists (
    select 1 from public.study_groups g join public.profiles p on p.user_id = auth.uid()
    where g.id = p_group_id and (
      g.created_by = auth.uid()
      or (g.moderation_status = 'approved' and (
        connectphl_private.is_group_member(g.id)
        or (g.status = 'open' and p.grade_level between g.grade_min and g.grade_max)
      ))
    )
  );
$$;

create function connectphl_private.can_view_meeting_details(p_group_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select connectphl_private.is_group_member(p_group_id) and exists (
    select 1 from public.study_groups g where g.id = p_group_id
      and g.moderation_status <> 'hidden'
      and (g.moderation_status = 'approved' or g.created_by = auth.uid())
  );
$$;


-- Publishing is validated at transaction end so an admin can insert a program
-- and its residency ZIPs in the same transaction. Deleting the last eligible ZIP
-- from a still-published program is also rejected. Drafts may be incomplete.
create function connectphl_private.validate_program_publication()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_old_id uuid;
begin
  if tg_table_name = 'programs' then
    v_id := coalesce(new.id, old.id);
  else
    v_id := coalesce(new.program_id, old.program_id);
    if tg_op = 'UPDATE' then v_old_id := old.program_id; end if;
  end if;
  if exists (
    select 1 from public.programs p join public.organizations o on o.id = p.organization_id
    where p.id in (v_id, v_old_id) and p.status = 'published' and (
      not o.is_verified or o.verified_at is null
      or (p.residency_restricted and not exists (
        select 1 from public.program_eligible_zips z where z.program_id = p.id
      ))
    )
  ) then
    raise exception 'Published programs require a verified organization and all required eligible ZIP codes.' using errcode = '23514';
  end if;
  return null;
end;
$$;
create constraint trigger program_publication_integrity
  after insert or update on public.programs deferrable initially deferred
  for each row execute function connectphl_private.validate_program_publication();
create constraint trigger program_zip_publication_integrity
  after insert or update or delete on public.program_eligible_zips deferrable initially deferred
  for each row execute function connectphl_private.validate_program_publication();


create function public.withdraw_consent()
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  -- Keep profile -> consent -> group lock ordering consistent with onboarding
  -- and group actions, instead of waiting on a profile while holding consent.
  perform 1 from public.profiles where user_id = v_user for update;
  update public.user_consents set revoked_at = now() where user_id = v_user and revoked_at is null;
  -- Remove optional matching data and the age/grade/ZIP profile. Auth account and
  -- minimal revoked consent receipts remain; this is not account deletion.
  delete from public.profiles where user_id = v_user;
  update public.study_groups set status = 'closed' where created_by = v_user;
  update public.study_group_memberships set status = 'left', left_at = now()
    where user_id = v_user and status = 'active';
end;
$$;

-- Programs are always filtered by the same predicate as their raw table/RLS.
-- NULL residency_warning means no residency restriction or an in-zone profile.
-- Unknown guest ZIP receives a prompt; an out-of-zone ZIP receives a warning.
-- We return neither the student's ZIP nor their private matching inputs.
create function public.browse_programs(p_category_id text default null)
returns table (
  program_id uuid, category_id text, program_type text, title text, summary text,
  organization_name text, minimum_age integer, maximum_age integer,
  minimum_grade integer, maximum_grade integer, minimum_gpa numeric,
  delivery_mode text, venue_name text, venue_zip_code text,
  cost_kind text, cost_amount numeric, cost_details text,
  source_url text, application_url text, application_deadline timestamptz,
  residency_warning text, matching_interest_count bigint, schedule_match boolean
)
language sql stable security definer set search_path = '' as $$
  select p.id, p.category_id, p.program_type, p.title, p.summary, o.name,
    p.minimum_age, p.maximum_age, p.minimum_grade, p.maximum_grade, p.minimum_gpa,
    p.delivery_mode, p.venue_name, p.venue_zip_code,
    p.cost_kind, p.cost_amount, p.cost_details, p.source_url, p.application_url, p.application_deadline,
    case when not p.residency_restricted then null
      when me.user_id is null then 'Residency restricted: check the eligible ZIP codes before applying.'
      when not exists (select 1 from public.program_eligible_zips z where z.program_id = p.id and z.zip_code = me.zip_code)
        then 'Residency warning: your ZIP code is outside this program''s eligible area.'
      else null end,
    (select count(*) from public.program_interests pi join public.profile_interests mi
      on mi.interest_id = pi.interest_id and mi.user_id = me.user_id where pi.program_id = p.id),
    case when me.user_id is null or not exists (
      select 1 from public.student_availability a where a.user_id = me.user_id
    ) or not exists (select 1 from public.program_sessions s where s.program_id = p.id
      and (s.last_date is null or s.last_date >= current_date)) then null
      else not exists (
        select 1 from public.program_sessions s where s.program_id = p.id
          and (s.last_date is null or s.last_date >= current_date)
          and not exists (select 1 from public.student_availability a
            where a.user_id = me.user_id and a.weekday = s.weekday and a.timezone = s.timezone
              and a.starts_at <= s.starts_at and a.ends_at >= s.ends_at)
      ) end
  from public.programs p join public.organizations o on o.id = p.organization_id
  left join public.profiles me on me.user_id = auth.uid() and connectphl_private.can_use_profile()
  where connectphl_private.can_view_program(p.id) and (p_category_id is null or p.category_id = p_category_id)
  order by p.category_id, p.title, p.id;
$$;

create function public.create_study_group(
  p_title text, p_subject text, p_grade_min integer, p_grade_max integer,
  p_meeting_at timestamptz, p_duration_minutes integer, p_delivery_mode text,
  p_location_details text default null, p_meeting_url text default null,
  p_max_members integer default 8, p_description text default ''
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_group_id uuid;
  v_grade integer;
begin
  if v_user is null then
    raise exception 'Complete onboarding with current consent and any required guardian approval.' using errcode = '42501';
  end if;
  -- Serialize profile-dependent actions with profile edits/consent withdrawal.
  select p.grade_level into v_grade from public.profiles p where p.user_id = v_user for update;
  if not found or not connectphl_private.can_use_profile() then
    raise exception 'Complete onboarding with current consent and any required guardian approval.' using errcode = '42501';
  end if;
  if v_grade not between p_grade_min and p_grade_max then
    raise exception 'The group grade range must include your grade.' using errcode = '23514';
  end if;
  if p_meeting_at <= now() then raise exception 'Choose a future meeting time.' using errcode = '23514'; end if;
  if (p_delivery_mode in ('in_person', 'hybrid') and nullif(btrim(p_location_details), '') is null)
    or (p_delivery_mode in ('online', 'hybrid') and nullif(btrim(p_meeting_url), '') is null) then
    raise exception 'Supply the meeting location and/or HTTPS online link for the selected meeting mode.' using errcode = '23514';
  end if;
  insert into public.study_groups(created_by, title, subject, description, grade_min, grade_max,
    meeting_at, duration_minutes, delivery_mode, max_members)
  values (v_user, p_title, p_subject, coalesce(p_description, ''), p_grade_min, p_grade_max,
    p_meeting_at, p_duration_minutes, p_delivery_mode, p_max_members)
  returning id into v_group_id;
  insert into public.study_group_memberships(group_id, user_id, role) values (v_group_id, v_user, 'owner');
  insert into public.study_group_meeting_details(group_id, location_details, meeting_url)
    values (v_group_id, nullif(btrim(p_location_details), ''), nullif(btrim(p_meeting_url), ''));
  return v_group_id;
end;
$$;

create function public.join_study_group(p_group_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_group public.study_groups;
  v_membership public.study_group_memberships;
  v_grade integer;
begin
  if v_user is null then
    raise exception 'Complete onboarding with current consent and any required guardian approval.' using errcode = '42501';
  end if;
  -- Lock the profile before the group, matching withdrawal's lock order. A
  -- concurrent withdrawal cannot finish and leave a newly joined active row.
  select grade_level into v_grade from public.profiles where user_id = v_user for update;
  if not found or not connectphl_private.can_use_profile() then
    raise exception 'Complete onboarding with current consent and any required guardian approval.' using errcode = '42501';
  end if;
  -- All joins/leaves lock the parent row: two concurrent last-slot requests
  -- cannot both count the same free seat, even with different membership rows.
  select * into v_group from public.study_groups where id = p_group_id for update;
  if not found or v_group.status <> 'open' or v_group.moderation_status <> 'approved'
    or v_group.meeting_at <= now() then
    raise exception 'This group is unavailable.' using errcode = '42501';
  end if;
  if v_grade not between v_group.grade_min and v_group.grade_max then
    raise exception 'This group is outside your grade range.' using errcode = '42501';
  end if;
  select * into v_membership from public.study_group_memberships where group_id = p_group_id and user_id = v_user;
  if found and v_membership.status = 'active' then return; end if; -- idempotent
  if found and v_membership.status = 'removed' then
    raise exception 'A moderator removed this membership.' using errcode = '42501';
  end if;
  if (select count(*) from public.study_group_memberships m where m.group_id = p_group_id and m.status = 'active') >= v_group.max_members then
    raise exception 'This group is full.' using errcode = '23514';
  end if;
  insert into public.study_group_memberships(group_id, user_id, role) values (p_group_id, v_user, 'member')
    on conflict (group_id, user_id) do update set status = 'active', joined_at = now(), left_at = null;
end;
$$;

create function public.close_study_group(p_group_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.study_groups;
begin
  if auth.uid() is null or (not connectphl_private.can_use_profile() and not connectphl_private.is_staff()) then
    raise exception 'Sign in with current consent first.' using errcode = '42501';
  end if;
  select * into v_group from public.study_groups where id = p_group_id for update;
  if not found or (v_group.created_by <> auth.uid() and not connectphl_private.is_staff()) then
    raise exception 'Only the owner or a moderator can close this group.' using errcode = '42501';
  end if;
  update public.study_groups set status = 'closed' where id = p_group_id;
end;
$$;

create function public.leave_study_group(p_group_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.study_groups;
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select * into v_group from public.study_groups where id = p_group_id for update;
  if not found or not exists (select 1 from public.study_group_memberships m
    where m.group_id = p_group_id and m.user_id = auth.uid()) then
    raise exception 'This group is unavailable.' using errcode = '42501';
  end if;
  if v_group.created_by = auth.uid() and v_group.status = 'open' then
    raise exception 'Close the group before leaving as its owner.' using errcode = '23514';
  end if;
  update public.study_group_memberships set status = 'left', left_at = now()
    where group_id = p_group_id and user_id = auth.uid() and status = 'active';
end;
$$;

create function public.submit_report(
  p_reason text, p_details text default null, p_program_id uuid default null,
  p_group_id uuid default null, p_member_user_id uuid default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is null or not connectphl_private.can_use_profile() then
    raise exception 'Complete onboarding with current consent to submit a report.' using errcode = '42501';
  end if;
  if num_nonnulls(p_program_id, p_group_id) <> 1 or (p_member_user_id is not null and p_group_id is null) then
    raise exception 'Choose exactly one visible program or group to report.' using errcode = '23514';
  end if;
  if p_program_id is not null and not connectphl_private.can_view_program(p_program_id) then
    raise exception 'This program is unavailable.' using errcode = '42501';
  end if;
  if p_group_id is not null and not connectphl_private.can_view_group(p_group_id) then
    raise exception 'This group is unavailable.' using errcode = '42501';
  end if;
  if p_member_user_id is not null and (
    not connectphl_private.is_group_member(p_group_id) or not exists (
      select 1 from public.study_group_memberships m
      where m.group_id = p_group_id and m.user_id = p_member_user_id and m.status = 'active'
    )
  ) then
    raise exception 'Member reports require shared, active group membership.' using errcode = '42501';
  end if;
  insert into public.reports(reporter_id, program_id, group_id, member_user_id, target_type, target_reference, reason, details)
  values (auth.uid(), p_program_id, p_group_id, p_member_user_id,
    case when p_member_user_id is not null then 'group_member' when p_group_id is not null then 'group' else 'program' end,
    coalesce(p_member_user_id, p_group_id, p_program_id), p_reason, nullif(btrim(p_details), ''))
  returning id into v_id;
  return v_id;
end;
$$;

-- Moderator permissions come ONLY from trusted staff_accounts, never from
-- client-submitted metadata or a profile role. A report queues review; it does
-- not let a malicious reporter automatically hide another student's group.
create function public.moderate_study_group(p_group_id uuid, p_moderation_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not connectphl_private.is_staff() then raise exception 'Trusted moderator access required.' using errcode = '42501'; end if;
  if p_moderation_status not in ('pending', 'approved', 'hidden') or p_moderation_status is null then
    raise exception 'Choose a valid moderation status.' using errcode = '23514';
  end if;
  update public.study_groups set moderation_status = p_moderation_status where id = p_group_id;
  if not found then raise exception 'Group not found.' using errcode = '22023'; end if;
end;
$$;

create function public.moderate_group_member(p_group_id uuid, p_member_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.study_groups;
begin
  if not connectphl_private.is_staff() then raise exception 'Trusted moderator access required.' using errcode = '42501'; end if;
  select * into v_group from public.study_groups where id = p_group_id for update;
  if not found then raise exception 'Group not found.' using errcode = '22023'; end if;
  if v_group.created_by = p_member_user_id then
    raise exception 'Hide or close a group instead of removing its owner.' using errcode = '23514';
  end if;
  update public.study_group_memberships set status = 'removed', left_at = now()
    where group_id = p_group_id and user_id = p_member_user_id;
  if not found then raise exception 'Membership not found.' using errcode = '22023'; end if;
end;
$$;

create function public.moderate_report(p_report_id uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not connectphl_private.is_staff() then raise exception 'Trusted moderator access required.' using errcode = '42501'; end if;
  if p_status not in ('open', 'reviewing', 'resolved', 'dismissed') or p_status is null then
    raise exception 'Choose a valid report status.' using errcode = '23514';
  end if;
  update public.reports set status = p_status,
    resolved_at = case when p_status in ('resolved', 'dismissed') then now() else null end
    where id = p_report_id;
  if not found then raise exception 'Report not found.' using errcode = '22023'; end if;
end;
$$;


alter table public.categories enable row level security;
alter table public.student_availability enable row level security;
alter table public.organizations enable row level security;
alter table public.programs enable row level security;
alter table public.program_interests enable row level security;
alter table public.program_eligible_zips enable row level security;
alter table public.program_sessions enable row level security;
alter table public.study_groups enable row level security;
alter table public.study_group_memberships enable row level security;
alter table public.study_group_meeting_details enable row level security;
alter table public.reports enable row level security;

create policy categories_read on public.categories for select to anon, authenticated using (true);

create policy categories_staff_write on public.categories for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy student_availability_self_read on public.student_availability for select to authenticated using (user_id = auth.uid());

create policy student_availability_self_insert on public.student_availability for insert to authenticated
  with check (user_id = auth.uid() and connectphl_private.can_use_profile());

create policy student_availability_self_update on public.student_availability for update to authenticated
  using (user_id = auth.uid() and connectphl_private.can_use_profile())
  with check (user_id = auth.uid() and connectphl_private.can_use_profile());

create policy student_availability_self_delete on public.student_availability for delete to authenticated using (user_id = auth.uid());

create policy organizations_read on public.organizations for select to anon, authenticated
  using (is_verified or connectphl_private.is_staff());

create policy organizations_staff_write on public.organizations for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy programs_read on public.programs for select to anon, authenticated
  using (connectphl_private.can_view_program(id) or connectphl_private.is_staff());

create policy programs_staff_write on public.programs for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy program_interests_read on public.program_interests for select to anon, authenticated
  using (connectphl_private.can_view_program(program_id) or connectphl_private.is_staff());

create policy program_interests_staff_write on public.program_interests for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy program_eligible_zips_read on public.program_eligible_zips for select to anon, authenticated
  using (connectphl_private.can_view_program(program_id) or connectphl_private.is_staff());

create policy program_eligible_zips_staff_write on public.program_eligible_zips for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy program_sessions_read on public.program_sessions for select to anon, authenticated
  using (connectphl_private.can_view_program(program_id) or connectphl_private.is_staff());

create policy program_sessions_staff_write on public.program_sessions for all to authenticated
  using (connectphl_private.is_staff()) with check (connectphl_private.is_staff());

create policy study_groups_read on public.study_groups for select to authenticated
  using (connectphl_private.can_view_group(id) or connectphl_private.is_staff());

create policy study_group_memberships_read on public.study_group_memberships for select to authenticated
  using (connectphl_private.is_staff() or (connectphl_private.can_use_profile() and (
    user_id = auth.uid() or connectphl_private.can_view_meeting_details(group_id)
  )));

create policy study_group_meeting_details_read on public.study_group_meeting_details for select to authenticated
  using (connectphl_private.can_view_meeting_details(group_id) or connectphl_private.is_staff());

create policy reports_read on public.reports for select to authenticated
  using (reporter_id = auth.uid() or connectphl_private.is_staff());

-- Reset privileges on NEW tables/functions only; leave existing profile
-- grants and helper ownership in the preceding migration intact.
revoke all on public.categories, public.student_availability, public.organizations,
  public.programs, public.program_interests, public.program_eligible_zips,
  public.program_sessions, public.study_groups, public.study_group_memberships,
  public.study_group_meeting_details, public.reports from public, anon, authenticated;
grant select on public.categories, public.organizations, public.programs,
  public.program_interests, public.program_eligible_zips, public.program_sessions to anon, authenticated;
grant select on public.student_availability, public.study_group_memberships,
  public.study_group_meeting_details, public.reports to authenticated;
grant select (id, title, subject, description, grade_min, grade_max, meeting_at,
  duration_minutes, timezone, delivery_mode, max_members, status, moderation_status,
  created_at) on public.study_groups to authenticated;
grant insert, update, delete on public.categories, public.organizations, public.programs,
  public.program_interests, public.program_eligible_zips, public.program_sessions to authenticated;
grant insert, update, delete on public.student_availability to authenticated;
grant all on public.categories, public.student_availability, public.organizations,
  public.programs, public.program_interests, public.program_eligible_zips,
  public.program_sessions, public.study_groups, public.study_group_memberships,
  public.study_group_meeting_details, public.reports to service_role;

revoke all on function connectphl_private.can_view_program(uuid),
  connectphl_private.is_group_member(uuid), connectphl_private.can_view_group(uuid),
  connectphl_private.can_view_meeting_details(uuid),
  connectphl_private.validate_program_publication() from public, anon, authenticated;
grant execute on function connectphl_private.can_view_program(uuid) to anon, authenticated;
grant execute on function connectphl_private.is_group_member(uuid),
  connectphl_private.can_view_group(uuid), connectphl_private.can_view_meeting_details(uuid) to authenticated;
grant execute on function connectphl_private.can_view_program(uuid),
  connectphl_private.is_group_member(uuid), connectphl_private.can_view_group(uuid),
  connectphl_private.can_view_meeting_details(uuid),
  connectphl_private.validate_program_publication() to service_role;

revoke all on function public.withdraw_consent(), public.browse_programs(text),
  public.create_study_group(text,text,integer,integer,timestamptz,integer,text,text,text,integer,text),
  public.join_study_group(uuid), public.close_study_group(uuid), public.leave_study_group(uuid),
  public.submit_report(text,text,uuid,uuid,uuid),
  public.moderate_study_group(uuid,text), public.moderate_group_member(uuid,uuid),
  public.moderate_report(uuid,text) from public, anon, authenticated;
grant execute on function public.browse_programs(text) to anon, authenticated, service_role;
grant execute on function public.withdraw_consent(),
  public.create_study_group(text,text,integer,integer,timestamptz,integer,text,text,text,integer,text),
  public.join_study_group(uuid), public.close_study_group(uuid), public.leave_study_group(uuid),
  public.submit_report(text,text,uuid,uuid,uuid),
  public.moderate_study_group(uuid,text), public.moderate_group_member(uuid,uuid),
  public.moderate_report(uuid,text) to authenticated, service_role;
commit;
