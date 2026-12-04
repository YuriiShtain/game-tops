import { ArrowRight, Check, Crown, ExternalLink, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import { isSafeHttpUrl } from '../lib/validation'
import type { ProPageContent } from '../lib/types'

export function ProPage() {
  const { profile } = useAuth()
  const [content, setContent] = useState<ProPageContent | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    api
      .getProPage()
      .then((next) => {
        if (!cancelled) setContent(next)
      })
      .catch(() => {
        if (!cancelled) setContent(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const benefits = (content?.benefits ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const paymentUrl =
    content?.payment_url && isSafeHttpUrl(content.payment_url) ? content.payment_url : null

  if (loading) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto h-64 max-w-3xl animate-pulse rounded-3xl border border-line bg-panel/50" />
      </div>
    )
  }

  if (!content || !content.is_active) {
    return (
      <div className="container-page py-24 text-center">
        <Crown size={40} className="mx-auto text-violet-300" />
        <h1 className="mt-5 font-display text-4xl font-black text-white">PRO скоро</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          Страница готовится. Загляни позже или вернись в каталог.
        </p>
        <Link to="/" className="btn-primary mt-7 inline-flex">
          На главную
        </Link>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_-10%,rgba(139,92,246,0.3),transparent_65%)]" />
      <section className="container-page relative py-14 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-violet-300 uppercase">
            <Sparkles size={12} />
            GameTops PRO
          </span>
          <h1 className="mt-6 font-display text-5xl font-black tracking-tight text-white sm:text-6xl">
            {content.title}
          </h1>
          <p className="mt-4 text-lg text-violet-200/80">{content.subtitle}</p>
          {content.description && (
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-400">
              {content.description}
            </p>
          )}

          {profile?.is_pro && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300">
              <Check size={16} />
              PRO уже активен на твоём аккаунте
            </div>
          )}
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="panel p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <Crown size={20} className="text-violet-300" />
              Что входит
            </h2>
            {benefits.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex gap-3 text-sm text-slate-300">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-violet-500/15 text-violet-300">
                      <Check size={12} />
                    </span>
                    {benefit.replace(/^[•*-]\s*/, '')}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-slate-500">Описание преимуществ скоро появится.</p>
            )}
          </div>

          <div className="panel flex flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">
                Стоимость
              </p>
              <p className="mt-3 font-display text-2xl font-bold text-white">
                {content.price || 'Условия на странице оплаты'}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Оплата проходит на стороне платёжного сервиса. GameTops не получает и не хранит
                данные твоей карты.
              </p>
            </div>

            <div className="mt-6">
              {paymentUrl ? (
                <a
                  href={paymentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-400"
                >
                  Перейти к оплате <ExternalLink size={15} />
                </a>
              ) : (
                <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/5 px-5 py-3 text-sm font-semibold text-violet-300/70">
                  Оплата скоро появится
                </span>
              )}
              {!profile && (
                <Link
                  to="/login"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white"
                >
                  Войти в аккаунт <ArrowRight size={13} />
                </Link>
              )}
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-600">
          PRO — добровольная поддержка проекта. Статус выдаётся вручную администратором.
        </p>
      </section>
    </div>
  )
}
