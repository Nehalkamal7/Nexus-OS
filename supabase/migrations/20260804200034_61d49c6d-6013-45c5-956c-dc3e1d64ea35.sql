
create type public.deal_stage as enum ('lead','contacted','qualified','proposal','negotiation','closed_won','closed_lost');
create type public.invoice_status as enum ('draft','sent','pending','paid','partial','overdue','void');
create type public.payment_method as enum ('card','bank_transfer','cash','paypal','stripe','other');
create type public.expense_status as enum ('draft','submitted','approved','rejected','reimbursed');
create type public.stock_status as enum ('in_stock','low_stock','out_of_stock','discontinued');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  industry text,
  size text,
  website text,
  phone text,
  email text,
  address_line1 text, address_line2 text, city text, state text, postal_code text, country text,
  logo_url text,
  annual_revenue numeric(16,2),
  owner_id uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_companies_org on public.companies(organization_id);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  first_name text not null,
  last_name text,
  email text,
  phone text,
  job_title text,
  avatar_url text,
  linkedin_url text,
  owner_id uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_contacts_org on public.contacts(organization_id);
create index idx_contacts_company on public.contacts(company_id);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  primary_contact_id uuid references public.contacts(id) on delete set null,
  account_number text,
  status text not null default 'active',
  lifetime_value numeric(16,2) not null default 0,
  since date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_customers_org on public.customers(organization_id);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  title text not null,
  description text,
  value numeric(16,2) not null default 0,
  currency text not null default 'USD',
  stage public.deal_stage not null default 'lead',
  probability integer not null default 0 check (probability between 0 and 100),
  expected_close_date date,
  closed_at timestamptz,
  source text,
  lost_reason text,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_deals_org_stage on public.deals(organization_id, stage);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  company_id uuid references public.companies(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  invoice_number text not null,
  client_name text not null,
  client_email text,
  issue_date date not null default current_date,
  due_date date,
  subtotal numeric(16,2) not null default 0,
  tax_amount numeric(16,2) not null default 0,
  discount_amount numeric(16,2) not null default 0,
  total_amount numeric(16,2) not null default 0,
  amount_paid numeric(16,2) not null default 0,
  currency text not null default 'USD',
  status public.invoice_status not null default 'draft',
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, invoice_number)
);
create index idx_invoices_org_status on public.invoices(organization_id, status);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(12,2) not null default 1,
  unit_price numeric(14,2) not null default 0,
  tax_rate numeric(5,2) not null default 0,
  total numeric(16,2) not null default 0,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_invoice_items_invoice on public.invoice_items(invoice_id);

create or replace function public.invoice_org(_invoice uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.invoices where id = _invoice;
$$;

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid references public.invoices(id) on delete cascade,
  amount numeric(16,2) not null,
  currency text not null default 'USD',
  method public.payment_method not null default 'bank_transfer',
  reference text,
  paid_at timestamptz not null default now(),
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payments_org on public.payments(organization_id);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  category text not null default 'general',
  vendor text,
  description text,
  amount numeric(14,2) not null default 0,
  currency text not null default 'USD',
  expense_date date not null default current_date,
  receipt_path text,
  status public.expense_status not null default 'draft',
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_expenses_org on public.expenses(organization_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  parent_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  sku text not null,
  name text not null,
  description text,
  unit_price numeric(14,2) not null default 0,
  cost_price numeric(14,2) not null default 0,
  tax_rate numeric(5,2) not null default 0,
  currency text not null default 'USD',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, sku)
);
create index idx_products_org on public.products(organization_id);

create table public.warehouses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  code text,
  address text,
  city text, country text,
  manager_id uuid references auth.users(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  stock_quantity integer not null default 0,
  reserved_quantity integer not null default 0,
  reorder_point integer not null default 0,
  status public.stock_status not null default 'in_stock',
  last_restocked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, warehouse_id)
);
create index idx_inventory_org on public.inventory(organization_id);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  inventory_id uuid not null references public.inventory(id) on delete cascade,
  movement_type text not null,
  quantity integer not null,
  reason text,
  performed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_stock_movements_inv on public.stock_movements(inventory_id, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['companies','contacts','customers','deals','invoices','invoice_items','payments',
    'expenses','categories','products','warehouses','inventory']
  loop
    execute format('create trigger trg_%s_updated_at before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
  end loop;
  foreach t in array array['companies','contacts','customers','deals','invoices','invoice_items','payments',
    'expenses','categories','products','warehouses','inventory','stock_movements']
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

do $$
declare t text;
begin
  foreach t in array array['companies','contacts','customers','deals','categories','products','warehouses','inventory','stock_movements','payments','expenses']
  loop
    execute format('create policy "%s_select" on public.%I for select to authenticated using (public.is_org_member(organization_id))', t, t);
    execute format('create policy "%s_insert" on public.%I for insert to authenticated with check (public.is_org_member(organization_id))', t, t);
  end loop;
  foreach t in array array['companies','contacts','customers','deals','categories','products','warehouses','inventory','payments','expenses']
  loop
    execute format('create policy "%s_update" on public.%I for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id))', t, t);
  end loop;
  foreach t in array array['companies','contacts','customers','deals','categories','products','warehouses','inventory']
  loop
    execute format('create policy "%s_delete" on public.%I for delete to authenticated using (public.is_org_manager(organization_id))', t, t);
  end loop;
  foreach t in array array['payments','expenses']
  loop
    execute format('create policy "%s_delete" on public.%I for delete to authenticated using (public.is_org_admin(organization_id))', t, t);
  end loop;
end $$;

create policy "invoices_select" on public.invoices for select to authenticated using (public.is_org_member(organization_id));
create policy "invoices_insert" on public.invoices for insert to authenticated with check (public.is_org_member(organization_id));
create policy "invoices_update" on public.invoices for update to authenticated using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "invoices_delete" on public.invoices for delete to authenticated using (public.is_org_admin(organization_id));

create policy "invoice_items_select" on public.invoice_items for select to authenticated using (public.is_org_member(public.invoice_org(invoice_id)));
create policy "invoice_items_write" on public.invoice_items for all to authenticated
  using (public.is_org_member(public.invoice_org(invoice_id))) with check (public.is_org_member(public.invoice_org(invoice_id)));
