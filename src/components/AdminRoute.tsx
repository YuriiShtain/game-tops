import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from './PageLoader'
import { useAuth } from '../hooks/useAuth'
import { EmptyState } from './EmptyState'
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export function AdminRoute() {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader label="Проверяем права" />
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }
  if (!profile) return <PageLoader label="Загружаем профиль" />
  if (profile.role !== 'admin') {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Доступ только для администраторов"
          description="Эта страница доступна только команде GameTops. Если тебе нужен доступ, попроси администратора выдать роль."
          icon={<ShieldAlert size={24} />}
          action={
            <Link to="/" className="btn-primary">
              На главную
            </Link>
          }
        />
      </div>
    )
  }
  return <Outlet />
}
