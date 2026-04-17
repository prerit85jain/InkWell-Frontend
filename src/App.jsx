import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import PublicLayout, { AdminLayout, AuthorLayout } from './components/layout/PublicLayout'

import HomePage from './pages/HomePage'
import PostPage from './pages/PostPage'
import CategoryPage, { TagPage } from './pages/CategoryPage'
import SearchPage from './pages/SearchPage'
import AuthorProfile from './pages/AuthorProfile'
import NotificationsPage from './pages/NotificationsPage'
import { ConfirmPage, LoginPage, RegisterPage } from './pages/auth/LoginPage'

import AuthorDashboard from './pages/author/AuthorDashboard'
import MyPosts from './pages/author/MyPosts'
import PostEditor from './pages/author/PostEditor'
import MyMedia from './pages/author/MyMedia'
import PostComments from './pages/author/PostComments'

import AdminDashboard from './pages/admin/AdminDashboard'
import ManageUsers from './pages/admin/ManageUsers'
import ManagePosts from './pages/admin/ManagePosts'
import ManageCategories from './pages/admin/ManageCategories'
import ManageComments from './pages/admin/ManageComments'
import ManageNewsletter from './pages/admin/ManageNewsletter'
import ManageMedia from './pages/admin/ManageMedia'
import Analytics from './pages/admin/Analytics'

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return children
}

function RequireAuthor({ children }) {
  const { isAuthenticated, isAuthor } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (!isAuthor) {
    return <Navigate to="/" replace />
  }
  return children
}

function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />
  }
  return children
}

function RedirectIfAuth({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="blog/:slug" element={<PostPage />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="tag/:slug" element={<TagPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="author/:id" element={<AuthorProfile />} />
        <Route
          path="notifications"
          element={<RequireAuth><NotificationsPage /></RequireAuth>}
        />
        <Route path="newsletter/confirm" element={<ConfirmPage />} />
        <Route path="newsletter/unsubscribe" element={<ConfirmPage />} />
      </Route>

      <Route path="login" element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
      <Route path="register" element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />

      <Route path="author" element={<RequireAuthor><AuthorLayout /></RequireAuthor>}>
        <Route index element={<AuthorDashboard />} />
        <Route path="posts" element={<MyPosts />} />
        <Route path="posts/new" element={<PostEditor />} />
        <Route path="posts/:id/edit" element={<PostEditor />} />
        <Route path="posts/:id/comments" element={<PostComments />} />
        <Route path="media" element={<MyMedia />} />
      </Route>

      <Route path="admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="posts" element={<ManagePosts />} />
        <Route path="categories" element={<ManageCategories />} />
        <Route path="comments" element={<ManageComments />} />
        <Route path="newsletter" element={<ManageNewsletter />} />
        <Route path="media" element={<ManageMedia />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
