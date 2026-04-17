import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { postAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
          {icon}
        </div>
        <div>
          <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '.04em', fontWeight: 600 }}>{label}</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--ink-900)', lineHeight: 1 }}>{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function AuthorDashboard() {
  const { user } = useAuth()

  const { data: posts, isLoading } = useQuery(
    ['my-posts', user?.userId],
    () => postAPI.getByAuthor(user.userId).then(r => r.data),
    { enabled: !!user?.userId }
  )

  const published  = posts?.filter(p => p.status === 'PUBLISHED') || []
  const drafts     = posts?.filter(p => p.status === 'DRAFT') || []
  const totalViews = published.reduce((a, p) => a + (p.viewCount || 0), 0)
  const totalLikes = published.reduce((a, p) => a + (p.likesCount || 0), 0)

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>👋 Welcome back, {user?.fullName?.split(' ')[0]}!</h1>
        <p style={{ color: 'var(--ink-500)' }}>Here's an overview of your writing activity.</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '40px' }}>
        <StatCard icon="📝" label="Published"  value={published.length}          color="#eef2ff" />
        <StatCard icon="📄" label="Drafts"     value={drafts.length}             color="#f0fdf4" />
        <StatCard icon="👁" label="Total Views" value={totalViews.toLocaleString()} color="#fffbeb" />
        <StatCard icon="♥"  label="Total Likes" value={totalLikes.toLocaleString()} color="#fef2f2" />
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '36px', flexWrap: 'wrap' }}>
        <Link to="/author/posts/new" className="btn btn--primary">✏️ Write New Post</Link>
        <Link to="/author/posts"     className="btn btn--secondary">📄 Manage Posts</Link>
        <Link to="/author/media"     className="btn btn--secondary">🖼️ Media Library</Link>
      </div>

      {/* Recent posts */}
      <div className="card">
        <div className="card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1rem' }}>Recent Posts</h3>
          <Link to="/author/posts" className="btn btn--ghost btn--sm">View All →</Link>
        </div>
        <div>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner" /></div>
          ) : posts?.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ink-400)' }}>
              <p>No posts yet.</p>
              <Link to="/author/posts/new" className="btn btn--primary btn--sm" style={{ marginTop: '12px' }}>Write your first post →</Link>
            </div>
          ) : (
            posts.slice(0, 5).map((post, i) => (
              <div key={post.postId} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 24px', borderBottom: i < 4 ? '1px solid var(--ink-100)' : 'none' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {post.title}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--ink-500)', marginTop: '2px' }}>
                    {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Draft'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '16px', flexShrink: 0 }}>
                  <span style={{ fontSize: '12px', color: 'var(--ink-500)' }}>👁 {post.viewCount || 0}</span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-500)' }}>♥ {post.likesCount || 0}</span>
                </div>
                <span className={`badge ${post.status === 'PUBLISHED' ? 'badge--success' : post.status === 'DRAFT' ? 'badge--default' : 'badge--warning'}`}>
                  {post.status}
                </span>
                <Link to={`/author/posts/${post.postId}/edit`} className="btn btn--ghost btn--sm">Edit</Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
