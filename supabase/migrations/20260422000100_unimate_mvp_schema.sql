-- UniMate MVP Supabase schema
-- Run this in Supabase Dashboard > SQL Editor for project ljdgszheqgfokdqxlglik.

create extension if not exists pgcrypto;

do $$ begin create type public.user_role as enum ('student', 'landlord', 'admin'); exception when duplicate_object then null; end $$;
do $$ begin create type public.property_type as enum ('PG', 'Flat', 'Hostel'); exception when duplicate_object then null; end $$;
do $$ begin create type public.property_status as enum ('draft', 'pending', 'approved', 'rejected', 'published', 'archived'); exception when duplicate_object then null; end $$;
do $$ begin create type public.booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed'); exception when duplicate_object then null; end $$;
do $$ begin create type public.payment_status as enum ('unpaid', 'partial', 'paid', 'refunded'); exception when duplicate_object then null; end $$;
do $$ begin create type public.match_action as enum ('liked', 'passed', 'matched'); exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'student',
  email text,
  first_name text not null default '',
  last_name text not null default '',
  phone text,
  avatar_url text,
  college text,
  city text,
  state text,
  bio text,
  is_verified boolean not null default false,
  public_profile boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_preferences (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  seeking text check (seeking in ('room', 'roommate', 'both')),
  move_in_date date,
  budget_min integer check (budget_min is null or budget_min >= 0),
  budget_max integer check (budget_max is null or budget_max >= 0),
  preferred_city text,
  room_type text,
  study_habits text[] not null default '{}',
  interests text[] not null default '{}',
  languages text[] not null default '{}',
  cleanliness integer check (cleanliness between 1 and 10),
  social_level integer check (social_level between 1 and 10),
  party_frequency integer check (party_frequency between 1 and 10),
  cooking_skill integer check (cooking_skill between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (budget_max is null or budget_min is null or budget_max >= budget_min)
);

create table if not exists public.landlord_profiles (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  business_name text,
  government_id_url text,
  verification_status public.property_status not null default 'pending',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_verifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  document_type text not null check (document_type in ('student_id', 'aadhaar')),
  storage_path text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, document_type)
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  property_type public.property_type not null,
  title text not null check (char_length(title) >= 6),
  description text not null check (char_length(description) between 50 and 1000),
  address_line text not null,
  city text not null,
  state text not null,
  pin text not null check (pin ~ '^[0-9]{5,6}$'),
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  rent_monthly integer not null check (rent_monthly > 0),
  deposit integer not null default 0 check (deposit >= 0),
  amenities text[] not null default '{}',
  available_from date,
  capacity integer check (capacity is null or capacity > 0),
  status public.property_status not null default 'pending',
  admin_notes text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.property_photos (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  public_url text,
  sort_order integer not null default 0,
  alt_text text,
  created_at timestamptz not null default now(),
  unique (property_id, storage_path)
);

create table if not exists public.saved_properties (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, property_id)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  check_in date not null,
  check_out date,
  status public.booking_status not null default 'pending',
  payment_status public.payment_status not null default 'unpaid',
  total_amount integer not null check (total_amount >= 0),
  paid_amount integer not null default 0 check (paid_amount >= 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out is null or check_out > check_in),
  check (paid_amount <= total_amount)
);

