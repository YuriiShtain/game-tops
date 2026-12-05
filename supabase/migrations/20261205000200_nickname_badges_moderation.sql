-- GameTops: nickname rules, profanity masking and profile achievement badges.
-- Run after 20261204000300 and 20261205000100.

begin;

-- ---------------------------------------------------------------------------
-- Username length and badges
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists badge_ids text[] not null default '{}'::text[];

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_username_length'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_username_length
      check (char_length(btrim(username)) between 2 and 15);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_badge_ids_length'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_badge_ids_length
      check (cardinality(badge_ids) <= 3);
  end if;
end;
$$;

revoke update on public.profiles from authenticated;
grant update (username, avatar_url, banner_url, badge_ids) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Forbidden nickname words
-- ---------------------------------------------------------------------------

create or replace function public.is_username_allowed(p_username text)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  v_norm text;
  v_token text;
  v_stem text;
  v_forbidden text[] := array[
    'лох', 'пидор', 'пидр', 'хуй', 'хуе', 'елда', 'пизд', 'манд', 'вагин',
    'еблан', 'ебанут', 'чмо', 'уебок', 'уебищ', 'хуесос', 'ебанат', 'петушар',
    'шлюх', 'гандон', 'презерв', 'дроч', 'проститут', 'солев', 'наркот',
    'наркоман', 'нарик', 'лсд', 'гашиш', 'пиздюк', 'пиздализ',
    'героин', 'кокаин', 'мефедрон', 'амфетамин', 'метамфетамин', 'экстази',
    'мдма', 'трамадол', 'кодеин', 'морфин', 'опиум', 'каннабис', 'марихуан',
    'спайс', 'фентанил', 'метадон', 'бупренорфин', 'психоделик',
    'loh', 'pidor', 'pidr', 'hui', 'huy', 'elda', 'pizd', 'mand', 'vagin',
    'eblan', 'ebanut', 'chmo', 'uebok', 'uebische', 'huesos', 'ebanat',
    'petushar', 'shlyuh', 'gandon', 'prezerv', 'droch', 'prostitut', 'solev',
    'narkot', 'narkoman', 'narik', 'lsd', 'gashish', 'pizdyuk', 'pizdaliz',
    'heroin', 'cocaine', 'methamphetamine', 'amphetamine', 'ecstasy', 'mdma',
    'tramadol', 'codeine', 'morphine', 'opium', 'cannabis', 'marijuana',
    'hashish', 'spice', 'fentanyl', 'methadone', 'buprenorphine'
  ];
begin
  if char_length(btrim(coalesce(p_username, ''))) not between 2 and 15 then
    return false;
  end if;

  v_norm := lower(replace(coalesce(p_username, ''), 'ё', 'е'));

  for v_token in
    select part from regexp_split_to_table(v_norm, '[^a-zа-я0-9]+') as part
  loop
    if v_token = '' then
      continue;
    end if;
    foreach v_stem in array v_forbidden loop
      if v_token like v_stem || '%' then
        return false;
      end if;
    end loop;
  end loop;

  return true;
end;
$$;

create or replace function public.validate_profile_username()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_username_allowed(new.username) then
    raise exception 'Недопустимый никнейм';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_username_guard on public.profiles;
create trigger profiles_username_guard
  before insert or update of username on public.profiles
  for each row execute function public.validate_profile_username();

-- ---------------------------------------------------------------------------
-- Mask profanity in user-generated text
-- ---------------------------------------------------------------------------

create or replace function public.mask_profanity(p_text text)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  v_pattern text;
  v_text text;
begin
  if p_text is null then
    return null;
  end if;
  v_text := p_text;
  v_pattern := '(?i)\m(' || array_to_string(array[
    'лох', 'пидор', 'пидр', 'хуй', 'хуе', 'елда', 'пизд', 'манд', 'вагин',
    'еблан', 'ебанут', 'чмо', 'уебок', 'уебищ', 'хуесос', 'ебанат', 'петушар',
    'шлюх', 'гандон', 'презерв', 'дроч', 'проститут', 'солев', 'наркот',
    'наркоман', 'нарик', 'лсд', 'гашиш', 'пиздюк', 'пиздализ',
    'героин', 'кокаин', 'мефедрон', 'амфетамин', 'метамфетамин', 'экстази',
    'мдма', 'трамадол', 'кодеин', 'морфин', 'опиум', 'каннабис', 'марихуан',
    'спайс', 'фентанил', 'метадон', 'бупренорфин', 'психоделик',
    'loh', 'pidor', 'pidr', 'hui', 'huy', 'elda', 'pizd', 'mand', 'vagin',
    'eblan', 'ebanut', 'chmo', 'uebok', 'uebische', 'huesos', 'ebanat',
    'petushar', 'shlyuh', 'gandon', 'prezerv', 'droch', 'prostitut', 'solev',
    'narkot', 'narkoman', 'narik', 'lsd', 'gashish', 'pizdyuk', 'pizdaliz',
    'heroin', 'cocaine', 'methamphetamine', 'amphetamine', 'ecstasy', 'mdma',
    'tramadol', 'codeine', 'morphine', 'opium', 'cannabis', 'marijuana',
    'hashish', 'spice', 'fentanyl', 'methadone', 'buprenorphine'
  ], '|') || ')[a-zа-я]*\M';

  return regexp_replace(v_text, v_pattern, '***', 'g');
end;
$$;

create or replace function public.mask_generated_text()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_table_name = 'ratings' then
    new.comment := public.mask_profanity(new.comment);
  elsif tg_table_name = 'rating_replies' then
    new.body := public.mask_profanity(new.body);
  elsif tg_table_name = 'top_lists' then
    new.title := public.mask_profanity(new.title);
    new.description := public.mask_profanity(new.description);
  end if;
  return new;
end;
$$;

drop trigger if exists ratings_profanity_mask on public.ratings;
create trigger ratings_profanity_mask
  before insert or update of comment on public.ratings
  for each row execute function public.mask_generated_text();

drop trigger if exists replies_profanity_mask on public.rating_replies;
create trigger replies_profanity_mask
  before insert or update of body on public.rating_replies
  for each row execute function public.mask_generated_text();

drop trigger if exists tops_profanity_mask on public.top_lists;
create trigger tops_profanity_mask
  before insert or update of title, description on public.top_lists
  for each row execute function public.mask_generated_text();

update public.ratings
set comment = public.mask_profanity(comment)
where comment is not null;

update public.top_lists
set
  title = public.mask_profanity(title),
  description = public.mask_profanity(description)
where title is not null or description is not null;

-- Keep signup names within 15 characters and apply the same rules.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_base text;
  v_role text;
begin
  v_base := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')), '');
  if v_base is null then
    v_base := split_part(coalesce(new.email, 'player'), '@', 1);
  end if;

  v_base := left(regexp_replace(v_base, '[[:space:]]+', ' ', 'g'), 15);
  if char_length(v_base) < 2 then
    v_base := 'player';
  end if;

  v_username := v_base;
  while exists (
    select 1 from public.profiles p where lower(p.username) = lower(v_username)
  ) loop
    v_username := left(v_base, 9) || '_' || floor(random() * 9000 + 1000)::int;
  end loop;

  perform pg_advisory_xact_lock(hashtext('gametops_first_admin_bootstrap'));

  if not exists (select 1 from public.profiles where role = 'admin') then
    v_role := 'admin';
  else
    v_role := 'user';
  end if;

  insert into public.profiles (id, username, role)
  values (new.id, v_username, v_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

commit;
