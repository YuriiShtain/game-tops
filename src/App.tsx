import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminRoute } from './components/AdminRoute'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminPage } from './pages/AdminPage'
import { Catalog } from './pages/Catalog'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { NotFound } from './pages/NotFound'
import { Profile } from './pages/Profile'
import { ProPage } from './pages/ProPage'
import { PublicProfile } from './pages/PublicProfile'
import { TitlePage } from './pages/TitlePage'
import { TopListPage } from './pages/TopListPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="catalog" element={<Catalog category="game" />} />
          <Route path="movies" element={<Catalog category="movie" />} />
          <Route path="series" element={<Catalog category="series" />} />
          <Route path="anime" element={<Catalog category="anime" />} />
          <Route path="animation" element={<Catalog category="animation" />} />
          <Route path="pro" element={<ProPage />} />
          <Route path="users/:id" element={<PublicProfile />} />
          <Route path="login" element={<Login />} />
          <Route path="titles/:id" element={<TitlePage />} />
          <Route path="tops/:id" element={<TopListPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
