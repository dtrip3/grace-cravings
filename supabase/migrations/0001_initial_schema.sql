-- Grace & Cravings — Initial PostgreSQL / Supabase Schema (Phase 3)
-- Covers all 11 core tables + Row Level Security (RLS) policies.

create extension if not exists "pgcrypto";

-- 1. Administrator profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- 2. Products (Cookies)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text,
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  category text not null default 'Classic' check (category in ('Classic', 'Seasonal', 'Specialty')),
  status text not null default 'active' check (status in ('active', 'sold_out', 'archived')),
  label text,
  featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Product images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  is_primary boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Product variants (Individual & Bundle pricing, e.g., Box of 4)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  quantity integer not null check (quantity > 0),
  price numeric(10, 2) not null check (price >= 0),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Recurring preorder schedules
create table if not exists public.preorder_schedules (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Weekly Sunday Preorder',
  timezone text not null default 'America/New_York',
  open_day_of_week integer not null default 4 check (open_day_of_week between 0 and 6),
  open_time time not null default '09:00:00',
  close_day_of_week integer not null default 6 check (close_day_of_week between 0 and 6),
  close_time time not null default '20:00:00',
  pickup_day_of_week integer not null default 0 check (pickup_day_of_week between 0 and 6),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Schedule overrides (manual open/close/skip)
create table if not exists public.schedule_overrides (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid references public.preorder_schedules(id) on delete cascade,
  override_type text not null check (override_type in ('open_early', 'extend', 'close_early', 'skip_week', 'special_window')),
  starts_at timestamptz,
  ends_at timestamptz,
  reason text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Sunday pickup slots
create table if not exists public.pickup_slots (
  id uuid primary key default gen_random_uuid(),
  pickup_date date not null,
  slot_time text not null,
  max_orders integer not null default 5 check (max_orders > 0),
  current_orders integer not null default 0 check (current_orders >= 0),
  is_disabled boolean not null default false,
  created_at timestamptz not null default now(),
  unique (pickup_date, slot_time)
);

-- 8. Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text not null,
  created_at timestamptz not null default now()
);

-- 9. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  pickup_slot_id uuid references public.pickup_slots(id) on delete set null,
  pickup_date date not null,
  pickup_time text not null,
  status text not null default 'Pending Payment' check (
    status in (
      'Pending Payment',
      'Paid',
      'Preparing',
      'Ready for Pickup',
      'Picked Up',
      'Cancelled',
      'Refunded'
    )
  ),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  tax numeric(10, 2) not null default 0 check (tax >= 0),
  total numeric(10, 2) not null check (total >= 0),
  special_instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Order items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null check (line_total >= 0)
);

-- 11. Payments (Stripe Checkout / Webhook records)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  amount numeric(10, 2) not null check (amount >= 0),
  currency text not null default 'usd',
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

-- Helper function: check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.preorder_schedules enable row level security;
alter table public.schedule_overrides enable row level security;
alter table public.pickup_slots enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

-- Public read access for active storefront catalog & pickup availability
create policy "Public read active products" on public.products
  for select using (status <> 'archived' or public.is_admin());

create policy "Public read product images" on public.product_images
  for select using (true);

create policy "Public read product variants" on public.product_variants
  for select using (true);

create policy "Public read active schedules" on public.preorder_schedules
  for select using (is_active = true or public.is_admin());

create policy "Public read active overrides" on public.schedule_overrides
  for select using (is_active = true or public.is_admin());

create policy "Public read pickup slots" on public.pickup_slots
  for select using (true);

-- Admin-only full management policies
create policy "Admin manage profiles" on public.profiles
  for all using (public.is_admin());

create policy "Admin manage products" on public.products
  for all using (public.is_admin());

create policy "Admin manage product images" on public.product_images
  for all using (public.is_admin());

create policy "Admin manage product variants" on public.product_variants
  for all using (public.is_admin());

create policy "Admin manage schedules" on public.preorder_schedules
  for all using (public.is_admin());

create policy "Admin manage overrides" on public.schedule_overrides
  for all using (public.is_admin());

create policy "Admin manage pickup slots" on public.pickup_slots
  for all using (public.is_admin());

create policy "Admin manage customers" on public.customers
  for all using (public.is_admin());

create policy "Admin manage orders" on public.orders
  for all using (public.is_admin());

create policy "Admin manage order items" on public.order_items
  for all using (public.is_admin());

create policy "Admin manage payments" on public.payments
  for all using (public.is_admin());
