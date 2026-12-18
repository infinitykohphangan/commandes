-- Infinity Orders : comptes serveurs + commandes (tables nouvelles, ne touche pas la carte fidélité)
create table if not exists public.staff (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  active boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.food_orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  table_no text not null,
  server_id uuid not null default auth.uid() references public.staff(id),
  server_name text not null,
  note text default '',
  status text not null default 'new',
  items jsonb not null,
  total numeric not null default 0,
  done_at timestamptz
);
create index if not exists food_orders_created_idx on public.food_orders (created_at desc);

create or replace function public.is_active_staff() returns boolean
language sql security definer set search_path = public stable
as $$ select exists(select 1 from public.staff where id = auth.uid() and active) $$;
create or replace function public.is_admin_staff() returns boolean
language sql security definer set search_path = public stable
as $$ select exists(select 1 from public.staff where id = auth.uid() and active and is_admin) $$;

alter table public.staff enable row level security;
alter table public.food_orders enable row level security;

drop policy if exists staff_select on public.staff;
create policy staff_select on public.staff for select to authenticated
  using (id = auth.uid() or public.is_admin_staff());
drop policy if exists staff_insert on public.staff;
create policy staff_insert on public.staff for insert to authenticated
  with check (id = auth.uid() and active = false and is_admin = false);
drop policy if exists staff_update on public.staff;
create policy staff_update on public.staff for update to authenticated
  using (public.is_admin_staff()) with check (public.is_admin_staff());

drop policy if exists orders_select on public.food_orders;
create policy orders_select on public.food_orders for select to authenticated
  using (public.is_active_staff());
drop policy if exists orders_insert on public.food_orders;
create policy orders_insert on public.food_orders for insert to authenticated
  with check (public.is_active_staff() and server_id = auth.uid());
drop policy if exists orders_update on public.food_orders;
create policy orders_update on public.food_orders for update to authenticated
  using (public.is_active_staff()) with check (public.is_active_staff());

alter publication supabase_realtime add table public.food_orders;
