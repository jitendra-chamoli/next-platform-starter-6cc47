create extension if not exists vector;

alter table public.profiles
add column if not exists username text;

alter table public.student_preferences
add column if not exists hobbies text[] not null default '{}';

alter table public.mvp_rooms
add column if not exists college_name text,
add column if not exists latitude numeric(9, 6),
add column if not exists longitude numeric(9, 6),
add column if not exists contact_label text default 'Call',
add column if not exists contact_value text default '+91 99999 99999';

alter table public.mvp_roommates
add column if not exists contact_label text default 'Phone',
add column if not exists contact_value text default '+91 99999 99999',
add column if not exists preference_embedding vector(12),
add column if not exists bio_embedding vector(6);

create or replace function public.match_mvp_roommates(
  query_preference vector(12),
  query_bio vector(6),
  query_budget_min integer default 0,
  query_budget_max integer default 100000,
  match_count integer default 12
)
returns table (
  id uuid,
  full_name text,
  age integer,
  college text,
  course text,
  year_label text,
  city text,
  avatar_url text,
  bio text,
  budget_min integer,
  budget_max integer,
  interests text[],
  hobbies text[],
  habits text[],
  languages text[],
  looking_for text,
  move_in_date text,
  verified boolean,
  response_rate integer,
  contact_label text,
  contact_value text,
  preference_score double precision,
  bio_score double precision,
  budget_score double precision,
  final_score double precision
)
language sql
stable
as $$
  with scored as (
    select
      r.*,
      1 - (r.preference_embedding <=> query_preference) as preference_score,
      1 - (r.bio_embedding <=> query_bio) as bio_score,
      greatest(
        0,
        least(r.budget_max, query_budget_max) - greatest(r.budget_min, query_budget_min)
      )::double precision
      /
      nullif(
        greatest(r.budget_max, query_budget_max) - least(r.budget_min, query_budget_min),
        0
      ) as budget_overlap
    from public.mvp_roommates r
  )
  select
    id,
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
    response_rate,
    contact_label,
    contact_value,
    coalesce(preference_score, 0) as preference_score,
    coalesce(bio_score, 0) as bio_score,
    coalesce(budget_overlap, 0.5) as budget_score,
    (coalesce(preference_score, 0) * 0.5 + coalesce(bio_score, 0) * 0.25 + coalesce(budget_overlap, 0.5) * 0.25) as final_score
  from scored
  order by final_score desc, response_rate desc
  limit match_count;
$$;

create index if not exists mvp_roommates_preference_embedding_idx
on public.mvp_roommates using hnsw (preference_embedding vector_cosine_ops);

create index if not exists mvp_roommates_bio_embedding_idx
on public.mvp_roommates using hnsw (bio_embedding vector_cosine_ops);

