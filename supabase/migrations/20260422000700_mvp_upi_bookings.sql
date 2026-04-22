create table if not exists public.mvp_bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.mvp_rooms(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  guest_name text not null,
  guest_email text,
  guest_phone text not null,
  check_in date not null,
  stay_months integer not null default 1 check (stay_months > 0 and stay_months <= 24),
  total_amount integer not null check (total_amount >= 0),
  amount_paid integer not null default 0 check (amount_paid >= 0),
  status text not null default 'payment_pending' check (status in ('payment_pending', 'verification_pending', 'confirmed', 'cancelled', 'completed')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'submitted', 'verified', 'rejected', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mvp_payment_submissions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.mvp_bookings(id) on delete cascade,
  room_id uuid not null references public.mvp_rooms(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  upi_id text not null,
  upi_link text,
  utr text not null,
  payer_name text,
  amount integer not null check (amount >= 0),
  status text not null default 'submitted' check (status in ('submitted', 'verified', 'rejected', 'refunded')),
  notes text,
  submitted_at timestamptz not null default now(),
  verified_at timestamptz
);

create unique index if not exists mvp_payment_submissions_utr_idx on public.mvp_payment_submissions(utr);
create index if not exists mvp_bookings_student_idx on public.mvp_bookings(student_id, created_at desc);
create index if not exists mvp_bookings_room_idx on public.mvp_bookings(room_id, created_at desc);

alter table public.mvp_bookings enable row level security;
alter table public.mvp_payment_submissions enable row level security;

drop trigger if exists set_mvp_bookings_updated_at on public.mvp_bookings;
create trigger set_mvp_bookings_updated_at before update on public.mvp_bookings for each row execute function public.set_updated_at();

drop policy if exists "mvp_bookings_student_read_own" on public.mvp_bookings;
create policy "mvp_bookings_student_read_own" on public.mvp_bookings
for select using (student_id = auth.uid() or public.is_admin());

drop policy if exists "mvp_bookings_student_insert_own" on public.mvp_bookings;
create policy "mvp_bookings_student_insert_own" on public.mvp_bookings
for insert with check (student_id = auth.uid() or public.is_admin());

drop policy if exists "mvp_bookings_student_update_own" on public.mvp_bookings;
create policy "mvp_bookings_student_update_own" on public.mvp_bookings
for update using (student_id = auth.uid() or public.is_admin())
with check (student_id = auth.uid() or public.is_admin());

drop policy if exists "mvp_payment_submissions_student_read_own" on public.mvp_payment_submissions;
create policy "mvp_payment_submissions_student_read_own" on public.mvp_payment_submissions
for select using (student_id = auth.uid() or public.is_admin());

drop policy if exists "mvp_payment_submissions_student_insert_own" on public.mvp_payment_submissions;
create policy "mvp_payment_submissions_student_insert_own" on public.mvp_payment_submissions
for insert with check (student_id = auth.uid() or public.is_admin());

drop policy if exists "mvp_payment_submissions_student_update_own" on public.mvp_payment_submissions;
create policy "mvp_payment_submissions_student_update_own" on public.mvp_payment_submissions
for update using (student_id = auth.uid() or public.is_admin())
with check (student_id = auth.uid() or public.is_admin());
