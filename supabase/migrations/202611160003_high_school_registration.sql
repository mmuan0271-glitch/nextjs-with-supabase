-- REVIEW DRAFT. New public student registrations: ages 13–19, grades 9–12.
-- Does not create/delete Auth accounts, publish terms or enable the Auth hook.
-- Existing incompatible profiles stop installation for deliberate review.
begin;

alter table public.profiles add constraint profiles_high_school_age check (age between 13 and 19);
alter table public.profiles add constraint profiles_high_school_grade check (grade_level between 9 and 12);

create or replace function connectphl_private.validate_smart_profile(
  p_age integer, p_grade_level integer, p_zip_code text,
  p_document_id uuid, p_accept_sensitive_terms boolean
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to save a profile.' using errcode='42501'; end if;
  if p_age is null or p_age not between 13 and 19
    or p_grade_level is null or p_grade_level not between 9 and 12 then
    raise exception 'Student accounts require ages 13–19 and grades 9–12.' using errcode='23514';
  end if;
  if p_zip_code is null or p_zip_code !~ '^[0-9]{5}$' then
    raise exception 'Enter a five-digit ZIP code.' using errcode='23514';
  end if;
  if p_accept_sensitive_terms is not true then
    raise exception 'Explicit acceptance of the sensitive-data agreement is required.' using errcode='23514';
  end if;
  if not exists(select 1 from public.consent_documents d where d.id=p_document_id
    and d.current_for_onboarding and d.published_at<=now()) then
    raise exception 'Read and accept the current published sensitive-data agreement.' using errcode='23514';
  end if;
end;
$$;

create or replace function connectphl_private.can_use_profile()
returns boolean language sql stable security definer set search_path = '' as $$
  select connectphl_private.has_active_consent() and exists(
    select 1 from public.profiles p where p.user_id=auth.uid()
      and p.age between 13 and 19 and p.grade_level between 9 and 12
  );
$$;

-- Supabase calls this BEFORE inserting an Auth user. Validate self-reported
-- eligibility even for requests that bypass the app. Metadata never grants roles.
-- Pure input validation: SECURITY INVOKER, no profile or consent writes.
create function connectphl_private.before_student_signup(event jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare metadata jsonb := event->'user'->'user_metadata';
begin
  if jsonb_typeof(metadata->'connectphl_age') is distinct from 'number'
    or coalesce(metadata->>'connectphl_age','') !~ '^(13|14|15|16|17|18|19)$'
    or jsonb_typeof(metadata->'connectphl_grade_level') is distinct from 'number'
    or coalesce(metadata->>'connectphl_grade_level','') !~ '^(9|10|11|12)$' then
    return jsonb_build_object('error',jsonb_build_object('http_code',403,
      'message','ConnectPHL student accounts are for ages 13–19 in grades 9–12. You can browse as a guest.'));
  end if;
  return '{}'::jsonb;
end;
$$;

revoke all on function connectphl_private.before_student_signup(jsonb) from public,anon,authenticated;
grant usage on schema connectphl_private to supabase_auth_admin;
grant execute on function connectphl_private.before_student_signup(jsonb) to supabase_auth_admin;
revoke all on function connectphl_private.validate_smart_profile(integer,integer,text,uuid,boolean) from public,anon,authenticated;
grant execute on function connectphl_private.validate_smart_profile(integer,integer,text,uuid,boolean) to service_role;
revoke all on function connectphl_private.can_use_profile() from public,anon;
grant execute on function connectphl_private.can_use_profile() to authenticated,service_role;
comment on function connectphl_private.before_student_signup(jsonb) is
  'Self-reported high-school eligibility; no identity verification or role approval. Must be enabled as the Auth Before User Created hook separately after review.';
commit;