create table if not exists public.roommate_actions (
  actor_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  action public.match_action not null,
  icebreaker text,
  created_at timestamptz not null default now(),
  primary key (actor_id, target_id),
  check (actor_id <> target_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (conversation_id, profile_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (property_id, reviewer_id)
);

create table if not exists public.admin_review_events (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null check (subject_type in ('landlord', 'property', 'profile')),
  subject_id uuid not null,
  reviewer_id uuid references public.profiles(id) on delete set null,
  status public.property_status not null,
  notes text,
  created_at timestamptz not null default now()
);

create or replace function public.set_booking_owner()
returns trigger
language plpgsql
as $$
begin
  select owner_id into new.owner_id
  from public.properties
  where id = new.property_id;

  if new.owner_id is null then
    raise exception 'Property owner not found for booking';
  end if;

  return new;
end;
$$;

drop trigger if exists set_bookings_owner on public.bookings;
create trigger set_bookings_owner before insert or update of property_id
on public.bookings for each row execute function public.set_booking_owner();

create or replace function public.start_conversation(other_profile_id uuid, p_property_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_conversation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if other_profile_id = auth.uid() then
    raise exception 'Cannot start a conversation with yourself';
  end if;

  if not exists (select 1 from public.profiles where id = other_profile_id) then
    raise exception 'Target profile does not exist';
  end if;

  insert into public.conversations (property_id)
  values (p_property_id)
  returning id into new_conversation_id;

  insert into public.conversation_members (conversation_id, profile_id)
  values
    (new_conversation_id, auth.uid()),
    (new_conversation_id, other_profile_id);

  return new_conversation_id;
end;
$$;

create index if not exists properties_status_city_idx on public.properties(status, city);
create index if not exists properties_owner_idx on public.properties(owner_id);
create index if not exists bookings_student_idx on public.bookings(student_id, status);
create index if not exists bookings_owner_idx on public.bookings(owner_id, status);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);
create index if not exists roommate_actions_target_idx on public.roommate_actions(target_id, action);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists set_student_preferences_updated_at on public.student_preferences;
create trigger set_student_preferences_updated_at before update on public.student_preferences for each row execute function public.set_updated_at();
drop trigger if exists set_landlord_profiles_updated_at on public.landlord_profiles;
create trigger set_landlord_profiles_updated_at before update on public.landlord_profiles for each row execute function public.set_updated_at();
drop trigger if exists set_student_verifications_updated_at on public.student_verifications;
create trigger set_student_verifications_updated_at before update on public.student_verifications for each row execute function public.set_updated_at();
drop trigger if exists set_properties_updated_at on public.properties;
create trigger set_properties_updated_at before update on public.properties for each row execute function public.set_updated_at();
drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();
drop trigger if exists set_conversations_updated_at on public.conversations;
create trigger set_conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, phone, college)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'college'
  )
  on conflict (id) do update set
    email = excluded.email,
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    phone = excluded.phone,
    college = excluded.college;

  insert into public.student_preferences (profile_id, seeking, move_in_date)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'seeking', ''),
    nullif(new.raw_user_meta_data->>'move_in_date', '')::date
  )
  on conflict (profile_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_email_registered(p_email text)
returns boolean
language sql
security definer
set search_path = public, auth
stable
as $$
  select exists (
    select 1 from auth.users
    where lower(email) = lower(p_email)
  );
$$;

alter table public.profiles enable row level security;
alter table public.student_preferences enable row level security;
alter table public.landlord_profiles enable row level security;
alter table public.student_verifications enable row level security;
alter table public.properties enable row level security;
alter table public.property_photos enable row level security;
alter table public.saved_properties enable row level security;
alter table public.bookings enable row level security;
alter table public.roommate_actions enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_review_events enable row level security;

drop policy if exists "profiles_select_visible" on public.profiles;
create policy "profiles_select_visible" on public.profiles for select using (public_profile or id = auth.uid() or public.is_admin());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "student_preferences_own" on public.student_preferences;
create policy "student_preferences_own" on public.student_preferences for all using (profile_id = auth.uid() or public.is_admin()) with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "landlord_profiles_own_or_admin" on public.landlord_profiles;
create policy "landlord_profiles_own_or_admin" on public.landlord_profiles for all using (profile_id = auth.uid() or public.is_admin()) with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "student_verifications_own_or_admin" on public.student_verifications;
create policy "student_verifications_own_or_admin" on public.student_verifications for all using (profile_id = auth.uid() or public.is_admin()) with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "properties_public_or_owner" on public.properties;
create policy "properties_public_or_owner" on public.properties for select using (status in ('approved', 'published') or owner_id = auth.uid() or public.is_admin());
drop policy if exists "properties_insert_owner" on public.properties;
create policy "properties_insert_owner" on public.properties for insert with check (owner_id = auth.uid());
drop policy if exists "properties_update_owner_or_admin" on public.properties;
create policy "properties_update_owner_or_admin" on public.properties for update using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "property_photos_read_visible" on public.property_photos;
create policy "property_photos_read_visible" on public.property_photos for select using (
  exists (
    select 1 from public.properties p
    where p.id = property_id and (p.status in ('approved', 'published') or p.owner_id = auth.uid() or public.is_admin())
  )
);
drop policy if exists "property_photos_owner_manage" on public.property_photos;
create policy "property_photos_owner_manage" on public.property_photos for all using (
  exists (select 1 from public.properties p where p.id = property_id and (p.owner_id = auth.uid() or public.is_admin()))
) with check (
  exists (select 1 from public.properties p where p.id = property_id and (p.owner_id = auth.uid() or public.is_admin()))
);

drop policy if exists "saved_properties_own" on public.saved_properties;
create policy "saved_properties_own" on public.saved_properties for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

drop policy if exists "bookings_participants" on public.bookings;
create policy "bookings_participants" on public.bookings for all using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin()) with check (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());

