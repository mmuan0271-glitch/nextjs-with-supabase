-- Teacher portal only. The existing student and moderation policies are untouched.
-- School identity is verified by the reviewing administrator before approval.
begin;

create table connectphl_private.account_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_type text not null check (account_type = 'teacher'),
  teacher_status text not null default 'pending' check (teacher_status in ('pending', 'approved', 'rejected', 'revoked')),
  approved_email text,
  approved_at timestamptz,
  reviewed_by uuid references connectphl_private.staff_accounts(user_id) on delete restrict,
  credential_version bigint not null default 1,
  credentials_changed_at timestamptz not null default clock_timestamp(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (teacher_status <> 'approved' or (account_type = 'teacher' and approved_email is not null and approved_at is not null and reviewed_by is not null))
);
comment on table connectphl_private.account_access is
  'Teacher access records are created by trusted administrators. Public signup and Auth user metadata never assign approval.';

create table connectphl_private.auth_rate_limits (
  account_key text primary key,
  window_started_at timestamptz not null default now(),
  sends integer not null default 0 check (sends >= 0),
  failures integer not null default 0 check (failures >= 0),
  next_send_at timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table connectphl_private.pending_challenges (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid references auth.users(id) on delete cascade,
  email text not null,
  account_type text not null check (account_type = 'teacher'),
  kind text not null check (kind = 'login'),
  state text not null check (state in ('sending', 'ready', 'verifying', 'consumed', 'cancelled', 'locked')),
  lease_id uuid,
  lease_expires_at timestamptz,
  verification_attempts integer not null default 0 check (verification_attempts between 0 and 5),
  generation integer not null default 1 check (generation >= 1),
  password_verified_at timestamptz,
  credential_version bigint,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  consumed_at timestamptz,
  check (expires_at <= created_at + interval '10 minutes'),
  check (user_id is not null and password_verified_at is not null and credential_version is not null),
  check ((state in ('sending', 'verifying') and lease_id is not null and lease_expires_at is not null)
    or (state not in ('sending', 'verifying') and lease_id is null and lease_expires_at is null))
);
create index pending_challenges_email_idx on connectphl_private.pending_challenges(email, created_at);
comment on table connectphl_private.pending_challenges is
  'Private ten-minute proof of a server-validated teacher password. The browser challenge is stored only as a digest. No password or OTP is stored.';

create table connectphl_private.verified_sessions (
  session_id uuid primary key references auth.sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  verified_email text not null,
  credential_version bigint not null,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '12 hours'),
  check (expires_at > verified_at and expires_at <= verified_at + interval '12 hours')
);
create index verified_sessions_user_idx on connectphl_private.verified_sessions(user_id);
comment on table connectphl_private.verified_sessions is
  'App authorization receipt for a specific live Supabase session after BOTH password and email OTP. This does not change JWT AAL or implement native Supabase MFA.';

create function connectphl_private.invalidate_changed_credentials()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if lower(new.email) is distinct from lower(old.email)
    or new.encrypted_password is distinct from old.encrypted_password then
    update connectphl_private.account_access set credential_version=credential_version+1,
      credentials_changed_at=clock_timestamp(),updated_at=now() where user_id=new.id;
    if not found then return new; end if;
    delete from connectphl_private.verified_sessions where user_id = new.id;
    update connectphl_private.pending_challenges set state = 'cancelled', lease_id = null, lease_expires_at = null
      where (user_id = new.id or email = lower(old.email)) and state in ('sending', 'ready', 'verifying');
  end if;
  if lower(new.email) is distinct from lower(old.email) then
    update connectphl_private.account_access set teacher_status = 'pending', approved_email = null,
      approved_at = null, reviewed_by = null, updated_at = now()
      where user_id = new.id and account_type = 'teacher';
  end if;
  return new;
end;
$$;
create trigger connectphl_invalidate_teacher_credentials after update of email,encrypted_password on auth.users
for each row execute function connectphl_private.invalidate_changed_credentials();

create function connectphl_private.has_verified_session()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from connectphl_private.verified_sessions v
    join auth.sessions s on s.id = v.session_id and s.user_id = v.user_id
    join auth.users u on u.id = v.user_id
    join connectphl_private.account_access a on a.user_id = v.user_id
    where v.user_id = auth.uid() and v.session_id::text = auth.jwt()->>'session_id'
      and v.expires_at > now() and u.email_confirmed_at is not null
      and lower(u.email) = v.verified_email
      and a.teacher_status = 'approved' and a.approved_email = lower(u.email)
      and (s.not_after is null or s.not_after>now()) and a.credential_version=v.credential_version
  );
