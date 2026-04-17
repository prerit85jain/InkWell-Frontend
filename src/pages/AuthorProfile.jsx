import { useParams, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { authAPI, postAPI } from '../services/api'
import PostCard from '../components/blog/PostCard'

export default function AuthorProfile() {
  const { id } = useParams()

  const { data: author, isLoading: authorLoading } = useQuery(
    ['author', id],
    () => authAPI.getProfile(id).then(r => r.data)
  )

  const { data: posts, isLoading: postsLoading } = useQuery(
    ['author-posts', id],
    () => postAPI.getByAuthor(id).then(r => r.data)
  )

  const initials = author?.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'A'
  const publishedPosts = posts?.filter(p => p.status === 'PUBLISHED') || []

  if (authorLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
      <div className="spinner spinner--lg" />
    </div>
  )

  return (
    <div className="page-enter">
      {/* Profile header */}
      <div style={{ background: 'linear-gradient(135deg,#f0f4ff,#fdf4ff)', borderBottom: '1px solid var(--ink-200)', padding: '64px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="avatar avatar--xl" style={{ margin: '0 auto 20px', background: 'var(--accent-bg)', color: 'var(--accent)', fontSize: '2.5rem' }}>
            {author?.avatarUrl
              ? <img src={author.avatarUrl} alt={author.fullName} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              : initials
            }
          </div>
          <h1 style={{ marginBottom: '8px' }}>{author?.fullName || `Author #${id}`}</h1>
          <p style={{ color: 'var(--ink-500)', marginBottom: '12px' }}>@{author?.username}</p>
          {author?.bio && (
            <p style={{ color: 'var(--ink-600)', maxWidth: '520px', margin: '0 auto 20px', lineHeight: 1.7 }}>
              {author.bio}
            </p>
          )}
          <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--ink-900)' }}>{publishedPosts.length}</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Posts</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--ink-900)' }}>
                {publishedPosts.reduce((a, p) => a + (p.viewCount || 0), 0).toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Total Views</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--ink-900)' }}>
                {publishedPosts.reduce((a, p) => a + (p.likesCount || 0), 0).toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Likes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div className="container" style={{ padding: '48px 24px' }}>
        <h2 style={{ marginBottom: '32px' }}>Published Posts</h2>
        {postsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner spinner--lg" />
          </div>
        ) : publishedPosts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--ink-400)' }}>
            <p>No published posts yet.</p>
          </div>
        ) : (
          <div className="grid-3">
            {publishedPosts.map(post => <PostCard key={post.postId} post={post} />)}
          </div>
        )}
      </div>
    </div>
  )
}
