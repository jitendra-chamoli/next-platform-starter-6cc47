alter table public.profiles
alter column first_name drop not null,
alter column last_name drop not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, username, phone, college)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data->>'first_name', ''),
    nullif(new.raw_user_meta_data->>'last_name', ''),
    nullif(new.raw_user_meta_data->>'username', ''),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'college'
  )
  on conflict (id) do update set
    email = excluded.email,
    first_name = coalesce(excluded.first_name, public.profiles.first_name),
    last_name = coalesce(excluded.last_name, public.profiles.last_name),
    username = coalesce(excluded.username, public.profiles.username),
    phone = coalesce(excluded.phone, public.profiles.phone),
    college = coalesce(excluded.college, public.profiles.college);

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

update public.profiles p
set
  username = coalesce(nullif(p.username, ''), nullif(u.raw_user_meta_data->>'username', '')),
  first_name = coalesce(nullif(p.first_name, ''), nullif(u.raw_user_meta_data->>'first_name', '')),
  last_name = coalesce(nullif(p.last_name, ''), nullif(u.raw_user_meta_data->>'last_name', '')),
  college = coalesce(nullif(p.college, ''), nullif(u.raw_user_meta_data->>'college', '')),
  email = coalesce(nullif(p.email, ''), u.email)
from auth.users u
where u.id = p.id;
