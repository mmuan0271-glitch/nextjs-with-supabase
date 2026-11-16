-- Review-only application projections. Apply after the two 20261109 migrations.
-- No profile, consent, program, staff, or guardian records are created here.
begin;

create function public.get_account_access()
returns table (is_staff boolean, can_use_profile boolean)
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and connectphl_private.is_staff(),
    auth.uid() is not null and connectphl_private.can_use_profile();
$$;

-- Counts do not disclose member identities. Ownership is a caller-specific
-- boolean; a group's creator UUID never becomes public discovery data.
create function public.browse_study_groups(p_group_id uuid default null)
returns table (
  id uuid, title text, subject text, description text, grade_min integer,
  grade_max integer, meeting_at timestamptz, duration_minutes integer,
  delivery_mode text, max_members integer, status text, moderation_status text,
  member_count bigint, is_owner boolean, membership_role text,
  membership_status text
)
language sql stable security definer set search_path = '' as $$
  select g.id,g.title,g.subject,g.description,g.grade_min,g.grade_max,
    g.meeting_at,g.duration_minutes,g.delivery_mode,g.max_members,g.status,
    g.moderation_status,
    (select count(*) from public.study_group_memberships m
      where m.group_id=g.id and m.status='active'),
    g.created_by=auth.uid(),me.role,me.status
  from public.study_groups g
  left join public.study_group_memberships me on me.group_id=g.id
    and me.user_id=auth.uid()
  where auth.uid() is not null
    and (connectphl_private.can_view_group(g.id) or connectphl_private.is_staff())
    and (p_group_id is null or g.id=p_group_id)
  order by g.meeting_at,g.id;
$$;

revoke all on function public.get_account_access(),public.browse_study_groups(uuid)
  from public,anon,authenticated;
grant execute on function public.get_account_access(),public.browse_study_groups(uuid)
  to authenticated,service_role;

-- Replace the caller's recurring grid atomically. Profile lock ordering agrees
-- with consent withdrawal and group actions. Empty array intentionally clears it.
create function public.replace_availability(p_slots jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_slot jsonb;
begin
  if v_user is null then raise exception 'Sign in first.' using errcode='42501'; end if;
  perform 1 from public.profiles where user_id=v_user for update;
  if not found or not connectphl_private.can_use_profile() then
    raise exception 'Complete your profile with current consent first.' using errcode='42501';
  end if;
  if p_slots is null or jsonb_typeof(p_slots)<>'array' then
    raise exception 'Send an availability grid.' using errcode='23514';
  end if;
  if jsonb_array_length(p_slots)>105 then
    raise exception 'Availability grid is too large.' using errcode='23514';
  end if;
  for v_slot in select value from jsonb_array_elements(p_slots) loop
    if jsonb_typeof(v_slot)<>'string' or (v_slot #>> '{}') !~ '^[0-6]:(7|8|9|1[0-9]|2[01])$' then
      raise exception 'Choose a valid day and hour.' using errcode='23514';
    end if;
  end loop;
  delete from public.student_availability where user_id=v_user;
  insert into public.student_availability(user_id,weekday,starts_at,ends_at)
    with slots as (
      select distinct split_part(value,':',1)::integer as day,
        split_part(value,':',2)::integer as hour
      from jsonb_array_elements_text(p_slots)
    ), runs as (
      select day,hour,hour-row_number() over(partition by day order by hour) as run
      from slots
    )
    select v_user,day,make_time(min(hour),0,0),make_time(max(hour)+1,0,0)
    from runs group by day,run;
end;
$$;
revoke all on function public.replace_availability(jsonb) from public,anon,authenticated;
grant execute on function public.replace_availability(jsonb) to authenticated,service_role;
commit;
