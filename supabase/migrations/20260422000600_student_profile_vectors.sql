create extension if not exists vector;

alter table public.student_preferences
add column if not exists match_embedding vector(24),
add column if not exists bio_embedding vector(12);

create index if not exists student_preferences_match_embedding_idx
on public.student_preferences using hnsw (match_embedding vector_cosine_ops);

create index if not exists student_preferences_bio_embedding_idx
on public.student_preferences using hnsw (bio_embedding vector_cosine_ops);

create or replace function public.match_student_profiles(
  current_profile_id uuid,
  query_match vector(24),
  query_bio vector(12),
  query_college text default null,
  query_budget_min integer default 0,
  query_budget_max integer default 100000,
  match_count integer default 12
)
returns table (
  profile_id uuid,
  username text,
  first_name text,
  last_name text,
  college text,
  city text,
  bio text,
  avatar_url text,
  budget_min integer,
  budget_max integer,
  interests text[],
  hobbies text[],
  study_habits text[],
  move_in_date date,
  match_score double precision,
  bio_score double precision,
  college_score double precision,
  budget_score double precision,
  final_score double precision
)
language sql
stable
as $$
  with scored as (
    select
      p.id as profile_id,
      p.username,
      p.first_name,
      p.last_name,
      p.college,
      p.city,
      p.bio,
      p.avatar_url,
      sp.budget_min,
      sp.budget_max,
      sp.interests,
      sp.hobbies,
      sp.study_habits,
      sp.move_in_date,
      1 - (sp.match_embedding <=> query_match) as match_score,
      1 - (sp.bio_embedding <=> query_bio) as bio_score,
      case
        when query_college is null or btrim(query_college) = '' then 0.5
        when lower(coalesce(p.college, '')) = lower(query_college) then 1
        when lower(coalesce(p.college, '')) like '%' || lower(query_college) || '%' then 0.8
        else 0.2
      end as college_score,
      greatest(
        0,
        least(coalesce(sp.budget_max, query_budget_max), query_budget_max) - greatest(coalesce(sp.budget_min, query_budget_min), query_budget_min)
      )::double precision
      /
      nullif(
        greatest(coalesce(sp.budget_max, query_budget_max), query_budget_max) - least(coalesce(sp.budget_min, query_budget_min), query_budget_min),
        0
      ) as budget_score
    from public.profiles p
    join public.student_preferences sp on sp.profile_id = p.id
    where p.role = 'student'
      and p.public_profile = true
      and p.id <> current_profile_id
  )
  select
    profile_id,
    username,
    first_name,
    last_name,
    college,
    city,
    bio,
    avatar_url,
    budget_min,
    budget_max,
    interests,
    hobbies,
    study_habits,
    move_in_date,
    coalesce(match_score, 0) as match_score,
    coalesce(bio_score, 0) as bio_score,
    college_score,
    coalesce(budget_score, 0.5) as budget_score,
    (
      coalesce(match_score, 0) * 0.45 +
      coalesce(bio_score, 0) * 0.25 +
      college_score * 0.15 +
      coalesce(budget_score, 0.5) * 0.15
    ) as final_score
  from scored
  order by final_score desc, match_score desc, bio_score desc
  limit match_count;
$$;