drop policy if exists "roommate_actions_actor" on public.roommate_actions;
create policy "roommate_actions_actor" on public.roommate_actions for all using (actor_id = auth.uid() or target_id = auth.uid() or public.is_admin()) with check (actor_id = auth.uid() or public.is_admin());

drop policy if exists "conversation_members_participants" on public.conversation_members;
create policy "conversation_members_participants" on public.conversation_members for select using (
  profile_id = auth.uid() or public.is_admin()
);
drop policy if exists "conversation_members_insert_self" on public.conversation_members;
create policy "conversation_members_insert_self" on public.conversation_members for insert with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "conversations_member_read" on public.conversations;
create policy "conversations_member_read" on public.conversations for select using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = id and cm.profile_id = auth.uid()) or public.is_admin()
);
drop policy if exists "conversations_auth_create" on public.conversations;
create policy "conversations_auth_create" on public.conversations for insert with check (auth.uid() is not null);
drop policy if exists "conversations_member_update" on public.conversations;
create policy "conversations_member_update" on public.conversations for update using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = id and cm.profile_id = auth.uid()) or public.is_admin()
);

drop policy if exists "messages_member_read" on public.messages;
create policy "messages_member_read" on public.messages for select using (
  exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.profile_id = auth.uid()) or public.is_admin()
);
drop policy if exists "messages_member_send" on public.messages;
create policy "messages_member_send" on public.messages for insert with check (
  sender_id = auth.uid() and exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.profile_id = auth.uid())
);

drop policy if exists "reviews_visible" on public.reviews;
create policy "reviews_visible" on public.reviews for select using (true);
drop policy if exists "reviews_own_insert" on public.reviews;
create policy "reviews_own_insert" on public.reviews for insert with check (reviewer_id = auth.uid());
drop policy if exists "reviews_own_update" on public.reviews;
create policy "reviews_own_update" on public.reviews for update using (reviewer_id = auth.uid() or public.is_admin()) with check (reviewer_id = auth.uid() or public.is_admin());

drop policy if exists "admin_review_events_admin" on public.admin_review_events;
create policy "admin_review_events_admin" on public.admin_review_events for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('property-photos', 'property-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('verification-documents', 'verification-documents', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars_user_write" on storage.objects;
create policy "avatars_user_write" on storage.objects for all using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]) with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "property_photos_public_read" on storage.objects;
create policy "property_photos_public_read" on storage.objects for select using (bucket_id = 'property-photos');
drop policy if exists "property_photos_auth_write" on storage.objects;
create policy "property_photos_auth_write" on storage.objects for all using (bucket_id = 'property-photos' and auth.uid() is not null) with check (bucket_id = 'property-photos' and auth.uid() is not null);

drop policy if exists "verification_documents_owner_read" on storage.objects;
create policy "verification_documents_owner_read" on storage.objects for select using (bucket_id = 'verification-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));
drop policy if exists "verification_documents_owner_write" on storage.objects;
create policy "verification_documents_owner_write" on storage.objects for all using (bucket_id = 'verification-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())) with check (bucket_id = 'verification-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));
