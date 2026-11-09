-- REVIEW FIRST. Additive upgrade for the EXISTING seven-table profile subset.
-- Not the full MVP installer. No tables/data are dropped, no Auth users or legal
-- agreement text are seeded. No remote installation is authorized by this file.
-- Apply as SQL admin only after approving the release and reviewing this change.
begin;

do $$
begin
  if to_regclass('public.profiles') is null
    or to_regclass('public.user_consents') is null
    or to_regclass('public.consent_documents') is null
    or to_regclass('public.profile_interests') is null
    or to_regclass('connectphl_private.guardian_approvals') is null
    or to_regclass('connectphl_private.staff_accounts') is null
    or to_regprocedure('connectphl_private.has_guardian_approval(uuid)') is null then
    raise exception 'This upgrade requires the reviewed existing profile subset. Do not run the full baseline over existing tables.';
  end if;
  if to_regprocedure('connectphl_private.has_verified_access(text)') is not null then
    raise exception 'Verified account access is installed. Review integration before changing profile functions; do not bypass its protections.';
  end if;
end;
$$;

-- Private helper, executable only by trusted function owners/service operators.
create or replace function connectphl_private.validate_smart_profile(
  p_age integer, p_grade_level integer, p_zip_code text,
  p_document_id uuid, p_accept_sensitive_terms boolean
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to save a profile.' using errcode='42501'; end if;
  if p_age is null or p_age not between 1 and 120
    or p_grade_level is null or p_grade_level not between 1 and 12
    or p_zip_code is null or p_zip_code !~ '^[0-9]{5}$' then
    raise exception 'Supply a valid age, grade and five-digit ZIP code.' using errcode='23514';
  end if;
  if p_accept_sensitive_terms is not true then
    raise exception 'Explicit acceptance of the sensitive-data agreement is required.' using errcode='23514';
  end if;
  if not exists(select 1 from public.consent_documents d where d.id=p_document_id
    and d.current_for_onboarding and d.published_at<=now()) then
    raise exception 'Read and accept the current published sensitive-data agreement.' using errcode='23514';
  end if;
  if p_age<13 and not connectphl_private.has_guardian_approval(auth.uid()) then
    raise exception 'Verified guardian approval is required before saving an under-13 profile.' using errcode='42501';
  end if;
end;
$$;

-- Keep the installed seven-argument signature. A visit or repeated creation
-- cannot overwrite an existing profile or erase its optional GPA/interests.
create or replace function public.complete_onboarding(
  p_age integer, p_grade_level integer, p_zip_code text,
  p_document_id uuid, p_accept_sensitive_terms boolean,
  p_gpa numeric default null, p_interest_ids text[] default '{}'
)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_profile public.profiles;
begin
  perform connectphl_private.validate_smart_profile(p_age,p_grade_level,p_zip_code,p_document_id,p_accept_sensitive_terms);
  if exists(select 1 from unnest(coalesce(p_interest_ids,'{}'::text[])) as requested(id)
    where not exists(select 1 from public.interests i where i.id=requested.id)) then
    raise exception 'Choose valid interests.' using errcode='23514';
  end if;
  insert into public.profiles(user_id,age,grade_level,zip_code,gpa)
    values(v_user,p_age,p_grade_level,p_zip_code,p_gpa) returning * into v_profile;
  insert into public.user_consents(user_id,document_id) values(v_user,p_document_id)
    on conflict(user_id,document_id) where revoked_at is null do nothing;
  insert into public.profile_interests(user_id,interest_id)
    select v_user,requested.id from(select distinct unnest(coalesce(p_interest_ids,'{}'::text[])) as id) requested;
  return v_profile;
end;
$$;

-- Only eligibility fields are edited. Optional matching inputs are preserved.
-- Consent and profile changes are one transaction; a stale document or missing
-- guardian approval rejects the entire edit rather than recording false success.
create or replace function public.update_profile(
  p_age integer, p_grade_level integer, p_zip_code text,
  p_document_id uuid, p_accept_sensitive_terms boolean
)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_profile public.profiles;
begin
  if v_user is null then raise exception 'Sign in to save a profile.' using errcode='42501'; end if;
  perform 1 from public.profiles where user_id=v_user for update;
  if not found then raise exception 'Create your profile before editing it.' using errcode='22023'; end if;
  perform connectphl_private.validate_smart_profile(p_age,p_grade_level,p_zip_code,p_document_id,p_accept_sensitive_terms);
  update public.profiles set age=p_age,grade_level=p_grade_level,zip_code=p_zip_code,updated_at=now()
    where user_id=v_user returning * into v_profile;
  insert into public.user_consents(user_id,document_id) values(v_user,p_document_id)
    on conflict(user_id,document_id) where revoked_at is null do nothing;
  return v_profile;
end;
$$;

alter table public.profiles enable row level security;
alter table public.user_consents enable row level security;
alter table public.consent_documents enable row level security;
alter table connectphl_private.staff_accounts enable row level security;
alter table connectphl_private.guardian_approvals enable row level security;

-- Restrictive policies also constrain any older permissive SELECT policy.
drop policy if exists smart_profiles_owner_guard on public.profiles;
create policy smart_profiles_owner_guard on public.profiles as restrictive for select to authenticated using(user_id=auth.uid());
drop policy if exists smart_profiles_owner_read on public.profiles;
create policy smart_profiles_owner_read on public.profiles for select to authenticated using(user_id=auth.uid());
drop policy if exists smart_consents_owner_guard on public.user_consents;
create policy smart_consents_owner_guard on public.user_consents as restrictive for select to authenticated using(user_id=auth.uid());
drop policy if exists smart_consents_owner_read on public.user_consents;
create policy smart_consents_owner_read on public.user_consents for select to authenticated using(user_id=auth.uid());
drop policy if exists smart_agreements_published_guard on public.consent_documents;
create policy smart_agreements_published_guard on public.consent_documents as restrictive for select to anon,authenticated using(published_at<=now());
drop policy if exists smart_agreements_published_read on public.consent_documents;
create policy smart_agreements_published_read on public.consent_documents for select to anon,authenticated using(published_at<=now());

revoke all on public.profiles,public.user_consents,public.consent_documents from public,anon,authenticated;
grant select on public.profiles,public.user_consents to authenticated;
grant select on public.consent_documents to anon,authenticated;
grant all on public.profiles,public.user_consents,public.consent_documents to service_role;
revoke all on connectphl_private.staff_accounts,connectphl_private.guardian_approvals from public,anon,authenticated;
grant all on connectphl_private.staff_accounts,connectphl_private.guardian_approvals to service_role;

revoke all on function connectphl_private.validate_smart_profile(integer,integer,text,uuid,boolean) from public,anon,authenticated;
revoke all on function public.complete_onboarding(integer,integer,text,uuid,boolean,numeric,text[]),
  public.update_profile(integer,integer,text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.complete_onboarding(integer,integer,text,uuid,boolean,numeric,text[]),
  public.update_profile(integer,integer,text,uuid,boolean) to authenticated,service_role;
grant execute on function connectphl_private.validate_smart_profile(integer,integer,text,uuid,boolean) to service_role;

comment on function public.update_profile(integer,integer,text,uuid,boolean) is
  'Own-profile eligibility edits with current explicit agreement and trusted guardian checks. No caller-selected user ID; preserves optional GPA/interests.';
commit;
