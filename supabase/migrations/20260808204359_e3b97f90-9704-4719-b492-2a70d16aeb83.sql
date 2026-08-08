
-- ============ PLUGINS / MARKETPLACE ============
create table public.plugins (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  category text,
  icon text,
  publisher text,
  version text not null default '1.0.0',
  price numeric(12,2) not null default 0,
  currency text not null default 'USD',
  rating numeric(3,2) not null default 0,
  installs integer not null default 0,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  manifest jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.plugins to authenticated;
grant all on public.plugins to service_role;
alter table public.plugins enable row level security;
create policy "plugins_select" on public.plugins for select to authenticated using (true);
create trigger trg_plugins_updated_at before update on public.plugins for each row execute function public.update_updated_at_column();

create table public.installed_plugins (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plugin_id uuid not null references public.plugins(id) on delete cascade,
  installed_by uuid references auth.users(id) on delete set null,
  is_enabled boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  installed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, plugin_id)
);
grant select, insert, update, delete on public.installed_plugins to authenticated;
grant all on public.installed_plugins to service_role;
alter table public.installed_plugins enable row level security;
create policy "installed_plugins_select" on public.installed_plugins for select to authenticated using (public.is_org_member(organization_id));
create policy "installed_plugins_write" on public.installed_plugins for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_installed_plugins_updated_at before update on public.installed_plugins for each row execute function public.update_updated_at_column();

-- ============ API KEYS / WEBHOOKS / INTEGRATIONS ============
create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null,
  scopes text[] not null default '{}',
  last_used_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_api_keys_org on public.api_keys(organization_id);
grant select, insert, update, delete on public.api_keys to authenticated;
grant all on public.api_keys to service_role;
alter table public.api_keys enable row level security;
create policy "api_keys_select" on public.api_keys for select to authenticated using (public.is_org_admin(organization_id));
create policy "api_keys_write" on public.api_keys for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_api_keys_updated_at before update on public.api_keys for each row execute function public.update_updated_at_column();

create table public.webhooks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  target_url text not null,
  events text[] not null default '{}',
  secret text,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.webhooks to authenticated;
grant all on public.webhooks to service_role;
alter table public.webhooks enable row level security;
create policy "webhooks_select" on public.webhooks for select to authenticated using (public.is_org_admin(organization_id));
create policy "webhooks_write" on public.webhooks for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_webhooks_updated_at before update on public.webhooks for each row execute function public.update_updated_at_column();

create table public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.webhooks(id) on delete cascade,
  event text not null,
  payload jsonb not null default '{}'::jsonb,
  status_code integer,
  response_body text,
  succeeded boolean not null default false,
  attempted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index idx_webhook_deliveries_webhook on public.webhook_deliveries(webhook_id);
grant select on public.webhook_deliveries to authenticated;
grant all on public.webhook_deliveries to service_role;
alter table public.webhook_deliveries enable row level security;
create policy "webhook_deliveries_select" on public.webhook_deliveries for select to authenticated using (exists (select 1 from public.webhooks w where w.id = webhook_id and public.is_org_admin(w.organization_id)));

create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  provider text not null,
  display_name text,
  status text not null default 'disconnected',
  config jsonb not null default '{}'::jsonb,
  connected_by uuid references auth.users(id) on delete set null,
  connected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider)
);
grant select, insert, update, delete on public.integrations to authenticated;
grant all on public.integrations to service_role;
alter table public.integrations enable row level security;
create policy "integrations_select" on public.integrations for select to authenticated using (public.is_org_member(organization_id));
create policy "integrations_write" on public.integrations for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_integrations_updated_at before update on public.integrations for each row execute function public.update_updated_at_column();

-- ============ AI ============
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Conversation',
  model text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_ai_conversations_user on public.ai_conversations(user_id, updated_at desc);
grant select, insert, update, delete on public.ai_conversations to authenticated;
grant all on public.ai_conversations to service_role;
alter table public.ai_conversations enable row level security;
create policy "ai_conversations_own" on public.ai_conversations for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create trigger trg_ai_conversations_updated_at before update on public.ai_conversations for each row execute function public.update_updated_at_column();

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null,
  content text not null,
  tokens integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_ai_messages_conversation on public.ai_messages(conversation_id, created_at);
grant select, insert, update, delete on public.ai_messages to authenticated;
grant all on public.ai_messages to service_role;
alter table public.ai_messages enable row level security;
create policy "ai_messages_own" on public.ai_messages for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create trigger trg_ai_messages_updated_at before update on public.ai_messages for each row execute function public.update_updated_at_column();

create table public.ai_memory (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  memory_key text not null,
  content text not null,
  importance integer not null default 1,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, memory_key)
);
grant select, insert, update, delete on public.ai_memory to authenticated;
grant all on public.ai_memory to service_role;
alter table public.ai_memory enable row level security;
create policy "ai_memory_own" on public.ai_memory for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create trigger trg_ai_memory_updated_at before update on public.ai_memory for each row execute function public.update_updated_at_column();

