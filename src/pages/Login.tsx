import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Poster } from '../components/Poster'
import { useAuth } from '../hooks/useAuth'
import { formatScore } from '../lib/format'

type Mode = 'login' | 'register'

export function Login() {
  const { user, profile, signIn, signUp, signInAsDemo, isDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const mode: Mode = searchParams.get('mode') === 'register' ? 'register' : 'login'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const requestedFrom = (location.state as { from?: string } | null)?.from
  const from =
    requestedFrom && requestedFrom.startsWith('/') && !requestedFrom.startsWith('//')
      ? requestedFrom
      : '/profile'

  if (user) return <Navigate to={from} replace />

  function switchMode(next: Mode) {
    setError(null)
    setNotice(null)
    setSearchParams(next === 'register' ? { mode: 'register' } : {}, { replace: true })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      if (mode === 'register') {
        const result = await signUp(email, password, username)
        if (result.error) {
          setError(result.error)
        } else if (result.needsConfirmation) {
          switchMode('login')
          setNotice(
            'Аккаунт создан. Подтверди email по ссылке из письма, затем войди — профиль создастся автоматически.',
          )
        } else {
          navigate(from, { replace: true })
        }
      } else {
        const result = await signIn(email, password)
        if (result.error) setError(result.error)
        else navigate(from, { replace: true })
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDemoLogin() {
    setError(null)
    setSubmitting(true)
    try {
      await signInAsDemo()
      navigate('/profile', { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-page py-10 lg:py-16">
      <div className="grid overflow-hidden rounded-[28px] border border-line bg-panel/50 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden min-h-[720px] overflow-hidden border-r border-line p-10 lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[radial-gradient(700px_500px_at_20%_10%,rgba(139,92,246,0.22),transparent_65%),radial-gradient(600px_420px_at_90%_90%,rgba(199,244,100,0.12),transparent_60%)]" />
          <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:48px_48px]" />

          <div className="relative z-10">
            <p className="eyebrow">
              <Gamepad2 size={13} />
              GameTops account
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[0.92] font-black tracking-[-0.03em] text-white xl:text-6xl">
              ТВОЙ ВКУС
              <br />
              ИМЕЕТ <span className="text-acid">ВЕС.</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-400">
              Оценивай игры, фильмы, сериалы и аниме, собирай личные топы и
              смотри, что выбирают люди с похожим вкусом. Без рекламных
              алгоритмов — только оценки и аргументы.
            </p>
          </div>

          <div className="relative z-10 mt-auto">
            <div className="flex items-end gap-4">
              <div className="w-[31%] rotate-[-5deg]">
                <Poster
                  src="/posters/elden-ring.svg"
                  title="Elden Ring"
                  className="aspect-[2/3] rounded-2xl border border-white/10 shadow-2xl"
                />
              </div>
              <div className="w-[36%] -translate-y-4">
                <Poster
                  src="/posters/witcher-3.svg"
                  title="The Witcher 3"
                  className="aspect-[2/3] rounded-2xl border border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)]"
                />
              </div>
              <div className="w-[31%] rotate-[5deg]">
                <Poster
                  src="/posters/disco-elysium.svg"
                  title="Disco Elysium"
                  className="aspect-[2/3] rounded-2xl border border-white/10 shadow-2xl"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
              <Avatar name="PlayerOne" rankPoints={12} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">PlayerOne</p>
                <p className="mt-0.5 text-xs text-slate-400">Критик · 12 очков ранга</p>
              </div>
              <div className="ml-auto rounded-xl bg-acid px-3 py-2 text-center text-ink">
                <p className="font-display text-lg leading-none font-black">
                  {formatScore(9.5)}
                </p>
                <p className="text-[9px] font-bold tracking-wide">СРЕДНИЙ БАЛЛ</p>
              </div>
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white/[0.07] text-white'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white/[0.07] text-white'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Регистрация
              </button>
            </div>

            <h2 className="mt-8 font-display text-3xl font-black text-white">
              {mode === 'login' ? 'С возвращением' : 'Создай игровой профиль'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {mode === 'login'
                ? 'Войди, чтобы оценивать игры, кино и аниме, вести топы и прокачивать ранг.'
                : 'Пара полей — и можно собирать свою библиотеку.'}
            </p>

            {isDemo && (
              <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-3.5">
                <p className="text-xs leading-relaxed text-violet-200/80">
                  <strong className="text-violet-200">Демо-режим.</strong> Supabase
                  ещё не подключён: аккаунты и оценки хранятся локально. Пароль
                  проверяется только в боевом режиме.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="username" className="label">
                    Никнейм
                  </label>
                  <div className="relative">
                    <UserRound
                      size={17}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      id="username"
                      type="text"
                      required
                      minLength={2}
                      maxLength={15}
                      autoComplete="nickname"
                      className="input pl-10"
                      placeholder="PlayerOne"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="label">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="input pl-10"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="label">
                  Пароль
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="input pr-11 pl-10"
                    placeholder="Минимум 6 символов"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:text-slate-200"
                    aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3.5 py-3 text-sm text-red-300"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p
                  role="status"
                  className="flex gap-2 rounded-xl border border-lime-300/20 bg-lime-300/[0.06] px-3.5 py-3 text-sm text-lime-200"
                >
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3"
              >
                {submitting ? (
                  'Подожди…'
                ) : (
                  <>
                    {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {isDemo && (
              <div className="mt-6 border-t border-line pt-6">
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={submitting}
                  className="btn-secondary w-full"
                >
                  <Sparkles size={16} className="text-acid" />
                  Войти как PlayerOne
                </button>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-600">
                  Демо-профиль: 4 оценки, личный топ и ранг «Критик».
                </p>
              </div>
            )}

            <p className="mt-8 text-center text-xs text-slate-500">
              {mode === 'login' ? 'Ещё нет аккаунта? ' : 'Уже есть аккаунт? '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-semibold text-acid hover:underline"
              >
                {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </p>

            <p className="mt-4 text-center text-[10px] leading-relaxed text-slate-600">
              Продолжая, ты соглашаешься с правилами проекта. Это учебный MVP —
              не продакшн-сервис с платежами и персональными данными.
            </p>

            {profile && (
              <p className="mt-4 text-center text-[11px] text-slate-500">
                Ты уже вошёл как {profile.username}.{' '}
                <Link to="/profile" className="text-acid">
                  Открыть профиль
                </Link>
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
