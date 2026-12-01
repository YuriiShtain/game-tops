-- GameTops: media categories, admin roles, account blocking.
-- Run this file in Supabase SQL Editor after the initial schema.
-- Safe to run more than once.

begin;

-- ---------------------------------------------------------------------------
-- Media categories
-- ---------------------------------------------------------------------------

alter table public.titles
  add column if not exists category text not null default 'game',
  add column if not exists external_source text,
  add column if not exists external_id text,
  add column if not exists genres text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'titles_category_check'
      and conrelid = 'public.titles'::regclass
  ) then
    alter table public.titles
      add constraint titles_category_check
      check (category in ('game', 'movie', 'series', 'anime'));
  end if;
end;
$$;

update public.titles set category = 'game' where category is null;

create index if not exists titles_category_idx
  on public.titles (category, average_score desc, ratings_count desc);
create unique index if not exists titles_external_unique_idx
  on public.titles (external_source, external_id);

-- ---------------------------------------------------------------------------
-- Profiles: roles and blocking
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists role text not null default 'user',
  add column if not exists is_blocked boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check
      check (role in ('user', 'admin'));
  end if;
end;
$$;

-- If the project already has users but no admin, promote the earliest account.
update public.profiles p
set role = 'admin'
where p.id = (
  select id from public.profiles order by created_at asc, id asc limit 1
)
and not exists (select 1 from public.profiles where role = 'admin');

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and not is_blocked
  );
$$;

create or replace function public.is_blocked_user(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select is_blocked from public.profiles where id = p_user_id
  ), false);
$$;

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

  v_base := left(regexp_replace(v_base, '[[:space:]]+', ' ', 'g'), 24);
  if char_length(v_base) < 2 then
    v_base := 'player';
  end if;

  v_username := v_base;

  while exists (
    select 1 from public.profiles p where lower(p.username) = lower(v_username)
  ) loop
    v_username := left(v_base, 18) || '_' || floor(random() * 9000 + 1000)::int;
  end loop;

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

-- ---------------------------------------------------------------------------
-- Admin RPCs
-- ---------------------------------------------------------------------------

create or replace function public.admin_set_user_blocked(
  p_user_id uuid,
  p_blocked boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'Cannot block your own account';
  end if;

  update public.profiles
  set is_blocked = coalesce(p_blocked, false)
  where id = p_user_id;
end;
$$;

create or replace function public.admin_set_user_role(
  p_user_id uuid,
  p_role text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only';
  end if;
  if p_role not in ('user', 'admin') then
    raise exception 'Invalid role';
  end if;
  if p_user_id = auth.uid() and p_role <> 'admin' then
    raise exception 'Cannot remove your own admin role';
  end if;

  update public.profiles
  set role = p_role
  where id = p_user_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Blocked accounts cannot write
-- ---------------------------------------------------------------------------

create or replace function public.create_top_list(
  p_title text,
  p_description text,
  p_is_public boolean,
  p_title_ids bigint[]
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_list_id bigint;
  v_title_id bigint;
  v_position integer := 0;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;
  if public.is_blocked_user(v_user_id) then
    raise exception 'Account is blocked';
  end if;
  if char_length(btrim(coalesce(p_title, ''))) = 0 then
    raise exception 'Top list title is required';
  end if;
  if p_title_ids is null or cardinality(p_title_ids) = 0 then
    raise exception 'Add at least one title';
  end if;
  if cardinality(p_title_ids) > 25 then
    raise exception 'A top list can contain at most 25 titles';
  end if;

  insert into public.top_lists (user_id, title, description, is_public)
  values (
    v_user_id,
    left(btrim(p_title), 80),
    nullif(left(btrim(coalesce(p_description, '')), 280), ''),
    coalesce(p_is_public, true)
  )
  returning id into v_list_id;

  for v_title_id in
    select item.title_id
    from unnest(p_title_ids) with ordinality as item(title_id, ord)
    group by item.title_id
    order by min(item.ord)
  loop
    if not exists (select 1 from public.titles where id = v_title_id) then
      raise exception 'Title % not found', v_title_id;
    end if;
    v_position := v_position + 1;
    insert into public.top_list_items (list_id, title_id, position)
    values (v_list_id, v_title_id, v_position);
  end loop;

  return v_list_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id and not public.is_blocked_user(auth.uid()))
  with check (auth.uid() = id and not public.is_blocked_user(auth.uid()));

drop policy if exists "titles_admin_write" on public.titles;
create policy "titles_admin_write"
  on public.titles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "ratings_insert_own" on public.ratings;
create policy "ratings_insert_own"
  on public.ratings for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_blocked_user(auth.uid())
  );

drop policy if exists "ratings_update_own" on public.ratings;
create policy "ratings_update_own"
  on public.ratings for update
  to authenticated
  using (
    auth.uid() = user_id
    and not public.is_blocked_user(auth.uid())
  )
  with check (
    auth.uid() = user_id
    and not public.is_blocked_user(auth.uid())
  );

drop policy if exists "ratings_admin_delete" on public.ratings;
create policy "ratings_admin_delete"
  on public.ratings for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "top_lists_select_visible" on public.top_lists;
create policy "top_lists_select_visible"
  on public.top_lists for select
  using (is_public or auth.uid() = user_id or public.is_admin());

drop policy if exists "top_lists_insert_own" on public.top_lists;
create policy "top_lists_insert_own"
  on public.top_lists for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and not public.is_blocked_user(auth.uid())
  );

drop policy if exists "top_lists_update_own" on public.top_lists;
create policy "top_lists_update_own"
  on public.top_lists for update
  to authenticated
  using (
    (auth.uid() = user_id or public.is_admin())
    and not public.is_blocked_user(auth.uid())
  )
  with check (
    (auth.uid() = user_id or public.is_admin())
    and not public.is_blocked_user(auth.uid())
  );

drop policy if exists "top_lists_admin_delete" on public.top_lists;
create policy "top_lists_admin_delete"
  on public.top_lists for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "top_list_items_select_visible" on public.top_list_items;
create policy "top_list_items_select_visible"
  on public.top_list_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.top_lists l
      where l.id = list_id
        and (l.is_public or l.user_id = auth.uid())
    )
  );

drop policy if exists "top_list_items_insert_own" on public.top_list_items;
create policy "top_list_items_insert_own"
  on public.top_list_items for insert
  to authenticated
  with check (
    not public.is_blocked_user(auth.uid())
    and exists (
      select 1 from public.top_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "top_list_items_update_own" on public.top_list_items;
create policy "top_list_items_update_own"
  on public.top_list_items for update
  to authenticated
  using (
    not public.is_blocked_user(auth.uid())
    and exists (
      select 1 from public.top_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "top_list_items_admin_delete" on public.top_list_items;
create policy "top_list_items_admin_delete"
  on public.top_list_items for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------

-- Profile privilege escalation guard: users may edit only display fields.
revoke update on public.profiles from authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;

grant insert, update, delete on public.titles to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_blocked_user(uuid) to authenticated;
grant execute on function public.admin_set_user_blocked(uuid, boolean) to authenticated;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;

commit;
