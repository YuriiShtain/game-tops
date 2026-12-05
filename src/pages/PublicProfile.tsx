import { ArrowLeft, CalendarDays, Trophy, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { ProBadge } from '../components/ProBadge'
import { RankBadge } from '../components/RankBadge'
import { TopListCard } from '../components/TopListCard'
import { UserBadges } from '../components/UserBadges'
import { api } from '../lib/api'
import { formatDate } from '../lib/format'
import { isSafeHttpUrl } from '../lib/validation'
import type { Profile, TopListWithItems } from '../lib/types'

export function PublicProfile() {
  const { id } = useParams<{ id: string }>()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [lists, setLists] = useState<TopListWithItems[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    Promise.all([api.getPublicProfile(id), api.getPublicTopListsByUser(id)])
      .then(([nextProfile, nextLists]) => {
        if (cancelled) return
        setProfile(nextProfile)
        setLists(nextLists)
      })
      .catch(() => {
        if (!cancelled) setProfile(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto h-56 max-w-3xl animate-pulse rounded-3xl border border-line bg-panel/50" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="container-page py-24 text-center">
        <Users size={40} className="mx-auto text-slate-600" />
        <h1 className="mt-5 font-display text-3xl font-black text-white">Пользователь не найден</h1>
        <Link to="/" className="btn-primary mt-6 inline-flex">
          На главную
        </Link>
      </div>
    )
  }

  const customBanner =
    profile.banner_url && isSafeHttpUrl(profile.banner_url) ? profile.banner_url : null

  return (
    <div className="container-page py-10 lg:py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-white"
      >
        <ArrowLeft size={14} />
        На главную
      </Link>

      <div className="panel mt-5 overflow-hidden">
        <div className="relative h-32 overflow-hidden sm:h-44">
          <div className="absolute inset-0 bg-[radial-gradient(500px_180px_at_20%_0%,rgba(139,92,246,0.28),transparent_70%),linear-gradient(120deg,rgba(199,244,100,0.06),transparent)]" />
          {customBanner && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${customBanner}")` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent" />
        </div>
        <div className="-mt-12 flex flex-col gap-5 p-6 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <Avatar
              name={profile.username}
              src={profile.avatar_url}
              rankPoints={profile.rank_points}
              size="lg"
            />
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="flex flex-wrap items-center gap-2 font-display text-3xl font-black text-white">
                  {profile.username}
                  <UserBadges ids={profile.badge_ids} />
                </h1>
                {profile.is_pro && <ProBadge />}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <RankBadge points={profile.rank_points} showPoints />
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={12} />
                  с {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="rounded-xl border border-line bg-ink/40 px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-white">{lists.length}</p>
              <p className="text-[10px] text-slate-500">топов</p>
            </div>
            <div className="rounded-xl border border-line bg-ink/40 px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-white">{profile.rank_points}</p>
              <p className="text-[10px] text-slate-500">очков</p>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Trophy size={18} className="text-acid" />
          <h2 className="font-display text-xl font-bold text-white">Публичные топы</h2>
        </div>

        {lists.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lists.map((list) => (
              <TopListCard key={list.id} list={list} />
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              title="Публичных топов пока нет"
              description="Пользователь ещё не опубликовал ни одного топа."
            />
          </div>
        )}
      </section>
    </div>
  )
}
