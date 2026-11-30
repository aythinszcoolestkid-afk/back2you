-- Run this whole file once in Supabase: SQL Editor > New query > Run.

-- 1. Only allow sign-ups from your university email domain.
--    CHANGE 'university.edu.ng' to your school's real email domain.
create or replace function public.enforce_school_email()
returns trigger language plpgsql security definer as $$
begin
  if new.email not ilike '%@university.edu.ng' then
    raise exception 'Please sign up with your university email address.';
  end if;
  return new;
end $$;

drop trigger if exists enforce_school_email on auth.users;
create trigger enforce_school_email before insert on auth.users
  for each row execute function public.enforce_school_email();

-- 2. Tables
create table public.items (
  id uuid primary key default gen_random_uuid(),
  finder_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  location text not null,
  found_on date not null default current_date,
  kept_at text not null,
  question text,
  photo_url text,
  status text not null default 'open' check (status in ('open', 'returned')),
  created_at timestamptz not null default now()
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  claimer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  answer text not null,
  contact text not null,
  created_at timestamptz not null default now()
);

create index on public.items (status, created_at desc);
create index on public.claims (item_id);

-- 3. Row Level Security: who can see and change what
alter table public.items enable row level security;
alter table public.claims enable row level security;

create policy "Signed-in users can browse items" on public.items
  for select to authenticated using (true);
create policy "Finders post their own items" on public.items
  for insert to authenticated with check (finder_id = auth.uid());
create policy "Finders update their own items" on public.items
  for update to authenticated using (finder_id = auth.uid());
create policy "Finders delete their own items" on public.items
  for delete to authenticated using (finder_id = auth.uid());

create policy "Claimers send claims" on public.claims
  for insert to authenticated with check (claimer_id = auth.uid());
-- Contact details stay private: only the claimer and the item's finder can read a claim.
create policy "Claimer and finder read claims" on public.claims
  for select to authenticated using (
    claimer_id = auth.uid()
    or exists (select 1 from public.items i where i.id = item_id and i.finder_id = auth.uid())
  );

-- 4. Photo storage
insert into storage.buckets (id, name, public) values ('item-photos', 'item-photos', true)
  on conflict do nothing;
create policy "Anyone can view item photos" on storage.objects
  for select using (bucket_id = 'item-photos');
create policy "Signed-in users upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'item-photos');
