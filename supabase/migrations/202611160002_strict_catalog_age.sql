-- Review-only hardening: trusted moderation is not proof of adult eligibility.
-- Apply after the catalog/group and application-query migrations.
begin;

create function connectphl_private.can_read_catalog_record(p_program_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.programs p
    where p.id=p_program_id
      and (connectphl_private.can_view_program(p.id) or connectphl_private.is_staff())
      and (p.minimum_age<18 or (
        connectphl_private.can_use_profile() and exists (
          select 1 from public.profiles me
          where me.user_id=auth.uid() and me.age>=18
        )
      ))
  );
$$;

revoke all on function connectphl_private.can_read_catalog_record(uuid)
  from public,anon,authenticated;
grant execute on function connectphl_private.can_read_catalog_record(uuid)
  to anon,authenticated,service_role;

-- Restrictive SELECT guards constrain the existing permissive staff ALL policy
-- as well as normal reads. Dependent metadata uses the same authorization.
create policy catalog_age_guard on public.programs as restrictive
  for select to anon,authenticated
  using(connectphl_private.can_read_catalog_record(id));
create policy catalog_interest_age_guard on public.program_interests as restrictive
  for select to anon,authenticated
  using(connectphl_private.can_read_catalog_record(program_id));
create policy catalog_zip_age_guard on public.program_eligible_zips as restrictive
  for select to anon,authenticated
  using(connectphl_private.can_read_catalog_record(program_id));
create policy catalog_session_age_guard on public.program_sessions as restrictive
  for select to anon,authenticated
  using(connectphl_private.can_read_catalog_record(program_id));

commit;
