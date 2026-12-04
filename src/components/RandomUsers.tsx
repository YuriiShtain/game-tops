import { Crown, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { PublicUser } from '../lib/types'
import { Avatar } from './Avatar'
import { Modal } from './Modal'
import { ProBadge } from './ProBadge'

function twoHourlySeed(): number {
  return Math.floor(Date.now() / 7_200_000)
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
  const [seed, setSeed] = useState(twoHourlySeed)
  const [users, setUsers] = useState<PublicUser[]>([])
  const [proUsers, setProUsers] = useState<PublicUser[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([api.getTopUsers(), api.getProUsers()])
      .then(([nextUsers, nextProUsers]) => {
        if (cancelled) return
        setUsers(nextUsers)
        setProUsers(nextProUsers)
      })
      .catch(() => {
        if (!cancelled) {
          setUsers([])
          setProUsers([])
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeed((current) => {
        const next = twoHourlySeed()
        return next === current ? current : next
      })
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const proSelected = [...proUsers]
    .sort((a, b) => hash(a.id, seed) - hash(b.id, seed))
    .slice(0, 3)
  const proIds = new Set(proSelected.map((user) => user.id))
  const regularSelected = users
    .filter((user) => !proIds.has(user.id))
    .sort((a, b) => hash(a.id, seed) - hash(b.id, seed))
    .slice(0, 25)
  const proSlots: Array<PublicUser | null> = Array.from(
    { length: 3 },
    (_, index) => proSelected[index] ?? null,
  )
  const preview = [...regularSelected.slice(0, 5), ...proSelected]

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
                25 мест для пользователей с тремя и более топами и 3 места для PRO. Подборка
                обновляется каждые 2 часа.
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
                  {user.is_pro && <ProBadge />}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-line px-4 py-4 text-xs text-slate-500">
              Пока нет пользователей с тремя топами и активных PRO. Создай три топа или получи
              PRO — и ты попадёшь в подборку.
            </p>
          )}
        </div>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title="Рандомные пользователи">
        <p className="-mt-2 mb-4 text-sm text-slate-400">
          Топ 25 пользователей, сделавших 3 и более топа, плюс 3 дополнительных места для
          пользователей с PRO. Список меняется каждые 2 часа.
        </p>
        <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
          {regularSelected.map((user, index) => (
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

          <div className="flex items-center gap-2 pt-3 pb-1 text-[10px] font-bold tracking-[0.16em] text-violet-300/80 uppercase">
            <Crown size={12} />
            PRO-места
          </div>

          {proSlots.map((user, index) =>
            user ? (
              <Link
                key={user.id}
                to={`/users/${user.id}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl border border-violet-400/20 bg-violet-500/[0.04] px-3 py-2.5 transition hover:border-violet-400/40"
              >
                <span className="w-5 text-center text-[10px] font-bold text-violet-400/70">
                  {regularSelected.length + index + 1}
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
                    <ProBadge />
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {user.top_count} {user.top_count === 1 ? 'топ' : 'топов'} ·{' '}
                    {user.rank_points} очков
                  </span>
                </span>
                <span className="text-slate-600">→</span>
              </Link>
            ) : (
              <Link
                key={`pro-slot-${index}`}
                to="/pro"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl border border-dashed border-violet-400/20 bg-violet-500/[0.02] px-3 py-2.5 text-xs text-violet-300/60 transition hover:border-violet-400/40 hover:text-violet-200"
              >
                <span className="w-5 text-center text-[10px] font-bold text-violet-400/50">
                  {regularSelected.length + index + 1}
                </span>
                <span className="grid size-9 place-items-center rounded-full border border-violet-400/20 bg-violet-500/10">
                  <Crown size={14} />
                </span>
                <span className="flex-1">Свободное PRO-место</span>
                <span>Занять →</span>
              </Link>
            ),
          )}

          {regularSelected.length === 0 && proSelected.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              Пока никто не набрал три топа и нет активных PRO.
            </p>
          )}
        </div>
      </Modal>
    </>
  )
}
