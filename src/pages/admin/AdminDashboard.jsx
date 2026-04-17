import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { authAPI, postAPI, newsletterAPI } from '../../services/api'

function StatCard({ icon, label, value, to, color }) {
  return (
    <Link to={to} className="card" style={{ padding: '28px', textDecoration: 'none', display: 'block', transition: 'transform .2s' }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-md)', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '4px' }}>{label}</p>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--ink-900)', lineHeight: 1 }}>{value ?? '—'}</p>
        </div>
      </div>
    </Link>
  )
}

export default function AdminDashboard() {
  const { data: users }   = useQuery('admin-users',    () => authAPI.getAllUsers().then(r => r.data))
  const { data: posts }   = useQuery('admin-posts-all',() => postAPI.getPublished(0, 1).then(r => r.data))
  const { data: subCount} = useQuery('admin-sub-count',() => newsletterAPI.getCount().then(r => r.data))

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>⚙️ Admin Dashboard</h1>
        <p style={{ color: 'var(--ink-500)' }}>Platform overview and quick actions.</p>
      </div>

      <div className="grid-4" style={{ marginBottom: '40px' }}>
        <StatCard icon="👥" label="Total Users"       value={users?.length}                     to="/admin/users"      color="#eef2ff" />
        <StatCard icon="📄" label="Published Posts"   value={posts?.totalElements}              to="/admin/posts"      color="#f0fdf4" />
        <StatCard icon="📧" label="Active Subscribers" value={subCount?.active}                 to="/admin/newsletter" color="#fffbeb" />
        <StatCard icon="💬" label="Total Subscribers" value={subCount?.total}                   to="/admin/newsletter" color="#fef2f2" />
      </div>

      {/* Quick nav */}
      <div className="grid-2" style={{ gap: '20px' }}>
        {[
          { to: '/admin/users',      icon: '👥', title: 'Manage Users',       desc: 'View, suspend, change roles' },
          { to: '/admin/posts',      icon: '📄', title: 'Manage Posts',       desc: 'Feature, delete, moderate posts' },
          { to: '/admin/categories', icon: '📂', title: 'Categories & Tags',  desc: 'Manage taxonomy' },
          { to: '/admin/comments',   icon: '💬', title: 'Comments',           desc: 'Moderate pending comments' },
          { to: '/admin/newsletter', icon: '📧', title: 'Newsletter',         desc: 'Subscribers and campaigns' },
          { to: '/admin/media',      icon: '🖼️', title: 'Media Library',      desc: 'View all uploaded files' },
          { to: '/admin/analytics',  icon: '📈', title: 'Analytics',         desc: 'Platform stats and insights' },
        ].map(item => (
          <Link key={item.to} to={item.to} className="card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ fontSize: '1.8rem', flexShrink: 0 }}>{item.icon}</div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '15px', color: 'var(--ink-900)', marginBottom: '2px' }}>{item.title}</p>
              <p style={{ fontSize: '13px', color: 'var(--ink-500)' }}>{item.desc}</p>
            </div>
            <span style={{ marginLeft: 'auto', color: 'var(--ink-300)', fontSize: '18px' }}>→</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
