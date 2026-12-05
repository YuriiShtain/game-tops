import {
  ArrowUpRight,
  Crown,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  ShieldAlert,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useActivityTime } from '../hooks/useActivityTime'
import { useAuth } from '../hooks/useAuth'
import { Avatar } from './Avatar'
import { Logo } from './Logo'
import { UserBadges } from './UserBadges'
import { Toaster } from './Toaster'
import { ScrollToTop } from './ScrollToTop'

const navItems = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Игры', end: false },
  { to: '/movies', label: 'Фильмы', end: false },
  { to: '/series', label: 'Сериалы', end: false },
  { to: '/anime', label: 'Аниме', end: false },
  { to: '/animation', label: 'Мультфильмы', end: false },
]

function navClass({ isActive }: { isActive: boolean }): string {
  return `relative rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/[0.06] text-white' : 'text-slate-400 hover:text-white'
  }`
}

export function Layout() {
  const { user, profile, loading, isDemo, signOut } = useAuth()
  useActivityTime(user?.id)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl">
        <div className="container-page flex h-[70px] items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <Logo />
            <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  {item.label}
                </NavLink>
              ))}
              {user && (
                <NavLink to="/profile" className={navClass}>
                  Профиль
                </NavLink>
              )}
              {profile?.role === 'admin' && (
                <NavLink to="/admin" className={navClass}>
                  Админка
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/pro"
              className="hidden items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-bold tracking-wide text-violet-200 transition hover:border-violet-300/50 hover:bg-violet-500/20 sm:inline-flex"
            >
              <Crown size={14} />
              PRO
            </Link>
            {isDemo && (
              <span
                className="hidden rounded-md border border-violet-400/25 bg-violet-400/10 px-2 py-1 text-[9px] font-bold tracking-[0.18em] text-violet-300 sm:inline-flex"
                title="Данные хранятся в браузере. Подключи Supabase через .env.local"
              >
                DEMO
              </span>
            )}

            {loading ? (
              <div className="skeleton size-9 rounded-full" />
            ) : user && profile ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/profile"
                  className="group flex items-center gap-2 rounded-xl border border-line bg-panel-2/70 py-1.5 pr-3 pl-1.5 transition hover:border-slate-500/50"
                >
                  <Avatar
                    name={profile.username}
                    src={profile.avatar_url}
                    rankPoints={profile.rank_points}
                    size="sm"
                  />
                  <span className="flex max-w-32 truncate text-xs font-semibold text-slate-200 group-hover:text-white">
                    {profile.username}
                    {profile.is_pro && (
                      <Crown size={12} className="ml-1 shrink-0 text-violet-300" />
                    )}
                  </span>
                  <UserBadges ids={profile.badge_ids} />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn-ghost size-9 p-0"
                  title="Выйти"
                  aria-label="Выйти из аккаунта"
                >
                  <LogOut size={17} />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="btn-ghost">
                  <LogIn size={16} />
                  Войти
                </Link>
                <Link to="/login?mode=register" className="btn-primary">
                  <Sparkles size={15} />
                  Создать аккаунт
                </Link>
              </div>
            )}

            <button
              type="button"
              className="btn-secondary size-9 p-0 xl:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-white/[0.06] bg-ink/95 xl:hidden">
            <div className="container-page flex flex-col gap-1 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
                      isActive ? 'bg-white/[0.06] text-white' : 'text-slate-400'
                    }`
                  }
                >
                  <LayoutGrid size={17} />
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/pro"
                className="flex items-center gap-3 rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-3 text-sm font-semibold text-violet-200"
              >
                <Crown size={17} />
                GameTops PRO
              </NavLink>
              {user && profile ? (
                <>
                  <NavLink
                    to="/profile"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300"
                  >
                    <Avatar
                      name={profile.username}
                      src={profile.avatar_url}
                      rankPoints={profile.rank_points}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1 truncate">{profile.username}</span>
                    <span className="text-[10px] text-slate-500">профиль</span>
                  </NavLink>
                  {profile.role === 'admin' && (
                    <NavLink
                      to="/admin"
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-emerald-300"
                    >
                      <LayoutGrid size={17} />
                      Админ-панель
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-300"
                  >
                    <LogOut size={17} />
                    Выйти
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-secondary">
                    <LogIn size={16} />
                    Войти
                  </Link>
                  <Link to="/login?mode=register" className="btn-primary">
                    <UserRound size={16} />
                    Регистрация
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {profile?.is_blocked && (
        <div className="border-b border-red-400/20 bg-red-500/10">
          <div className="container-page flex items-center gap-2 py-2.5 text-xs text-red-200">
            <ShieldAlert size={15} />
            Аккаунт заблокирован. Оценки, комментарии и топы недоступны.
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-white/[0.06] bg-ink-soft/60">
        <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Каталог игр, фильмов, сериалов, аниме и мультфильмов. Честные оценки,
              личные топы и сообщество, которое смотрит и играет так же внимательно, как ты.
            </p>
            <p className="mt-5 text-[11px] text-slate-600">
              {isDemo
                ? 'Демо-режим: данные хранятся только в этом браузере.'
                : 'Данные синхронизированы с Supabase.'}
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-bold tracking-[0.18em] text-slate-400 uppercase">
              Разделы
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link to="/catalog" className="transition hover:text-white">
                  Игры
                </Link>
              </li>
              <li>
                <Link to="/movies" className="transition hover:text-white">
                  Фильмы
                </Link>
              </li>
              <li>
                <Link to="/series" className="transition hover:text-white">
                  Сериалы
                </Link>
              </li>
              <li>
                <Link to="/anime" className="transition hover:text-white">
                  Аниме
                </Link>
              </li>
              <li>
                <Link to="/animation" className="transition hover:text-white">
                  Мультфильмы
                </Link>
              </li>
              <li>
                <Link to="/pro" className="inline-flex items-center gap-1 text-violet-300 transition hover:text-violet-200">
                  <Crown size={12} />
                  PRO
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-white">
                  Мой профиль
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Вход и регистрация
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold tracking-[0.18em] text-slate-400 uppercase">
              Проект
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <a
                  href="https://rawg.io/apidocs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  RAWG API <ArrowUpRight size={12} />
                </a>
              </li>
              <li>
                <a
                  href="https://supabase.com/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  Supabase <ArrowUpRight size={12} />
                </a>
              </li>
              <li className="text-slate-600">© 2026 GameTops</li>
            </ul>
          </div>
        </div>
      </footer>

      <Toaster />
    </div>
  )
}
