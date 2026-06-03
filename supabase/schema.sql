-- Esquema de What2Stream para Supabase.
-- Ejecútalo en: Supabase → SQL Editor → New query → pega esto → Run.
-- Es idempotente: puedes correrlo varias veces sin problema.

-- 1) Perfil del usuario (1:1 con auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  country text not null default 'AR',
  created_at timestamptz not null default now()
);

-- 2) Servicios de streaming que el usuario tiene contratados
create table if not exists public.user_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider_id integer not null,
  provider_name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, provider_id)
);

-- 3) Seguridad a nivel de fila (cada usuario solo ve/edita lo suyo)
alter table public.profiles enable row level security;
alter table public.user_subscriptions enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "subs_select_own" on public.user_subscriptions;
drop policy if exists "subs_insert_own" on public.user_subscriptions;
drop policy if exists "subs_delete_own" on public.user_subscriptions;
create policy "subs_select_own" on public.user_subscriptions
  for select using (auth.uid() = user_id);
create policy "subs_insert_own" on public.user_subscriptions
  for insert with check (auth.uid() = user_id);
create policy "subs_delete_own" on public.user_subscriptions
  for delete using (auth.uid() = user_id);

-- 4) Crear el perfil automáticamente al registrarse un usuario
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