$$;

create function public.auth_session_status()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'verified', connectphl_private.has_verified_session(),
    'account_type', a.account_type,
    'approval_status', case when a.teacher_status = 'approved' and a.approved_email is distinct from lower(u.email) then 'pending'
      when a.teacher_status in ('rejected','revoked') then 'denied'
      else a.teacher_status end
  )
  from auth.users u left join connectphl_private.account_access a on a.user_id = u.id
  where u.id = auth.uid();
$$;

create function connectphl_private.challenge_result(p_challenge connectphl_private.pending_challenges)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ok',true,'state',p_challenge.state,'lease_id',p_challenge.lease_id,
    'email',p_challenge.email,'user_id',p_challenge.user_id,'account_type',p_challenge.account_type,
    'kind',p_challenge.kind,'expires_at',p_challenge.expires_at,
    'resend_after',r.next_send_at,'attempts_remaining',greatest(0,5-p_challenge.verification_attempts))
  from connectphl_private.auth_rate_limits r where r.account_key = md5(p_challenge.email);
$$;

create function public.auth_start_challenge(p_token_hash text, p_email text, p_account_type text, p_kind text, p_user_id uuid default null,p_password_session_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(btrim(p_email)); v_rate connectphl_private.auth_rate_limits; v_challenge connectphl_private.pending_challenges; v_version bigint;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' or v_email is null
    or char_length(v_email) not between 3 and 320 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+$'
    or p_account_type is distinct from 'teacher'
    or p_kind is distinct from 'login' then
    raise exception 'Invalid authentication challenge input.' using errcode = '22023';
  end if;
  -- Match credential-update trigger lock ordering: Auth user, then challenge.
  -- The broker must reserve while its validated password session still exists.
  -- This broker supports approved teacher sign-in only.
    perform 1 from auth.users where id=p_user_id for share;
    select a.credential_version into v_version from auth.users u
    join connectphl_private.account_access a on a.user_id = u.id
    join auth.sessions s on s.user_id=u.id and s.id=p_password_session_id
    where u.id = p_user_id and lower(u.email) = v_email and u.email_confirmed_at is not null
      and a.account_type = p_account_type and a.teacher_status = 'approved' and a.approved_email = v_email
      and s.created_at > a.credentials_changed_at and (s.not_after is null or s.not_after>now());
    if not found then return jsonb_build_object('ok',false,'code','account_mismatch'); end if;
  if exists(select 1 from connectphl_private.pending_challenges where token_hash=p_token_hash) then
    return jsonb_build_object('ok',false,'code','invalid_request');
  end if;
  delete from connectphl_private.pending_challenges where user_id=p_user_id and expires_at <= now();
  insert into connectphl_private.auth_rate_limits(account_key) values(md5(v_email)) on conflict do nothing;
  select * into v_rate from connectphl_private.auth_rate_limits where account_key=md5(v_email) for update;
  if v_rate.blocked_until > now() then
    return jsonb_build_object('ok',false,'code','locked','retry_after_seconds',ceil(extract(epoch from v_rate.blocked_until-now())));
  end if;
  if v_rate.window_started_at <= now()-interval '15 minutes' then
    update connectphl_private.auth_rate_limits set window_started_at=now(),sends=0,failures=0,blocked_until=null
      where account_key=v_rate.account_key returning * into v_rate;
  end if;
  if v_rate.next_send_at > now() or v_rate.sends >= 5 then
    return jsonb_build_object('ok',false,'code','rate_limited','retry_after_seconds',greatest(1,ceil(extract(epoch from
      greatest(v_rate.next_send_at,case when v_rate.sends>=5 then v_rate.window_started_at+interval '15 minutes' else now() end)-now()))));
  end if;
  update connectphl_private.auth_rate_limits set sends=sends+1,next_send_at=now()+interval '60 seconds',updated_at=now()
    where account_key=v_rate.account_key;
  update connectphl_private.pending_challenges set state='cancelled',lease_id=null,lease_expires_at=null
    where email=v_email and state in ('sending','ready','verifying');
  insert into connectphl_private.pending_challenges(token_hash,user_id,email,account_type,kind,state,lease_id,lease_expires_at,password_verified_at,credential_version,expires_at)
    values(p_token_hash,case when p_kind='login' then p_user_id else null end,v_email,p_account_type,p_kind,'sending',gen_random_uuid(),now()+interval '90 seconds',
      case when p_kind='login' then now() else null end,v_version,now()+interval '10 minutes') returning * into v_challenge;
  return connectphl_private.challenge_result(v_challenge);
end;
$$;

create function public.auth_challenge_ready(p_token_hash text,p_lease_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_challenge connectphl_private.pending_challenges;
begin
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash for update;
  if not found or v_challenge.expires_at <= now() then return jsonb_build_object('ok',false,'code','expired'); end if;
  if v_challenge.state <> 'sending' or v_challenge.lease_id is distinct from p_lease_id or v_challenge.lease_expires_at <= now() then
    return jsonb_build_object('ok',false,'code','busy');
  end if;
  update connectphl_private.pending_challenges set state='ready',lease_id=null,lease_expires_at=null
    where token_hash=p_token_hash returning * into v_challenge;
  return connectphl_private.challenge_result(v_challenge);
end;
$$;

create function public.auth_resend_challenge(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_challenge connectphl_private.pending_challenges; v_rate connectphl_private.auth_rate_limits;
begin
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash;
  if not found then return jsonb_build_object('ok',false,'code','expired'); end if;
  select * into v_rate from connectphl_private.auth_rate_limits where account_key=md5(v_challenge.email) for update;
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash for update;
  if v_challenge.expires_at<=now() or v_challenge.state in ('consumed','cancelled') then return jsonb_build_object('ok',false,'code','expired'); end if;
  if v_rate.blocked_until>now() or v_challenge.state='locked' or v_challenge.verification_attempts>=5 then return jsonb_build_object('ok',false,'code','locked'); end if;
  if v_challenge.state in ('sending','verifying') and v_challenge.lease_expires_at>now() then return jsonb_build_object('ok',false,'code','busy'); end if;
  if v_rate.next_send_at>now() or v_rate.sends>=5 then
    return jsonb_build_object('ok',false,'code','rate_limited','retry_after_seconds',greatest(1,ceil(extract(epoch from
      greatest(v_rate.next_send_at,case when v_rate.sends>=5 then v_rate.window_started_at+interval '15 minutes' else now() end)-now()))));
  end if;
  update connectphl_private.auth_rate_limits set sends=sends+1,next_send_at=now()+interval '60 seconds',updated_at=now() where account_key=v_rate.account_key;
  update connectphl_private.pending_challenges set state='sending',lease_id=gen_random_uuid(),lease_expires_at=now()+interval '90 seconds',generation=generation+1
    where token_hash=p_token_hash returning * into v_challenge;
  return connectphl_private.challenge_result(v_challenge);
end;
$$;

create function public.auth_lock_challenge(p_token_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_challenge connectphl_private.pending_challenges; v_rate connectphl_private.auth_rate_limits;
begin
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash;
  if not found then return jsonb_build_object('ok',false,'code','expired'); end if;
  select * into v_rate from connectphl_private.auth_rate_limits where account_key=md5(v_challenge.email) for update;
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash for update;
  if v_challenge.expires_at<=now() or v_challenge.state in ('consumed','cancelled') then return jsonb_build_object('ok',false,'code','expired'); end if;
  if v_challenge.state='locked' or v_challenge.verification_attempts>=5 or v_rate.blocked_until>now() then
    return jsonb_build_object('ok',false,'code','locked');
  end if;
  if v_challenge.state<>'ready' then return jsonb_build_object('ok',false,'code','busy'); end if;
  update connectphl_private.pending_challenges set state='verifying',lease_id=gen_random_uuid(),lease_expires_at=now()+interval '90 seconds',verification_attempts=verification_attempts+1
    where token_hash=p_token_hash returning * into v_challenge;
  return connectphl_private.challenge_result(v_challenge);
end;
$$;

create function public.auth_fail_challenge(p_token_hash text,p_lease_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_challenge connectphl_private.pending_challenges; v_rate connectphl_private.auth_rate_limits;
begin
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash;
  if not found then return jsonb_build_object('ok',false,'code','expired'); end if;
  select * into v_rate from connectphl_private.auth_rate_limits where account_key=md5(v_challenge.email) for update;
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash for update;
  if v_challenge.state<>'verifying' or v_challenge.lease_id is distinct from p_lease_id then return jsonb_build_object('ok',false,'code','busy'); end if;
  update connectphl_private.auth_rate_limits set failures=failures+1,
    blocked_until=case when failures+1>=5 then now()+interval '15 minutes' else blocked_until end,updated_at=now()
    where account_key=v_rate.account_key returning * into v_rate;
  update connectphl_private.pending_challenges set state=case when verification_attempts>=5 or v_rate.failures>=5 then 'locked' else 'ready' end,
    lease_id=null,lease_expires_at=null where token_hash=p_token_hash returning * into v_challenge;
  return jsonb_build_object('ok',false,'code',case when v_challenge.state='locked' then 'locked' else 'invalid_code' end,
    'attempts_remaining',greatest(0,least(5-v_challenge.verification_attempts,5-v_rate.failures)));
end;
$$;

create function public.auth_finish_challenge(p_token_hash text,p_lease_id uuid,p_user_id uuid,p_session_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_challenge connectphl_private.pending_challenges; v_access connectphl_private.account_access; v_email text;
begin
  -- A credential update locks this same Auth row before invalidating proofs.
  -- Acquire it BEFORE the challenge to prevent a grant being inserted after
  -- the update trigger's deletion pass or creating a user/challenge deadlock.
  perform 1 from auth.users where id=p_user_id for share;
  select * into v_challenge from connectphl_private.pending_challenges where token_hash=p_token_hash for update;
  if not found or v_challenge.expires_at<=now() then return jsonb_build_object('ok',false,'code','expired'); end if;
  if v_challenge.state<>'verifying' or v_challenge.lease_id is distinct from p_lease_id or v_challenge.lease_expires_at<=now() then
    return jsonb_build_object('ok',false,'code','busy');
  end if;
  select lower(u.email) into v_email from auth.users u join auth.sessions s on s.user_id=u.id
    where u.id=p_user_id and s.id=p_session_id and u.email_confirmed_at is not null
      and (s.not_after is null or s.not_after>now());
  select * into v_access from connectphl_private.account_access where user_id=p_user_id;
  if v_email is null or v_email is distinct from v_challenge.email or v_access.account_type is distinct from v_challenge.account_type
    or v_access.teacher_status is distinct from 'approved' or v_access.approved_email is distinct from v_email
    or v_challenge.user_id is distinct from p_user_id or v_challenge.password_verified_at is null
    or v_challenge.credential_version is distinct from v_access.credential_version then
    update connectphl_private.pending_challenges set state='cancelled',lease_id=null,lease_expires_at=null where token_hash=p_token_hash;
    return jsonb_build_object('ok',false,'code','account_mismatch');
  end if;
  insert into connectphl_private.verified_sessions(session_id,user_id,verified_email,credential_version)
    values(p_session_id,p_user_id,v_email,v_access.credential_version);
  update connectphl_private.pending_challenges set state='consumed',lease_id=null,lease_expires_at=null,consumed_at=now() where token_hash=p_token_hash;
  return jsonb_build_object('ok',true,'verified',true,'account_type','teacher','approval_status','approved');
end;
$$;

create function public.auth_cancel_challenge(p_token_hash text,p_lease_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update connectphl_private.pending_challenges set state='cancelled',lease_id=null,lease_expires_at=null
    where token_hash=p_token_hash and state not in ('consumed','cancelled')
      and (p_lease_id is null or lease_id=p_lease_id);
  return jsonb_build_object('ok',true);
end;
$$;

create function public.revoke_teacher_session()
returns void language sql security definer set search_path = '' as $$
  delete from connectphl_private.verified_sessions where user_id=auth.uid() and session_id::text=auth.jwt()->>'session_id';
$$;

create function public.auth_revoke_session_admin(p_session_id uuid,p_user_id uuid)
returns void language sql security definer set search_path = '' as $$
  delete from connectphl_private.verified_sessions where session_id=p_session_id and user_id=p_user_id;
$$;


create function connectphl_private.require_teacher_admin()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare reviewer uuid := auth.uid();
begin
  if reviewer is null or not exists (
    select 1 from connectphl_private.staff_accounts a
    join auth.sessions s on s.user_id = a.user_id
    where a.user_id = reviewer and a.role = 'admin'
      and s.id::text = auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after > now())
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;
  return reviewer;
end;
$$;

create function public.teacher_portal_reviews()
returns table (school_email text, status text, reviewed_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform connectphl_private.require_teacher_admin();
  return query select u.email::text, a.teacher_status, a.updated_at
    from connectphl_private.account_access a join auth.users u on u.id = a.user_id
    order by a.updated_at desc limit 50;
end;
$$;

create function public.review_teacher_access(p_email text, p_decision text)
returns void language plpgsql security definer set search_path = '' as $$
declare reviewer uuid := connectphl_private.require_teacher_admin();
  target_user uuid;
  school_email text := lower(btrim(p_email));
begin
  if p_decision is null or p_decision not in ('approved', 'rejected', 'revoked')
    or school_email is null or char_length(school_email) > 254
    or school_email !~ '^[^[:space:]@]+@[^[:space:]@]+$' then
    raise exception 'Choose a decision and enter a valid school email.' using errcode = '22023';
  end if;

  select u.id into target_user from auth.users u
    where lower(u.email) = school_email and u.email_confirmed_at is not null
      and (u.is_sso_user is false or u.is_sso_user is null)
    order by u.id limit 1 for update;
  if target_user is null then
    raise exception 'A confirmed account with this email is required.' using errcode = '22023';
  end if;
  if target_user = reviewer then
    raise exception 'Another administrator must review your account.' using errcode = '42501';
  end if;

  insert into connectphl_private.account_access(user_id, account_type, teacher_status, approved_email, approved_at, reviewed_by)
    values (target_user, 'teacher', p_decision, case when p_decision = 'approved' then school_email end,
      case when p_decision = 'approved' then now() end, reviewer)
    on conflict (user_id) do update set
      teacher_status = excluded.teacher_status, approved_email = excluded.approved_email,
      approved_at = excluded.approved_at, reviewed_by = excluded.reviewed_by, updated_at = now(),
      credential_version = account_access.credential_version + 1, credentials_changed_at = clock_timestamp();
  delete from connectphl_private.verified_sessions where user_id = target_user;
  update connectphl_private.pending_challenges set state='cancelled', lease_id=null, lease_expires_at=null
    where user_id=target_user and state in ('sending', 'ready', 'verifying');
end;
$$;

alter table connectphl_private.account_access enable row level security;
alter table connectphl_private.auth_rate_limits enable row level security;
alter table connectphl_private.pending_challenges enable row level security;
alter table connectphl_private.verified_sessions enable row level security;
revoke all on connectphl_private.account_access, connectphl_private.auth_rate_limits,
  connectphl_private.pending_challenges, connectphl_private.verified_sessions from public, anon, authenticated;

revoke all on function connectphl_private.invalidate_changed_credentials(),
  connectphl_private.has_verified_session(), connectphl_private.require_teacher_admin(),
  connectphl_private.challenge_result(connectphl_private.pending_challenges),
  public.auth_start_challenge(text,text,text,text,uuid,uuid), public.auth_challenge_ready(text,uuid),
  public.auth_resend_challenge(text), public.auth_lock_challenge(text), public.auth_fail_challenge(text,uuid),
  public.auth_finish_challenge(text,uuid,uuid,uuid), public.auth_cancel_challenge(text,uuid),
  public.auth_revoke_session_admin(uuid,uuid), public.revoke_teacher_session(), public.auth_session_status(),
  public.teacher_portal_reviews(), public.review_teacher_access(text,text) from public, anon, authenticated;
grant execute on function public.auth_start_challenge(text,text,text,text,uuid,uuid), public.auth_challenge_ready(text,uuid),
  public.auth_resend_challenge(text), public.auth_lock_challenge(text), public.auth_fail_challenge(text,uuid),
  public.auth_finish_challenge(text,uuid,uuid,uuid), public.auth_cancel_challenge(text,uuid),
  public.auth_revoke_session_admin(uuid,uuid) to service_role;
grant execute on function public.auth_session_status(), public.teacher_portal_reviews(), public.revoke_teacher_session(),
  public.review_teacher_access(text,text) to authenticated;

notify pgrst, 'reload schema';
commit;
