
-- ============ HR ============
create type public.employment_type as enum ('full_time','part_time','contract','intern','temporary');
create type public.attendance_status as enum ('present','absent','late','half_day','remote','holiday');
create type public.leave_status as enum ('pending','approved','rejected','cancelled');

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  manager_id uuid references public.employees(id) on delete set null,
  employee_number text,
  first_name text not null,
  last_name text,
  email text,
  phone text,
  job_title text,
  employment_type employment_type not null default 'full_time',
  salary numeric(14,2) not null default 0,
  currency text not null default 'USD',
  hire_date date,
  termination_date date,
  is_active boolean not null default true,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, employee_number)
);
create index idx_employees_org on public.employees(organization_id);
create index idx_employees_user on public.employees(user_id);
create index idx_employees_dept on public.employees(department_id);
grant select, insert, update, delete on public.employees to authenticated;
grant all on public.employees to service_role;
alter table public.employees enable row level security;
create policy "employees_select" on public.employees for select to authenticated using (public.is_org_member(organization_id));
create policy "employees_insert" on public.employees for insert to authenticated with check (public.is_org_manager(organization_id));
create policy "employees_update" on public.employees for update to authenticated using (public.is_org_manager(organization_id)) with check (public.is_org_manager(organization_id));
create policy "employees_delete" on public.employees for delete to authenticated using (public.is_org_admin(organization_id));
create trigger trg_employees_updated_at before update on public.employees for each row execute function public.update_updated_at_column();

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  work_date date not null,
  clock_in timestamptz,
  clock_out timestamptz,
  hours_worked numeric(6,2) not null default 0,
  status attendance_status not null default 'present',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, work_date)
);
create index idx_attendance_org on public.attendance(organization_id);
create index idx_attendance_date on public.attendance(work_date);
grant select, insert, update, delete on public.attendance to authenticated;
grant all on public.attendance to service_role;
alter table public.attendance enable row level security;
create policy "attendance_select" on public.attendance for select to authenticated using (public.is_org_member(organization_id));
create policy "attendance_insert" on public.attendance for insert to authenticated with check (public.is_org_member(organization_id) and (user_id = auth.uid() or public.is_org_manager(organization_id)));
create policy "attendance_update" on public.attendance for update to authenticated using (user_id = auth.uid() or public.is_org_manager(organization_id)) with check (user_id = auth.uid() or public.is_org_manager(organization_id));
create policy "attendance_delete" on public.attendance for delete to authenticated using (public.is_org_manager(organization_id));
create trigger trg_attendance_updated_at before update on public.attendance for each row execute function public.update_updated_at_column();

create table public.leave_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  description text,
  days_per_year integer not null default 0,
  is_paid boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);
