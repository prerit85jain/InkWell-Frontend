import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { useAuth } from '../../context/AuthContext'

// ── Public layout (reader-facing) ────────────────────────────
export default function PublicLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

// ── Author dashboard sidebar layout ──────────────────────────
export function AuthorLayout() {
  const { user } = useAuth()
  const location = useLocation()

  const navItems = [
    { to: '/author',               label: '📊 Dashboard',  exact: true },
    { to: '/author/posts',         label: '📝 My Posts' },
    { to: '/author/posts/new',     label: '✏️ New Post' },
    { to: '/author/media',         label: '🖼️ Media Library' },
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="dashboard-sidebar__header">
            <div className="avatar avatar--md" style={{background:'var(--accent-bg)',color:'var(--accent)'}}>
              {user?.avatarUrl
                ? <img src={user.avatarUrl} alt="" style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}}/>
                : (user?.fullName?.split(' ').map(n=>n[0]).join('').slice(0,2) || 'A')}
            </div>
            <div>
              <p className="dashboard-sidebar__name">{user?.fullName}</p>
              <span className="badge badge--primary" style={{fontSize:'11px'}}>Author</span>
            </div>
          </div>
          <nav className="dashboard-sidebar__nav">
            {navItems.map(item => {
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to) && item.to !== '/author'
              return (
                <Link key={item.to} to={item.to}
                  className={`dashboard-sidebar__link${active ? ' dashboard-sidebar__link--active' : ''}`}>
                  {item.label}
                </Link>
              )
            })}
            <div className="divider" />
            <Link to="/" className="dashboard-sidebar__link">← Back to Blog</Link>
          </nav>
        </aside>
        <main className="dashboard-main page-enter">
          <Outlet />
        </main>
      </div>
      <style>{dashboardStyles}</style>
    </div>
  )
}

// ── Admin panel sidebar layout ────────────────────────────────
export function AdminLayout() {
  const { user } = useAuth()
  const location = useLocation()

  const navItems = [
    { to: '/admin',              label: '🏠 Dashboard',    exact: true },
    { to: '/admin/users',        label: '👥 Users' },
    { to: '/admin/posts',        label: '📄 Posts' },
    { to: '/admin/categories',   label: '📂 Categories' },
    { to: '/admin/comments',     label: '💬 Comments' },
    { to: '/admin/newsletter',   label: '📧 Newsletter' },
    { to: '/admin/media',        label: '🖼️ Media' },
    { to: '/admin/analytics',    label: '📈 Analytics' },
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar dashboard-sidebar--admin">
          <div className="dashboard-sidebar__header">
            <div className="avatar avatar--md" style={{background:'#fef3c7',color:'#b45309'}}>
              ⚙️
            </div>
            <div>
              <p className="dashboard-sidebar__name">Admin Panel</p>
              <p style={{fontSize:'12px',color:'var(--ink-500)'}}>{user?.fullName}</p>
            </div>
          </div>
          <nav className="dashboard-sidebar__nav">
            {navItems.map(item => {
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to) && item.to !== '/admin'
              return (
                <Link key={item.to} to={item.to}
                  className={`dashboard-sidebar__link${active ? ' dashboard-sidebar__link--active' : ''}`}>
                  {item.label}
                </Link>
              )
            })}
            <div className="divider" />
            <Link to="/" className="dashboard-sidebar__link">← Back to Blog</Link>
          </nav>
        </aside>
        <main className="dashboard-main page-enter">
          <Outlet />
        </main>
      </div>
      <style>{dashboardStyles}</style>
    </div>
  )
}

const dashboardStyles = `
  .dashboard-layout {
    display: flex;
    flex: 1;
    min-height: calc(100vh - 64px);
  }
  .dashboard-sidebar {
    width: 260px;
    flex-shrink: 0;
    background: #fff;
    border-right: 1px solid var(--ink-200);
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 64px;
    height: calc(100vh - 64px);
    overflow-y: auto;
  }
  .dashboard-sidebar--admin { border-right-color: var(--ink-200); }
  .dashboard-sidebar__header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 24px 20px 20px;
    border-bottom: 1px solid var(--ink-100);
  }
  .dashboard-sidebar__name {
    font-weight: 600;
    font-size: 14px;
    color: var(--ink-900);
    line-height: 1.3;
  }
  .dashboard-sidebar__nav {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dashboard-sidebar__link {
    display: block;
    padding: 10px 14px;
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
    color: var(--ink-600);
    transition: all var(--transition);
  }
  .dashboard-sidebar__link:hover {
    background: var(--ink-100);
    color: var(--ink-900);
  }
  .dashboard-sidebar__link--active {
    background: var(--accent-bg);
    color: var(--accent-dark);
    font-weight: 600;
  }
  .dashboard-main {
    flex: 1;
    padding: 32px;
    background: var(--ink-50);
    overflow-y: auto;
  }
  @media (max-width: 768px) {
    .dashboard-sidebar { display: none; }
    .dashboard-main { padding: 20px 16px; }
  }
`
