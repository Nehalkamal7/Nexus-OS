
create extension if not exists pgcrypto;

create type public.org_role as enum ('owner','admin','manager','member','guest');
create type public.member_status as enum ('active','invited','suspended','removed');
create type public.invitation_status as enum ('pending','accepted','declined','expired','revoked');
create type public.plan_tier as enum ('free','pro','business','enterprise');
create type public.notification_type as enum ('info','success','warning','error','mention','assignment','system');

create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  job_title text,
  phone text,
  timezone text not null default 'UTC',
  locale text not null default 'en',
  status text not null default 'active',
  last_seen_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_profiles_email on public.profiles(email);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  website text,
  billing_email text,
  plan public.plan_tier not null default 'free',
  owner_id uuid not null references auth.users(id) on delete restrict,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_organizations_owner on public.organizations(owner_id);

create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'member',
  status public.member_status not null default 'active',
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index idx_org_members_user on public.organization_members(user_id);
create index idx_org_members_org on public.organization_members(organization_id);

create or replace function public.is_org_member(_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organization_members m
    where m.organization_id = _org and m.user_id = auth.uid() and m.status = 'active');
$$;

create or replace function public.org_role_of(_org uuid)
returns public.org_role language sql stable security definer set search_path = public as $$
  select m.role from public.organization_members m
  where m.organization_id = _org and m.user_id = auth.uid() and m.status = 'active' limit 1;
$$;

create or replace function public.is_org_admin(_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.org_role_of(_org) in ('owner','admin');
$$;

create or replace function public.is_org_manager(_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.org_role_of(_org) in ('owner','admin','manager');
$$;

create or replace function public.shares_org_with(_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organization_members a
    join public.organization_members b on a.organization_id = b.organization_id
    where a.user_id = auth.uid() and a.status = 'active' and b.user_id = _user and b.status = 'active');
$$;

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  icon text,
  is_archived boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);
create index idx_workspaces_org on public.workspaces(organization_id);

create table public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);
create index idx_ws_members_user on public.workspace_members(user_id);
create index idx_ws_members_ws on public.workspace_members(workspace_id);

create or replace function public.workspace_org(_ws uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.workspaces where id = _ws;
$$;

create or replace function public.is_workspace_member(_ws uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.workspace_members wm where wm.workspace_id = _ws and wm.user_id = auth.uid())
      or public.is_org_admin(public.workspace_org(_ws));
$$;

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  parent_id uuid references public.departments(id) on delete set null,
  name text not null,
  code text,
  description text,
  head_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);
create index idx_departments_org on public.departments(organization_id);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  name text not null,
  description text,
  lead_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_teams_org on public.teams(organization_id);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (team_id, user_id)
);
create index idx_team_members_user on public.team_members(user_id);

create or replace function public.team_org(_team uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.teams where id = _team;
$$;

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  key text not null,
  name text not null,
  description text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, key)
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  resource text not null,
  action text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (role_id, permission_id)
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, organization_id, role_id)
);
create index idx_user_roles_user on public.user_roles(user_id);

create or replace function public.has_permission(_org uuid, _permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_org_admin(_org) or exists (
    select 1 from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid() and ur.organization_id = _org and p.key = _permission);
$$;

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  email text not null,
  role public.org_role not null default 'member',
  token text not null unique default encode(gen_random_bytes(24),'hex'),
  status public.invitation_status not null default 'pending',
  invited_by uuid references auth.users(id) on delete set null,
  expires_at timestamptz not null default now() + interval '14 days',
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_invitations_org on public.invitations(organization_id);
create index idx_invitations_email on public.invitations(lower(email));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  type public.notification_type not null default 'info',
  title text not null,
  body text,
  link text,
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  summary text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index idx_activity_org_time on public.activity_logs(organization_id, created_at desc);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  table_name text,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);
create index idx_audit_org_time on public.audit_logs(organization_id, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','organization_members','workspaces','workspace_members',
    'departments','teams','team_members','roles','permissions','invitations','notifications','user_roles']
  loop
    execute format('create trigger trg_%s_updated_at before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','organization_members','workspaces','workspace_members',
    'departments','teams','team_members','roles','permissions','role_permissions','user_roles','invitations',
    'notifications','activity_logs','audit_logs']
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "profiles_select_self_or_org" on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_org_with(id));
create policy "profiles_insert_self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles_update_self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "orgs_select_member" on public.organizations for select to authenticated
  using (public.is_org_member(id) or owner_id = auth.uid());
