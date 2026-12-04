import { Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { PublicUser } from '../lib/types'
import { Avatar } from './Avatar'
import { Modal } from './Modal'
import { ProBadge } from './ProBadge'

function hourlySeed(): number {
  return Math.floor(Date.now() / 3_600_000)
}

function hash(value: string, seed: number): number {
  let result = seed | 0
  for (let index = 0; index < value.length; index += 1) {
    result = Math.imul(result ^ value.charCodeAt(index), 0x5bd1e995)
    result ^= result >>> 15
  }
  return result >>> 0
}

export function RandomUsers() {
  const [seed, setSeed] = useState(hourlySeed)
  const [users, setUsers] = useState<PublicUser[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .getTopUsers()
      .then((next) => {
        if (!cancelled) setUsers(next)
      })
      .catch(() => {
        if (!cancelled) setUsers([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeed((current) => {
        const next = hourlySeed()
        return next === current ? current : next
      })
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const selected = [...users]
    .sort((a, b) => hash(a.id, seed) - hash(b.id, seed))
    .slice(0, 25)
  const preview = selected.slice(0, 8)

  return (
    <>
      <section className="container-page pt-10">
        <div className="panel relative overflow-hidden p-5 sm:p-6">
          <div className="pointer-events-none absolute -top-16 right-0 size-48 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">
                <Users size={12} />
                Рандомные пользователи
              </p>
              <p className="mt-2 text-xs text-muted">
                Активные участники с тремя и более топами. Подборка обновляется каждый час.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="text-xs font-semibold text-violet-300 transition hover:text-violet-200"
            >
              Показать всех
            </button>
          </div>

          {preview.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {preview.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setOpen(true)}
                  className="group flex items-center gap-2 rounded-full border border-line bg-ink/50 py-1 pr-3 pl-1 transition hover:border-violet-400/40"
                  title={`${user.username} · ${user.top_count} топов`}
                >
                  <Avatar
                    name={user.username}
                    src={user.avatar_url}
                    rankPoints={user.rank_points}
                    size="sm"
                  />
                  <span className="max-w-28 truncate text-xs text-slate-300 group-hover:text-white">
                    {user.username}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-line px-4 py-4 text-xs text-slate-500">
              Пока нет пользователей с тремя топами. Создай три топа — и ты попадёшь в подборку.
            </p>
          )}
        </div>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title="Рандомные пользователи">
        <p className="-mt-2 mb-4 text-sm text-slate-400">
          Топ 25 пользователей, сделавших 3 и более топа. Список меняется каждый час.
        </p>
        <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
          {selected.map((user, index) => (
            <Link
              key={user.id}
              to={`/users/${user.id}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl border border-line-soft bg-ink/40 px-3 py-2.5 transition hover:border-violet-400/30 hover:bg-violet-500/[0.04]"
            >
              <span className="w-5 text-center text-[10px] font-bold text-slate-600">
                {index + 1}
              </span>
              <Avatar
                name={user.username}
                src={user.avatar_url}
                rankPoints={user.rank_points}
                size="md"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  {user.username}
                  {user.is_pro && <ProBadge />}
                </span>
                <span className="text-[11px] text-slate-500">
                  {user.top_count} {user.top_count === 1 ? 'топ' : 'топов'} ·{' '}
                  {user.rank_points} очков
                </span>
              </span>
              <span className="text-slate-600">→</span>
            </Link>
          ))}
          {selected.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              Пока никто не набрал три топа.
            </p>
          )}
        </div>
      </Modal>
    </>
  )
}