grant select, insert, update, delete on public.leave_types to authenticated;
grant all on public.leave_types to service_role;
alter table public.leave_types enable row level security;
create policy "leave_types_select" on public.leave_types for select to authenticated using (public.is_org_member(organization_id));
create policy "leave_types_write" on public.leave_types for all to authenticated using (public.is_org_manager(organization_id)) with check (public.is_org_manager(organization_id));
create trigger trg_leave_types_updated_at before update on public.leave_types for each row execute function public.update_updated_at_column();

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid references public.employees(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  leave_type_id uuid references public.leave_types(id) on delete set null,
  start_date date not null,
  end_date date not null,
  days numeric(5,2) not null default 1,
  reason text,
  status leave_status not null default 'pending',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_leave_requests_org on public.leave_requests(organization_id);
create index idx_leave_requests_status on public.leave_requests(status);
grant select, insert, update, delete on public.leave_requests to authenticated;
grant all on public.leave_requests to service_role;
alter table public.leave_requests enable row level security;
create policy "leave_requests_select" on public.leave_requests for select to authenticated using (public.is_org_member(organization_id));
create policy "leave_requests_insert" on public.leave_requests for insert to authenticated with check (public.is_org_member(organization_id) and (user_id = auth.uid() or public.is_org_manager(organization_id)));
create policy "leave_requests_update" on public.leave_requests for update to authenticated using ((user_id = auth.uid() and status = 'pending') or public.is_org_manager(organization_id)) with check (public.is_org_member(organization_id));
create policy "leave_requests_delete" on public.leave_requests for delete to authenticated using (user_id = auth.uid() or public.is_org_manager(organization_id));
create trigger trg_leave_requests_updated_at before update on public.leave_requests for each row execute function public.update_updated_at_column();

-- ============ DOCUMENTS ============
create table public.folders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  parent_id uuid references public.folders(id) on delete cascade,
  name text not null,
  description text,
  color text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_folders_org on public.folders(organization_id);
create index idx_folders_parent on public.folders(parent_id);
grant select, insert, update, delete on public.folders to authenticated;
grant all on public.folders to service_role;
alter table public.folders enable row level security;
create policy "folders_select" on public.folders for select to authenticated using (public.is_org_member(organization_id));
create policy "folders_insert" on public.folders for insert to authenticated with check (public.is_org_member(organization_id) and created_by = auth.uid());
create policy "folders_update" on public.folders for update to authenticated using (created_by = auth.uid() or public.is_org_admin(organization_id)) with check (public.is_org_member(organization_id));
create policy "folders_delete" on public.folders for delete to authenticated using (created_by = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_folders_updated_at before update on public.folders for each row execute function public.update_updated_at_column();

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  name text not null,
  description text,
  storage_path text,
  mime_type text,
  size_bytes bigint not null default 0,
  version integer not null default 1,
  is_archived boolean not null default false,
  tags text[] not null default '{}',
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_documents_org on public.documents(organization_id);
create index idx_documents_folder on public.documents(folder_id);
grant select, insert, update, delete on public.documents to authenticated;
grant all on public.documents to service_role;
alter table public.documents enable row level security;
create policy "documents_select" on public.documents for select to authenticated using (public.is_org_member(organization_id));
create policy "documents_insert" on public.documents for insert to authenticated with check (public.is_org_member(organization_id) and owner_id = auth.uid());
create policy "documents_update" on public.documents for update to authenticated using (owner_id = auth.uid() or public.is_org_manager(organization_id)) with check (public.is_org_member(organization_id));
create policy "documents_delete" on public.documents for delete to authenticated using (owner_id = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_documents_updated_at before update on public.documents for each row execute function public.update_updated_at_column();

create table public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version integer not null,
  storage_path text not null,
  size_bytes bigint not null default 0,
  change_note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (document_id, version)
);
grant select, insert on public.document_versions to authenticated;
grant all on public.document_versions to service_role;
alter table public.document_versions enable row level security;
create policy "document_versions_select" on public.document_versions for select to authenticated using (exists (select 1 from public.documents d where d.id = document_id and public.is_org_member(d.organization_id)));
create policy "document_versions_insert" on public.document_versions for insert to authenticated with check (exists (select 1 from public.documents d where d.id = document_id and public.is_org_member(d.organization_id)) and created_by = auth.uid());

-- ============ CALENDAR & MEETINGS ============
create type public.event_type as enum ('event','meeting','reminder','deadline','holiday');
create type public.rsvp_status as enum ('invited','accepted','declined','tentative');

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  description text,
  event_type event_type not null default 'event',
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  color text,
  organizer_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_calendar_events_org on public.calendar_events(organization_id);
create index idx_calendar_events_start on public.calendar_events(starts_at);
grant select, insert, update, delete on public.calendar_events to authenticated;
grant all on public.calendar_events to service_role;
alter table public.calendar_events enable row level security;
create policy "calendar_events_select" on public.calendar_events for select to authenticated using (public.is_org_member(organization_id));
create policy "calendar_events_insert" on public.calendar_events for insert to authenticated with check (public.is_org_member(organization_id) and organizer_id = auth.uid());
create policy "calendar_events_update" on public.calendar_events for update to authenticated using (organizer_id = auth.uid() or public.is_org_admin(organization_id)) with check (public.is_org_member(organization_id));
create policy "calendar_events_delete" on public.calendar_events for delete to authenticated using (organizer_id = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_calendar_events_updated_at before update on public.calendar_events for each row execute function public.update_updated_at_column();

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.calendar_events(id) on delete cascade,
  title text not null,
  agenda text,
  notes text,
  video_url text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  status text not null default 'scheduled',
  host_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_meetings_org on public.meetings(organization_id);
grant select, insert, update, delete on public.meetings to authenticated;
grant all on public.meetings to service_role;
alter table public.meetings enable row level security;
create policy "meetings_select" on public.meetings for select to authenticated using (public.is_org_member(organization_id));
create policy "meetings_insert" on public.meetings for insert to authenticated with check (public.is_org_member(organization_id) and host_id = auth.uid());
create policy "meetings_update" on public.meetings for update to authenticated using (host_id = auth.uid() or public.is_org_admin(organization_id)) with check (public.is_org_member(organization_id));
create policy "meetings_delete" on public.meetings for delete to authenticated using (host_id = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_meetings_updated_at before update on public.meetings for each row execute function public.update_updated_at_column();

create table public.event_attendees (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.calendar_events(id) on delete cascade,
  meeting_id uuid references public.meetings(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status rsvp_status not null default 'invited',
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_event_attendees_event on public.event_attendees(event_id);
create index idx_event_attendees_user on public.event_attendees(user_id);
grant select, insert, update, delete on public.event_attendees to authenticated;
grant all on public.event_attendees to service_role;
alter table public.event_attendees enable row level security;
create policy "event_attendees_select" on public.event_attendees for select to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.calendar_events e where e.id = event_id and public.is_org_member(e.organization_id))
  or exists (select 1 from public.meetings m where m.id = meeting_id and public.is_org_member(m.organization_id))
);
create policy "event_attendees_insert" on public.event_attendees for insert to authenticated with check (
  exists (select 1 from public.calendar_events e where e.id = event_id and public.is_org_member(e.organization_id))
  or exists (select 1 from public.meetings m where m.id = meeting_id and public.is_org_member(m.organization_id))
);
create policy "event_attendees_update" on public.event_attendees for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "event_attendees_delete" on public.event_attendees for delete to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.calendar_events e where e.id = event_id and public.is_org_admin(e.organization_id))
);
create trigger trg_event_attendees_updated_at before update on public.event_attendees for each row execute function public.update_updated_at_column();

-- ============ CHAT ============
create type public.channel_type as enum ('public','private','direct');

create table public.channels (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  name text not null,
  topic text,
  type channel_type not null default 'public',
  is_archived boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_channels_org on public.channels(organization_id);
grant select, insert, update, delete on public.channels to authenticated;
grant all on public.channels to service_role;
alter table public.channels enable row level security;
create trigger trg_channels_updated_at before update on public.channels for each row execute function public.update_updated_at_column();

create table public.channel_members (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  last_read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (channel_id, user_id)
);
create index idx_channel_members_user on public.channel_members(user_id);
grant select, insert, update, delete on public.channel_members to authenticated;
grant all on public.channel_members to service_role;
alter table public.channel_members enable row level security;
create trigger trg_channel_members_updated_at before update on public.channel_members for each row execute function public.update_updated_at_column();

create or replace function public.channel_org(_channel uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.channels where id = _channel;
$$;

create or replace function public.is_channel_member(_channel uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.channel_members cm where cm.channel_id = _channel and cm.user_id = auth.uid());
$$;

create policy "channels_select" on public.channels for select to authenticated using (
  public.is_org_member(organization_id) and (type <> 'private' or public.is_channel_member(id) or public.is_org_admin(organization_id))
);
create policy "channels_insert" on public.channels for insert to authenticated with check (public.is_org_member(organization_id) and created_by = auth.uid());
create policy "channels_update" on public.channels for update to authenticated using (created_by = auth.uid() or public.is_org_admin(organization_id)) with check (public.is_org_member(organization_id));
create policy "channels_delete" on public.channels for delete to authenticated using (created_by = auth.uid() or public.is_org_admin(organization_id));

create policy "channel_members_select" on public.channel_members for select to authenticated using (user_id = auth.uid() or public.is_channel_member(channel_id) or public.is_org_admin(public.channel_org(channel_id)));
create policy "channel_members_insert" on public.channel_members for insert to authenticated with check (public.is_org_member(public.channel_org(channel_id)));
create policy "channel_members_update" on public.channel_members for update to authenticated using (user_id = auth.uid() or public.is_org_admin(public.channel_org(channel_id))) with check (public.is_org_member(public.channel_org(channel_id)));
create policy "channel_members_delete" on public.channel_members for delete to authenticated using (user_id = auth.uid() or public.is_org_admin(public.channel_org(channel_id)));

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  parent_message_id uuid references public.messages(id) on delete cascade,
  body text not null,
  attachments jsonb not null default '[]'::jsonb,
  is_edited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_messages_channel on public.messages(channel_id, created_at desc);
grant select, insert, update, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "messages_select" on public.messages for select to authenticated using (public.is_channel_member(channel_id) or (public.is_org_member(organization_id) and exists (select 1 from public.channels c where c.id = channel_id and c.type = 'public')));
create policy "messages_insert" on public.messages for insert to authenticated with check (sender_id = auth.uid() and public.is_org_member(organization_id));
create policy "messages_update" on public.messages for update to authenticated using (sender_id = auth.uid()) with check (sender_id = auth.uid());
create policy "messages_delete" on public.messages for delete to authenticated using (sender_id = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_messages_updated_at before update on public.messages for each row execute function public.update_updated_at_column();