truncate table public.mvp_rooms restart identity;
truncate table public.mvp_roommates restart identity;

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
  available_from,
  college_name,
  latitude,
  longitude,
  contact_label,
  contact_value
) values
  (
    'North Campus PG near DU',
    'Premium student PG with bright shared study lounges, housekeeping, secure entry, and a fast commute to Delhi University North Campus.',
    'Delhi',
    'GTB Nagar',
    'Hudson Lane, GTB Nagar',
    'PG',
    16500,
    20000,
    '/room-studio-modern.png',
    array['wifi', 'ac', 'laundry', 'meals'],
    array['GTB Nagar metro 5 min walk', 'E-rickshaw stand outside', 'DTC bus corridor nearby'],
    array['Delhi University North Campus 1 km', 'Hudson Lane cafes 200 m', 'Vishwavidyalaya metro 1.3 km'],
    4.8,
    42,
    current_date,
    'Delhi University',
    28.697805,
    77.206483,
    'Call host',
    '+91 98110 22441'
  ),
  (
    'Private room near Miranda House',
    'Quiet private room for students who want privacy, reliable WiFi, and walking access to North Campus colleges.',
    'Delhi',
    'Vijay Nagar',
    'Vijay Nagar Double Storey',
    'Single Room',
    18200,
    25000,
    '/room-single-bright.png',
    array['wifi', 'laundry', 'parking'],
    array['Auto stand 2 min walk', 'Vishwavidyalaya metro 9 min walk', 'DTC stop nearby'],
    array['Miranda House 900 m', 'Daulat Ram College 850 m', 'Kamla Nagar Market 700 m'],
    4.7,
    26,
    current_date + interval '5 days',
    'Delhi University',
    28.687490,
    77.212140,
    'Call host',
    '+91 98110 22442'
  ),
  (
    'Girls PG near LSR and South Campus shuttle',
    'Managed PG with meals, AC, and calm interiors. Great for students who need a secure stay with metro and bus access toward South Campus.',
    'Delhi',
    'Lajpat Nagar',
    'Lajpat Nagar II',
    'PG',
    14800,
    18000,
    '/room-shared-bright.png',
    array['wifi', 'ac', 'meals', 'laundry'],
    array['Lajpat Nagar metro 6 min walk', 'Auto/rickshaw stand nearby', 'Multiple bus routes to South Campus'],
    array['LSR College 2.1 km', 'Moolchand Hospital 1 km', 'Central Market 500 m'],
    4.6,
    31,
    current_date + interval '8 days',
    'Lady Shri Ram College',
    28.567696,
    77.243537,
    'Call host',
    '+91 98110 22443'
  ),
  (
    'Student studio near Noida Sector 62 colleges',
    'Compact studio with clean finishes, pantry setup, and strong transit connectivity for students around Noida academic hubs.',
    'Noida',
    'Sector 62',
    'Sector 62 Institutional Area',
    'Studio',
    19500,
    30000,
    '/room-1br-luxury.png',
    array['wifi', 'ac', 'tv', 'gym'],
    array['Noida Electronic City metro 7 min', 'Autos outside gate', 'Bus stop 3 min walk'],
    array['Jaypee Institute 2 km', 'Amity shuttle route access', 'Sector 62 market 400 m'],
    4.7,
    18,
    current_date + interval '12 days',
    'Noida Student Hub',
    28.628143,
    77.364853,
    'Call host',
    '+91 98110 22444'
  );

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
  response_rate,
  contact_label,
  contact_value,
  preference_embedding,
  bio_embedding
) values
  (
    'Rahul Bhatia',
    20,
    'Delhi University',
    'Economics',
    '2nd Year',
    'GTB Nagar, Delhi',
    '/roommate-aarohi.png',
    'Focused but friendly DU student who likes clean rooms, cafe study sessions, music in the evening, and a calm weekday routine.',
    12000,
    18000,
    array['music', 'reading', 'coffee'],
    array['cafes', 'debate', 'cricket'],
    array['early-bird', 'quiet-study', 'clean'],
    array['Hindi', 'English'],
    'Shared flat near North Campus',
    'July 2026',
    true,
    94,
    'Phone',
    '+91 98110 33001',
    '[0.57735,0,0,0,0.57735,0.57735,0.57735,0,0.57735,0,0.57735,0]'::vector,
    '[0.632456,0.316228,0,0.316228,0.632456,0]'::vector
  ),
  (
    'Aditi Verma',
    21,
    'Lady Shri Ram College',
    'Psychology',
    '3rd Year',
    'Lajpat Nagar, Delhi',
    '/roommate-meera.png',
    'Organized and creative student who enjoys reading, music, design projects, and a peaceful shared home with clear boundaries.',
    14000,
    20000,
    array['music', 'art', 'reading'],
    array['journaling', 'design', 'walks'],
    array['night-owl', 'quiet-study', 'clean'],
    array['Hindi', 'English'],
    'Girls PG or private room',
    'June 2026',
    true,
    92,
    'Phone',
    '+91 98110 33002',
    '[0.57735,0,0,0.57735,0,0.57735,0,0.57735,0.57735,0,0.57735,0]'::vector,
    '[0.632456,0.316228,0,0,0.632456,0.316228]'::vector
  ),
  (
    'Karan Malhotra',
    22,
    'IIT Delhi',
    'Mechanical Engineering',
    'Final Year',
    'Hauz Khas, Delhi',
    '/roommate-kabir.png',
    'Engineering student who likes workouts, gaming, clean routines, and a practical flat setup with minimal noise during study hours.',
    15000,
    23000,
    array['gaming', 'fitness', 'coffee'],
    array['workouts', 'football', 'podcasts'],
    array['night-owl', 'quiet-study', 'clean'],
    array['Hindi', 'English'],
    'Flatshare near metro',
    'Immediately',
    true,
    89,
    'Phone',
    '+91 98110 33003',
    '[0,0.57735,0.57735,0,0.57735,0,0,0.57735,0.57735,0,0.57735,0]'::vector,
    '[0.377964,0,0.755929,0,0.377964,0.377964]'::vector
  ),
  (
    'Sanya Kapoor',
    19,
    'Miranda House',
    'English Literature',
    '1st Year',
    'Kamla Nagar, Delhi',
    '/roommate-rohan.png',
    'Friendly first-year student who enjoys music, coffee, campus life, and a social but respectful home close to college.',
    11000,
    16500,
    array['music', 'coffee', 'reading'],
    array['theatre', 'cafes', 'poetry'],
    array['group-study', 'social'],
    array['Hindi', 'English'],
    'Shared room near North Campus',
    'July 2026',
    true,
    86,
    'Phone',
    '+91 98110 33004',
    '[0.57735,0,0,0,0.57735,0.57735,0,0,0,0.57735,0,0.57735]'::vector,
    '[0.267261,0.534522,0,0.534522,0,0.801784]'::vector
  );