create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  conversation_id uuid references public.ai_conversations(id) on delete set null,
  model text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  cost numeric(12,6) not null default 0,
  created_at timestamptz not null default now()
);
create index idx_ai_usage_logs_user on public.ai_usage_logs(user_id, created_at desc);
grant select, insert on public.ai_usage_logs to authenticated;
grant all on public.ai_usage_logs to service_role;
alter table public.ai_usage_logs enable row level security;
create policy "ai_usage_logs_select" on public.ai_usage_logs for select to authenticated using (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy "ai_usage_logs_insert" on public.ai_usage_logs for insert to authenticated with check (user_id = auth.uid());

-- ============ SETTINGS / BILLING / FLAGS ============
create table public.settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  scope text not null default 'organization',
  key text not null,
  value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index idx_settings_org_key on public.settings(organization_id, key) where user_id is null;
create unique index idx_settings_user_key on public.settings(user_id, key) where user_id is not null;
grant select, insert, update, delete on public.settings to authenticated;
grant all on public.settings to service_role;
alter table public.settings enable row level security;
create policy "settings_select" on public.settings for select to authenticated using (user_id = auth.uid() or public.is_org_member(organization_id));
create policy "settings_insert" on public.settings for insert to authenticated with check (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy "settings_update" on public.settings for update to authenticated using (user_id = auth.uid() or public.is_org_admin(organization_id)) with check (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy "settings_delete" on public.settings for delete to authenticated using (user_id = auth.uid() or public.is_org_admin(organization_id));
create trigger trg_settings_updated_at before update on public.settings for each row execute function public.update_updated_at_column();

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan plan_tier not null default 'free',
  status text not null default 'active',
  seats integer not null default 1,
  amount numeric(12,2) not null default 0,
  currency text not null default 'USD',
  interval text not null default 'month',
  provider text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id)
);
grant select, insert, update, delete on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "subscriptions_select" on public.subscriptions for select to authenticated using (public.is_org_member(organization_id));
create policy "subscriptions_write" on public.subscriptions for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_subscriptions_updated_at before update on public.subscriptions for each row execute function public.update_updated_at_column();

create table public.billing_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  description text,
  amount numeric(12,2) not null default 0,
  currency text not null default 'USD',
  status text not null default 'pending',
  invoice_url text,
  billed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_billing_records_org on public.billing_records(organization_id);
grant select, insert, update, delete on public.billing_records to authenticated;
grant all on public.billing_records to service_role;
alter table public.billing_records enable row level security;
create policy "billing_records_select" on public.billing_records for select to authenticated using (public.is_org_admin(organization_id));
create policy "billing_records_write" on public.billing_records for all to authenticated using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));
create trigger trg_billing_records_updated_at before update on public.billing_records for each row execute function public.update_updated_at_column();

create table public.feature_flags (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  key text not null,
  description text,
  is_enabled boolean not null default false,
  rollout_percentage integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index idx_feature_flags_org_key on public.feature_flags(coalesce(organization_id, '00000000-0000-0000-0000-000000000000'::uuid), key);
grant select, insert, update, delete on public.feature_flags to authenticated;
grant all on public.feature_flags to service_role;
alter table public.feature_flags enable row level security;
create policy "feature_flags_select" on public.feature_flags for select to authenticated using (organization_id is null or public.is_org_member(organization_id));
create policy "feature_flags_write" on public.feature_flags for all to authenticated using (organization_id is not null and public.is_org_admin(organization_id)) with check (organization_id is not null and public.is_org_admin(organization_id));
create trigger trg_feature_flags_updated_at before update on public.feature_flags for each row execute function public.update_updated_at_column();

-- ============ REALTIME ============
alter table public.tasks replica identity full;
alter table public.projects replica identity full;
alter table public.messages replica identity full;
alter table public.notifications replica identity full;
alter table public.task_comments replica identity full;
alter table public.activity_logs replica identity full;

do $$
declare t text;
begin
  foreach t in array array['tasks','projects','messages','notifications','task_comments','activity_logs'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ============ LOCK DOWN SECURITY DEFINER HELPERS FROM ANON ============
revoke execute on function public.is_org_member(uuid) from anon, public;
revoke execute on function public.is_org_admin(uuid) from anon, public;
revoke execute on function public.is_org_manager(uuid) from anon, public;
revoke execute on function public.is_workspace_member(uuid) from anon, public;
revoke execute on function public.org_role_of(uuid) from anon, public;
revoke execute on function public.has_permission(uuid, text) from anon, public;
revoke execute on function public.shares_org_with(uuid) from anon, public;
revoke execute on function public.project_org(uuid) from anon, public;
revoke execute on function public.task_org(uuid) from anon, public;
revoke execute on function public.team_org(uuid) from anon, public;
revoke execute on function public.workspace_org(uuid) from anon, public;
revoke execute on function public.invoice_org(uuid) from anon, public;
revoke execute on function public.channel_org(uuid) from anon, public;
revoke execute on function public.is_channel_member(uuid) from anon, public;

grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.is_org_admin(uuid) to authenticated;
grant execute on function public.is_org_manager(uuid) to authenticated;
grant execute on function public.is_workspace_member(uuid) to authenticated;
grant execute on function public.org_role_of(uuid) to authenticated;
grant execute on function public.has_permission(uuid, text) to authenticated;
grant execute on function public.shares_org_with(uuid) to authenticated;
grant execute on function public.project_org(uuid) to authenticated;
grant execute on function public.task_org(uuid) to authenticated;
grant execute on function public.team_org(uuid) to authenticated;
grant execute on function public.workspace_org(uuid) to authenticated;
grant execute on function public.invoice_org(uuid) to authenticated;
grant execute on function public.channel_org(uuid) to authenticated;
grant execute on function public.is_channel_member(uuid) to authenticated;
