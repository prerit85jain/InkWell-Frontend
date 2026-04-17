import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { useAuth } from '../../context/AuthContext'
import { notificationAPI } from '../../services/api'

export default function Navbar() {
  const { user, isAdmin, isAuthor, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const userMenuRef = useRef(null)

  const { data: unreadData } = useQuery(
    ['unread', user?.userId],
    () => notificationAPI.getUnreadCount(user.userId).then(r => r.data),
    { enabled: !!user?.userId, retry: false, refetchInterval: 30000 }
  )

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClick = event => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname])

  const initials = user?.fullName
    ?.split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'IW'

  const handleSearch = event => {
    event.preventDefault()
    const next = search.trim()
    if (!next) return
    navigate(`/search?q=${encodeURIComponent(next)}`)
    setSearch('')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const links = [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Explore' },
    ...(isAuthenticated ? [{ to: '/notifications', label: 'Notifications' }] : []),
    ...(isAuthor ? [{ to: '/author', label: 'Author' }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ]

  const unreadCount = unreadData?.unread ?? unreadData?.count ?? 0

  return (
    <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      <div className="container">
        <div className="navbar__inner">
          <Link to="/" className="navbar__brand">
            <span className="navbar__brand-mark">IW</span>
            <span className="navbar__brand-copy">
              <strong>InkWell</strong>
              <small>Publishing platform</small>
            </span>
          </Link>

          <nav className="navbar__links">
            {links.map(link => {
              const active = link.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.to)
              return (
                <Link key={link.to} to={link.to} className={`navbar__link${active ? ' navbar__link--active' : ''}`}>
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <form onSubmit={handleSearch} className="navbar__search">
            <input
              type="search"
              placeholder="Search posts"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </form>

          <div className="navbar__actions">
            {isAuthenticated && (
              <button className="navbar__notif" onClick={() => navigate('/notifications')} aria-label="Notifications">
                Inbox
                {unreadCount > 0 && <span className="navbar__notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </button>
            )}

            {isAuthenticated ? (
              <div className="navbar__profile" ref={userMenuRef}>
                <button className="navbar__avatar" onClick={() => setUserMenuOpen(open => !open)}>
                  {user?.avatarUrl ? <img src={user.avatarUrl} alt={user.fullName} /> : initials}
                </button>

                {userMenuOpen && (
                  <div className="navbar__dropdown surface">
                    <div className="navbar__dropdown-header">
                      <strong>{user?.fullName || 'InkWell user'}</strong>
                      <span>{user?.email}</span>
                    </div>
                    <Link to={`/author/${user?.userId}`} className="navbar__dropdown-link">Profile</Link>
                    {isAuthor && <Link to="/author" className="navbar__dropdown-link">Author dashboard</Link>}
                    {isAdmin && <Link to="/admin" className="navbar__dropdown-link">Admin panel</Link>}
                    <Link to="/notifications" className="navbar__dropdown-link">Notifications</Link>
                    <button className="navbar__dropdown-link navbar__dropdown-link--danger" onClick={handleLogout}>Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--sm">Sign in</Link>
                <Link to="/register" className="btn btn--primary btn--sm">Create account</Link>
              </>
            )}

            <button className="navbar__toggle" onClick={() => setMenuOpen(open => !open)} aria-label="Toggle navigation">
              Menu
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="navbar__mobile surface">
            <form onSubmit={handleSearch}>
              <input
                className="form-input"
                placeholder="Search posts"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </form>

            <div className="navbar__mobile-links">
              {links.map(link => (
                <Link key={link.to} to={link.to} className="navbar__mobile-link">
                  {link.label}
                </Link>
              ))}

              {!isAuthenticated && (
                <>
                  <Link to="/login" className="navbar__mobile-link">Sign in</Link>
                  <Link to="/register" className="navbar__mobile-link">Create account</Link>
                </>
              )}

              {isAuthenticated && (
                <button className="navbar__mobile-link" onClick={handleLogout}>Sign out</button>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(252, 251, 247, 0.92);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        }
        .navbar--scrolled {
          box-shadow: 0 14px 38px rgba(15, 23, 42, 0.08);
        }
        .navbar__inner {
          display: grid;
          grid-template-columns: auto 1fr minmax(180px, 280px) auto;
          gap: 16px;
          align-items: center;
          min-height: 76px;
        }
        .navbar__brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--ink-900);
        }
        .navbar__brand-mark {
          width: 44px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent), var(--accent-dark));
          color: white;
          font-weight: 700;
          box-shadow: 0 12px 24px rgba(13, 148, 136, 0.28);
        }
        .navbar__brand-copy {
          display: grid;
          line-height: 1.1;
        }
        .navbar__brand-copy small {
          color: var(--ink-500);
          font-size: 12px;
        }
        .navbar__links {
          display: flex;
          gap: 6px;
          align-items: center;
        }
        .navbar__link {
          padding: 10px 14px;
          border-radius: 999px;
          color: var(--ink-600);
          font-size: 14px;
        }
        .navbar__link:hover,
        .navbar__link--active {
          background: rgba(13, 148, 136, 0.1);
          color: var(--accent-dark);
        }
        .navbar__search input {
          width: 100%;
          border: 1px solid var(--ink-200);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.9);
          padding: 11px 16px;
        }
        .navbar__actions {
          display: flex;
          align-items: center;
          justify-content: end;
          gap: 8px;
        }
        .navbar__notif {
          position: relative;
          padding: 10px 14px;
          border-radius: 999px;
          background: rgba(13, 148, 136, 0.08);
          color: var(--accent-dark);
        }
        .navbar__notif-badge {
          position: absolute;
          top: -5px;
          right: -4px;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          background: #b91c1c;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
        }
        .navbar__profile {
          position: relative;
        }
        .navbar__avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: rgba(13, 148, 136, 0.12);
          color: var(--accent-dark);
          font-weight: 700;
          overflow: hidden;
        }
        .navbar__avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .navbar__dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          min-width: 240px;
          padding: 10px;
        }
        .navbar__dropdown-header {
          display: grid;
          gap: 4px;
          padding: 10px 12px;
          color: var(--ink-500);
          font-size: 13px;
        }
        .navbar__dropdown-link {
          width: 100%;
          display: block;
          text-align: left;
          padding: 10px 12px;
          border-radius: 12px;
          color: var(--ink-700);
        }
        .navbar__dropdown-link:hover {
          background: var(--ink-50);
        }
        .navbar__dropdown-link--danger {
          color: #b91c1c;
        }
        .navbar__toggle {
          display: none;
          padding: 10px 12px;
          border-radius: 999px;
          background: var(--ink-100);
          color: var(--ink-700);
        }
        .navbar__mobile {
          display: none;
          margin-bottom: 14px;
          padding: 16px;
        }
        .navbar__mobile-links {
          display: grid;
          gap: 4px;
          margin-top: 12px;
        }
        .navbar__mobile-link {
          padding: 10px 12px;
          border-radius: 12px;
          text-align: left;
          color: var(--ink-700);
        }
        .navbar__mobile-link:hover {
          background: var(--ink-50);
        }
        @media (max-width: 980px) {
          .navbar__inner {
            grid-template-columns: auto 1fr auto;
          }
          .navbar__links,
          .navbar__search,
          .navbar__notif,
          .navbar__profile,
          .navbar__actions .btn {
            display: none;
          }
          .navbar__toggle,
          .navbar__mobile {
            display: block;
          }
        }
      `}</style>
    </header>
  )
}