create policy "orgs_insert_owner" on public.organizations for insert to authenticated with check (owner_id = auth.uid());
create policy "orgs_update_admin" on public.organizations for update to authenticated using (public.is_org_admin(id)) with check (public.is_org_admin(id));
create policy "orgs_delete_owner" on public.organizations for delete to authenticated using (owner_id = auth.uid());

create policy "org_members_select" on public.organization_members for select to authenticated
  using (user_id = auth.uid() or public.is_org_member(organization_id));
create policy "org_members_insert" on public.organization_members for insert to authenticated
  with check (public.is_org_admin(organization_id) or exists (select 1 from public.organizations o where o.id = organization_id and o.owner_id = auth.uid()));
create policy "org_members_update" on public.organization_members for update to authenticated
  using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create policy "org_members_delete" on public.organization_members for delete to authenticated
  using (public.is_org_admin(organization_id) or user_id = auth.uid());

create policy "workspaces_select" on public.workspaces for select to authenticated using (public.is_org_member(organization_id));
create policy "workspaces_insert" on public.workspaces for insert to authenticated with check (public.is_org_manager(organization_id));
create policy "workspaces_update" on public.workspaces for update to authenticated using (public.is_org_manager(organization_id)) with check (public.is_org_manager(organization_id));
create policy "workspaces_delete" on public.workspaces for delete to authenticated using (public.is_org_admin(organization_id));

create policy "ws_members_select" on public.workspace_members for select to authenticated using (public.is_org_member(public.workspace_org(workspace_id)));
create policy "ws_members_write" on public.workspace_members for all to authenticated
  using (public.is_org_manager(public.workspace_org(workspace_id))) with check (public.is_org_manager(public.workspace_org(workspace_id)));

create policy "departments_select" on public.departments for select to authenticated using (public.is_org_member(organization_id));
create policy "departments_write" on public.departments for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));

create policy "teams_select" on public.teams for select to authenticated using (public.is_org_member(organization_id));
create policy "teams_write" on public.teams for all to authenticated using (public.is_org_manager(organization_id)) with check (public.is_org_manager(organization_id));

create policy "team_members_select" on public.team_members for select to authenticated using (public.is_org_member(public.team_org(team_id)));
create policy "team_members_write" on public.team_members for all to authenticated
  using (public.is_org_manager(public.team_org(team_id))) with check (public.is_org_manager(public.team_org(team_id)));

create policy "roles_select" on public.roles for select to authenticated using (organization_id is null or public.is_org_member(organization_id));
create policy "roles_write" on public.roles for all to authenticated using (organization_id is not null and public.is_org_admin(organization_id)) with check (organization_id is not null and public.is_org_admin(organization_id));

create policy "permissions_select" on public.permissions for select to authenticated using (true);

create policy "role_permissions_select" on public.role_permissions for select to authenticated
  using (exists (select 1 from public.roles r where r.id = role_id and (r.organization_id is null or public.is_org_member(r.organization_id))));
create policy "role_permissions_write" on public.role_permissions for all to authenticated
  using (exists (select 1 from public.roles r where r.id = role_id and r.organization_id is not null and public.is_org_admin(r.organization_id)))
  with check (exists (select 1 from public.roles r where r.id = role_id and r.organization_id is not null and public.is_org_admin(r.organization_id)));

create policy "user_roles_select" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_org_member(organization_id));
create policy "user_roles_write" on public.user_roles for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));

create policy "invitations_select" on public.invitations for select to authenticated
  using (public.is_org_admin(organization_id) or lower(email) = lower(coalesce(auth.jwt()->>'email','')));
create policy "invitations_insert" on public.invitations for insert to authenticated with check (public.is_org_manager(organization_id));
create policy "invitations_update" on public.invitations for update to authenticated
  using (public.is_org_admin(organization_id) or lower(email) = lower(coalesce(auth.jwt()->>'email','')))
  with check (public.is_org_admin(organization_id) or lower(email) = lower(coalesce(auth.jwt()->>'email','')));
create policy "invitations_delete" on public.invitations for delete to authenticated using (public.is_org_admin(organization_id));

create policy "notifications_select" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications_insert" on public.notifications for insert to authenticated
  with check (organization_id is null or public.is_org_member(organization_id));
create policy "notifications_update" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_delete" on public.notifications for delete to authenticated using (user_id = auth.uid());

create policy "activity_logs_select" on public.activity_logs for select to authenticated using (public.is_org_member(organization_id));
create policy "activity_logs_insert" on public.activity_logs for insert to authenticated
  with check (actor_id = auth.uid() and public.is_org_member(organization_id));

create policy "audit_logs_select" on public.audit_logs for select to authenticated using (public.is_org_admin(organization_id));
