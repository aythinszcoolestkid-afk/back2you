-- Back2You v2. Run this whole file once in Supabase: SQL Editor > New query > Run.
-- WARNING: it deletes the old items and claims tables (your test data). Accounts are kept.
-- Do NOT re-run the old schema.sql. Photo storage from v1 is reused as it is.

drop table if exists public.messages cascade;
drop table if exists public.item_secrets cascade;
drop table if exists public.claims cascade;
drop table if exists public.items cascade;
drop table if exists public.profiles cascade;

-- 1. Profiles: username + random avatar, chosen after sign-up
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar_emoji text not null,
  avatar_color text not null,
  created_at timestamptz not null default now()
);

-- 2. Items (everything here is visible to signed-in students)
create table public.items (
  id uuid primary key default gen_random_uuid(),
  finder_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,
  description text,
  brand text,
  color text,
  location text not null,
  found_on date not null default current_date,
  kept_at text not null,
  question text not null,          -- public question, e.g. "What sticker is on the back?"
  photo_url text,
  status text not null default 'open' check (status in ('open', 'returned')),
  created_at timestamptz not null default now()
);

-- 3. The secret answer: only the finder can ever read this
create table public.item_secrets (
  item_id uuid primary key references public.items(id) on delete cascade,
  answer text not null
);

-- 4. Claims: an owner answers the question; the finder approves or rejects
create table public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  claimer_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  answer text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (item_id, claimer_id)
);

-- 5. Chat messages (only possible after the finder approves a claim)
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index on public.items (status, created_at desc);
create index on public.claims (item_id);
create index on public.messages (claim_id, created_at);

-- Helper: is the signed-in user the claimer or the finder of this APPROVED claim?
create or replace function public.is_chat_member(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.claims c join public.items i on i.id = c.item_id
    where c.id = cid and c.status = 'approved'
      and (c.claimer_id = auth.uid() or i.finder_id = auth.uid())
  );
$$;

-- 6. Row Level Security
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.item_secrets enable row level security;
alter table public.claims enable row level security;
alter table public.messages enable row level security;

create policy "Read profiles" on public.profiles for select to authenticated using (true);
create policy "Create own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Update own profile" on public.profiles for update to authenticated using (id = auth.uid());

create policy "Browse items" on public.items for select to authenticated using (true);
create policy "Post own items" on public.items for insert to authenticated with check (finder_id = auth.uid());
create policy "Update own items" on public.items for update to authenticated using (finder_id = auth.uid());
create policy "Delete own items" on public.items for delete to authenticated using (finder_id = auth.uid());

create policy "Finder manages secret" on public.item_secrets for all to authenticated
  using (exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid()))
  with check (exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid()));

create policy "Send a claim" on public.claims for insert to authenticated with check (
  claimer_id = auth.uid() and status = 'pending'
  and not exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid())
);
create policy "Claimer and finder read claims" on public.claims for select to authenticated using (
  claimer_id = auth.uid()
  or exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid())
);
create policy "Only the finder approves or rejects" on public.claims for update to authenticated
  using (exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid()))
  with check (exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid()));

create policy "Chat members read messages" on public.messages for select to authenticated
  using (public.is_chat_member(claim_id));
create policy "Chat members send messages" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_chat_member(claim_id));
create policy "Recipient marks messages read" on public.messages for update to authenticated
  using (public.is_chat_member(claim_id) and sender_id <> auth.uid());

-- 7. Live notifications
alter publication supabase_realtime add table public.messages;
