-- GameTops: PRO page, PRO status, animation category and public user stats.
-- Run after the security hardening migration.

begin;

-- ---------------------------------------------------------------------------
-- Full-length animation category
-- ---------------------------------------------------------------------------

alter table public.titles drop constraint if exists titles_category_check;
alter table public.titles
  add constraint titles_category_check
  check (category in ('game', 'movie', 'series', 'anime', 'animation'));

drop index if exists public.titles_external_unique_idx;
create unique index if not exists titles_external_category_unique_idx
  on public.titles (category, external_source, external_id);

update public.titles set category = 'game' where category is null;

-- ---------------------------------------------------------------------------
-- PRO status
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_pro boolean not null default false,
  add column if not exists pro_since timestamptz;

create or replace function public.admin_set_user_pro(
  p_user_id uuid,
  p_is_pro boolean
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
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'User not found';
  end if;

  update public.profiles
  set
    is_pro = coalesce(p_is_pro, false),
    pro_since = case when coalesce(p_is_pro, false) then coalesce(pro_since, now()) else null end
  where id = p_user_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    case when p_is_pro then 'user.pro_grant' else 'user.pro_revoke' end,
    'profile',
    p_user_id::text,
    jsonb_build_object('is_pro', p_is_pro)
  );
end;
$$;

grant execute on function public.admin_set_user_pro(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- PRO page content (single row, edited by admins)
-- ---------------------------------------------------------------------------

create table if not exists public.pro_page (
  id smallint primary key default 1 check (id = 1),
  title text not null default 'GameTops PRO',
  subtitle text not null default 'Больше возможностей для тех, кто любит проект',
  description text not null default '',
  benefits text not null default '',
  price text not null default '',
  payment_url text,
  is_active boolean not null default true,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'pro_page_payment_url_scheme'
      and conrelid = 'public.pro_page'::regclass
  ) then
    alter table public.pro_page
      add constraint pro_page_payment_url_scheme
      check (payment_url is null or payment_url ~* '^https?://');
  end if;
end;
$$;

insert into public.pro_page (id, title, subtitle, description, benefits, price, payment_url, is_active)
values (
  1,
  'GameTops PRO',
  'Больше возможностей для тех, кто любит проект',
  'PRO — это добровольная поддержка проекта и дополнительные возможности для активных участников сообщества.',
  E'• Значок PRO в профиле и рядом с именем\n• Раньше доступ к новым разделам\n• Поддержка развития каталога и инфраструктуры\n• Возможность влиять на приоритет новых функций',
  'Сумма и условия — на странице оплаты',
  null,
  true
)
on conflict (id) do nothing;

drop trigger if exists pro_page_updated_at on public.pro_page;
create trigger pro_page_updated_at
  before update on public.pro_page
  for each row execute function public.set_updated_at();

alter table public.pro_page enable row level security;

drop policy if exists "pro_page_select_all" on public.pro_page;
create policy "pro_page_select_all"
  on public.pro_page for select
  using (true);

drop policy if exists "pro_page_admin_write" on public.pro_page;
create policy "pro_page_admin_write"
  on public.pro_page for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.pro_page to anon, authenticated;
grant update on public.pro_page to authenticated;

-- ---------------------------------------------------------------------------
-- Public user stats: top lists count for the random-users widget
-- ---------------------------------------------------------------------------

create or replace view public.top_user_stats as
select
  p.id,
  p.username,
  p.avatar_url,
  p.rank_points,
  p.is_pro,
  p.created_at,
  count(t.id)::int as top_count
from public.profiles p
left join public.top_lists t on t.user_id = p.id
group by p.id, p.username, p.avatar_url, p.rank_points, p.is_pro, p.created_at;

grant select on public.top_user_stats to anon, authenticated;

commit;
