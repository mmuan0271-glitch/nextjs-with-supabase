-- Review draft. Optional private preferences; no programs or student rows seeded.
begin;
alter table public.profiles add column goal text check(goal in ('improve-grades','test-prep','college-planning','career-exploration','explore-interests'));

create function public.save_matching_preferences(
 p_gpa numeric,p_goal text,p_interest_ids text[],p_document_id uuid,p_accept_sensitive_terms boolean
)
returns table(gpa numeric,goal text,interest_ids text[])
language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_profile public.profiles;
begin
 if v_user is null then raise exception 'Sign in first.' using errcode='42501';end if;
 select * into v_profile from public.profiles p where p.user_id=v_user for update;
 if not found then raise exception 'Save your Smart Profile first.' using errcode='42501';end if;
 perform connectphl_private.validate_smart_profile(v_profile.age,v_profile.grade_level,v_profile.zip_code,p_document_id,p_accept_sensitive_terms);
 if p_gpa is not null and (p_gpa<0 or p_gpa>4 or scale(p_gpa)>2) then raise exception 'GPA must be from 0 to 4 with up to two decimals.' using errcode='23514';end if;
 if p_goal is not null and p_goal not in ('improve-grades','test-prep','college-planning','career-exploration','explore-interests') then raise exception 'Choose a valid goal.' using errcode='23514';end if;
 if cardinality(p_interest_ids)>8 or exists(select 1 from unnest(p_interest_ids) requested(id) where not exists(select 1 from public.interests i where i.id=requested.id)) then raise exception 'Choose valid interests.' using errcode='23514';end if;
 update public.profiles p set gpa=p_gpa,goal=p_goal,updated_at=now() where p.user_id=v_user;
 insert into public.user_consents(user_id,document_id) values(v_user,p_document_id) on conflict(user_id,document_id) where revoked_at is null do nothing;
 delete from public.profile_interests pi where pi.user_id=v_user;
 insert into public.profile_interests(user_id,interest_id) select v_user,requested.id from(select distinct unnest(coalesce(p_interest_ids,'{}'::text[])) id) requested;
 return query select p.gpa,p.goal,array(select pi.interest_id from public.profile_interests pi where pi.user_id=v_user order by pi.interest_id) from public.profiles p where p.user_id=v_user;
end;$$;
revoke all on function public.save_matching_preferences(numeric,text,text[],uuid,boolean) from public,anon,authenticated;
grant execute on function public.save_matching_preferences(numeric,text,text[],uuid,boolean) to authenticated,service_role;
commit;
