create table if not exists public.mvp_rooms (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  city text not null,
  locality text not null,
  address_line text not null,
  room_type text not null,
  rent_monthly integer not null check (rent_monthly > 0),
  deposit integer not null default 0 check (deposit >= 0),
  image_url text not null,
  amenities text[] not null default '{}',
  transport_options text[] not null default '{}',
  nearby_places text[] not null default '{}',
  rating numeric(2, 1) not null default 4.5,
  review_count integer not null default 0,
  available_from date,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mvp_roommates (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  age integer check (age between 16 and 80),
  college text not null,
  course text not null,
  year_label text not null,
  city text not null,
  avatar_url text not null,
  bio text not null,
  budget_min integer not null check (budget_min >= 0),
  budget_max integer not null check (budget_max >= budget_min),
  interests text[] not null default '{}',
  hobbies text[] not null default '{}',
  habits text[] not null default '{}',
  languages text[] not null default '{}',
  looking_for text not null,
  move_in_date text not null default 'Flexible',
  verified boolean not null default true,
  response_rate integer not null default 80 check (response_rate between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mvp_rooms enable row level security;
alter table public.mvp_roommates enable row level security;

drop policy if exists "mvp_rooms_public_read" on public.mvp_rooms;
create policy "mvp_rooms_public_read" on public.mvp_rooms for select using (status = 'published');

drop policy if exists "mvp_roommates_public_read" on public.mvp_roommates;
create policy "mvp_roommates_public_read" on public.mvp_roommates for select using (true);

drop trigger if exists set_mvp_rooms_updated_at on public.mvp_rooms;
create trigger set_mvp_rooms_updated_at before update on public.mvp_rooms for each row execute function public.set_updated_at();

drop trigger if exists set_mvp_roommates_updated_at on public.mvp_roommates;
create trigger set_mvp_roommates_updated_at before update on public.mvp_roommates for each row execute function public.set_updated_at();

insert into public.mvp_rooms (
  title,
  description,
  city,
  locality,
  address_line,
  room_type,
  rent_monthly,
  deposit,
  image_url,
  amenities,
  transport_options,
  nearby_places,
  rating,
  review_count,
  available_from
) values
  (
    'Premium PG near IIT Bombay',
    'A clean, managed PG in Powai with bright rooms, daily housekeeping, study-friendly common areas, and quick access to campus. Best for students who want a quiet, verified stay without negotiating with multiple brokers.',
    'Mumbai',
    'Powai',
    'Hiranandani Gardens, Powai',
    'PG',
    15500,
    20000,
    '/room-studio-modern.png',
    array['wifi', 'ac', 'laundry', 'meals'],
    array['Bus stop 2 min walk', 'Auto/rickshaw stand outside society', 'Metro Line 6 access via JVLR'],
    array['IIT Bombay 0.8 km', 'Powai Lake 1.2 km', 'DMart 900 m'],
    4.8,
    34,
    current_date
  ),
  (
    'Shared room in Koramangala student flat',
    'A furnished shared room in a student-friendly apartment with high-speed WiFi, a stocked kitchen, and flexible house rules. The area is lively but the room stays peaceful enough for study nights.',
    'Bengaluru',
    'Koramangala',
    '5th Block, Koramangala',
    'Shared Room',
    12500,
    25000,
    '/room-shared-bright.png',
    array['wifi', 'meals', 'gym', 'laundry'],
    array['BMTC bus stop 3 min walk', 'Auto stand near Sony Signal', 'Metro access via Forum/Yellow Line route'],
    array['Christ University 2.1 km', 'Forum Mall 1.4 km', 'Startup hubs nearby'],
    4.6,
    21,
    current_date + interval '10 days'
  ),
  (
    'Modern 1BHK near Delhi University',
    'Private 1BHK with good natural light, modular kitchen, secure entry, and fast commute to North Campus. Ideal for students who prefer privacy and want a reliable neighborhood.',
    'Delhi',
    'Kamla Nagar',
    'Bungalow Road, Kamla Nagar',
    '1BHK',
    24500,
    35000,
    '/room-1br-luxury.png',
    array['wifi', 'ac', 'parking', 'tv'],
    array['Metro station 8 min walk', 'E-rickshaw available all day', 'Bus routes to North Campus'],
    array['DU North Campus 1.1 km', 'Kamla Nagar Market 500 m', 'Library cafes nearby'],
    4.9,
    29,
    current_date + interval '4 days'
  ),
  (
    'Budget single room near Anna University',
    'Compact single room for students who want affordability, safety, and a quick commute. Includes basic furniture, WiFi, laundry access, and a calm residential lane.',
    'Chennai',
    'Guindy',
    'Race Course Road, Guindy',
    'Single Room',
    8500,
    10000,
    '/room-single-bright.png',
    array['wifi', 'laundry'],
    array['Guindy metro 9 min walk', 'Bus depot nearby', 'Autos available at main road'],
    array['Anna University 1 km', 'Phoenix Marketcity 3.5 km', 'Food stalls 300 m'],
    4.4,
    16,
    current_date + interval '18 days'
  )
on conflict do nothing;

insert into public.mvp_roommates (
  full_name,
  age,
  college,
  course,
  year_label,
  city,
  avatar_url,
  bio,
  budget_min,
  budget_max,
  interests,
  hobbies,
  habits,
  languages,
  looking_for,
  move_in_date,
  verified,
  response_rate
) values
  (
    'Aarohi Sharma',
    21,
    'IIT Bombay',
    'Computer Science',
    '3rd Year',
    'Powai, Mumbai',
    '/roommate-aarohi.png',
    'Clean, focused CS student who likes music, fitness, and calm study evenings. Looking for a respectful roommate near campus.',
    12000,
    18000,
    array['music', 'fitness', 'reading'],
    array['trekking', 'cafes', 'coding'],
    array['early-bird', 'quiet-study', 'clean'],
    array['Hindi', 'English'],
    'Shared flat near Powai',
    'July 2026',
    true,
    95
  ),
  (
    'Rohan Mehta',
    20,
    'St. Xavier''s College',
    'Economics',
    '2nd Year',
    'Fort, Mumbai',
    '/roommate-rohan.png',
    'Social but organized. Enjoys cooking, music, and late-night discussions. Wants a roommate who respects shared spaces.',
    15000,
    22000,
    array['music', 'cooking', 'reading'],
    array['street-food', 'podcasts', 'football'],
    array['night-owl', 'group-study', 'clean'],
    array['English', 'Gujarati'],
    'Shared room or 1BHK',
    'June 2026',
    true,
    88
  ),
  (
    'Kabir Iyer',
    22,
    'BITS Pilani Goa',
    'Mechanical Engineering',
    'Final Year',
    'Bardez, Goa',
    '/roommate-kabir.png',
    'Easygoing final-year student into gaming and fitness. Prefers personal space and a low-drama home.',
    8000,
    13000,
    array['gaming', 'fitness'],
    array['beaches', 'workouts', 'console-gaming'],
    array['night-owl', 'quiet-study', 'low-party'],
    array['English', 'Malayalam'],
    'Shared villa near campus',
    'Immediately',
    true,
    91
  ),
  (
    'Meera Nair',
    19,
    'NIFT Delhi',
    'Fashion Design',
    '1st Year',
    'Hauz Khas, Delhi',
    '/roommate-meera.png',
    'Creative design student who enjoys art, dance, music, and exploring Delhi. Looking for an open-minded roommate.',
    10000,
    16000,
    array['art', 'music', 'dance'],
    array['thrifting', 'sketching', 'gigs'],
    array['night-owl', 'group-study', 'social'],
    array['English', 'Malayalam'],
    'Shared PG or studio',
    'July 2026',
    true,
    82
  )
on conflict do nothing;
