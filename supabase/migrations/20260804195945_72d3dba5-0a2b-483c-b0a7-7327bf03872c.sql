
create type public.project_status as enum ('planning','active','on_track','at_risk','on_hold','completed','cancelled');
create type public.task_status as enum ('backlog','todo','in_progress','review','done','cancelled');
create type public.priority_level as enum ('low','medium','high','urgent');

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  name text not null,
  code text not null,
  description text,
  status public.project_status not null default 'planning',
  priority public.priority_level not null default 'medium',
  progress integer not null default 0 check (progress between 0 and 100),
  budget numeric(14,2) not null default 0,
  spent numeric(14,2) not null default 0,
  currency text not null default 'USD',
  start_date date,
  end_date date,
  color text,
  owner_id uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code)
);
create index idx_projects_org on public.projects(organization_id);
create index idx_projects_workspace on public.projects(workspace_id);
create index idx_projects_status on public.projects(status);

create or replace function public.project_org(_project uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.projects where id = _project;
$$;

create table public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  allocation_percent integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, user_id)
);
create index idx_project_members_user on public.project_members(user_id);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  status text not null default 'pending',
  position integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_milestones_project on public.milestones(project_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  milestone_id uuid references public.milestones(id) on delete set null,
  parent_task_id uuid references public.tasks(id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  priority public.priority_level not null default 'medium',
  assignee_id uuid references auth.users(id) on delete set null,
  reporter_id uuid references auth.users(id) on delete set null,
  due_date date,
  start_date date,
  estimated_hours numeric(8,2) not null default 0,
  logged_hours numeric(8,2) not null default 0,
  tags text[] not null default '{}',
  position integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_tasks_org on public.tasks(organization_id);
create index idx_tasks_project on public.tasks(project_id);
create index idx_tasks_assignee on public.tasks(assignee_id);
create index idx_tasks_status on public.tasks(status);
create index idx_tasks_parent on public.tasks(parent_task_id);

create or replace function public.task_org(_task uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.tasks where id = _task;
$$;

create table public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  parent_comment_id uuid references public.task_comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_task_comments_task on public.task_comments(task_id);

create table public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  uploaded_by uuid references auth.users(id) on delete set null,
  file_name text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_task_attachments_task on public.task_attachments(task_id);

create table public.time_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  description text,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_minutes integer not null default 0,
  is_billable boolean not null default true,
  hourly_rate numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_time_entries_user on public.time_entries(user_id, started_at desc);
create index idx_time_entries_task on public.time_entries(task_id);

do $$
declare t text;
begin
  foreach t in array array['projects','project_members','milestones','tasks','task_comments','task_attachments','time_entries']
  loop
    execute format('create trigger trg_%s_updated_at before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "projects_select" on public.projects for select to authenticated using (public.is_org_member(organization_id));
create policy "projects_insert" on public.projects for insert to authenticated with check (public.is_org_member(organization_id));
create policy "projects_update" on public.projects for update to authenticated
  using (public.is_org_manager(organization_id) or owner_id = auth.uid())
  with check (public.is_org_manager(organization_id) or owner_id = auth.uid());
create policy "projects_delete" on public.projects for delete to authenticated
  using (public.is_org_admin(organization_id) or owner_id = auth.uid());

create policy "project_members_select" on public.project_members for select to authenticated using (public.is_org_member(public.project_org(project_id)));
create policy "project_members_write" on public.project_members for all to authenticated
  using (public.is_org_manager(public.project_org(project_id))) with check (public.is_org_manager(public.project_org(project_id)));

create policy "milestones_select" on public.milestones for select to authenticated using (public.is_org_member(public.project_org(project_id)));
create policy "milestones_write" on public.milestones for all to authenticated
  using (public.is_org_member(public.project_org(project_id))) with check (public.is_org_member(public.project_org(project_id)));

create policy "tasks_select" on public.tasks for select to authenticated using (public.is_org_member(organization_id));
create policy "tasks_insert" on public.tasks for insert to authenticated with check (public.is_org_member(organization_id));
create policy "tasks_update" on public.tasks for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "tasks_delete" on public.tasks for delete to authenticated
  using (public.is_org_manager(organization_id) or reporter_id = auth.uid());

create policy "task_comments_select" on public.task_comments for select to authenticated using (public.is_org_member(public.task_org(task_id)));
create policy "task_comments_insert" on public.task_comments for insert to authenticated
  with check (author_id = auth.uid() and public.is_org_member(public.task_org(task_id)));
create policy "task_comments_update" on public.task_comments for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "task_comments_delete" on public.task_comments for delete to authenticated
  using (author_id = auth.uid() or public.is_org_manager(public.task_org(task_id)));

create policy "task_attachments_select" on public.task_attachments for select to authenticated using (public.is_org_member(public.task_org(task_id)));
create policy "task_attachments_insert" on public.task_attachments for insert to authenticated
  with check (uploaded_by = auth.uid() and public.is_org_member(public.task_org(task_id)));
create policy "task_attachments_delete" on public.task_attachments for delete to authenticated
  using (uploaded_by = auth.uid() or public.is_org_manager(public.task_org(task_id)));

create policy "time_entries_select" on public.time_entries for select to authenticated
  using (user_id = auth.uid() or public.is_org_manager(organization_id));
create policy "time_entries_insert" on public.time_entries for insert to authenticated
  with check (user_id = auth.uid() and public.is_org_member(organization_id));
create policy "time_entries_update" on public.time_entries for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "time_entries_delete" on public.time_entries for delete to authenticated
  using (user_id = auth.uid() or public.is_org_admin(organization_id));

alter publication supabase_realtime add table public.projects;
alter publication supabase_realtime add table public.tasks;
alter publication supabase_realtime add table public.task_comments;
alter publication supabase_realtime add table public.activity_logs;
alter publication supabase_realtime add table public.notifications;
alter table public.tasks replica identity full;
alter table public.projects replica identity full;
alter table public.task_comments replica identity full;
