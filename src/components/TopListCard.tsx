import { ArrowUpRight, ListOrdered, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate, pluralize, truncate } from '../lib/format'
import type { TopListWithItems } from '../lib/types'
import { Avatar } from './Avatar'
import { Poster } from './Poster'

export function TopListCard({
  list,
  showAuthor = true,
}: {
  list: TopListWithItems
  showAuthor?: boolean
}) {
  const count = list.items.length

  return (
    <Link to={`/tops/${list.id}`} className="group block">
      <article className="panel panel-hover flex h-full flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500">
          {showAuthor && list.profile ? (
            <span className="flex min-w-0 items-center gap-2">
              <Avatar
                name={list.profile.username}
                src={list.profile.avatar_url}
                rankPoints={list.profile.rank_points}
                size="sm"
              />
              <span className="truncate text-slate-300">{list.profile.username}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <ListOrdered size={13} />
              Топ пользователя
            </span>
          )}
          <span className="shrink-0">{formatDate(list.created_at)}</span>
        </div>

        <h3 className="mt-4 line-clamp-2 font-display text-lg leading-tight font-bold text-white transition group-hover:text-acid">
          {list.title}
        </h3>
        {list.description && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">
            {truncate(list.description, 120)}
          </p>
        )}

        <div className="mt-5 flex items-end gap-2">
          {list.items.slice(0, 4).map((item, index) => (
            <div
              key={item.id}
              className="relative w-[19%] shrink-0"
              style={{ marginTop: index * 4 }}
            >
              <Poster
                src={item.title?.poster_url}
                title={item.title?.title ?? 'Тайтл'}
                className="aspect-[2/3] w-full rounded-md border border-white/5"
                eager
              />
            </div>
          ))}
          {count === 0 && (
            <div className="grid aspect-[2/3] w-[19%] place-items-center rounded-md border border-dashed border-line text-slate-700">
              <ListOrdered size={16} />
            </div>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line-soft pt-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-500">
            {!list.is_public && <Lock size={12} />}
            {count} {pluralize(count, ['тайтл', 'тайтла', 'тайтлов'])}
          </span>
          <span className="flex items-center gap-1 font-semibold text-slate-400 transition group-hover:text-acid">
            Смотреть
            <ArrowUpRight size={13} />
          </span>
        </div>
      </article>
    </Link>
  )
}
