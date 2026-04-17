import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { postAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

export default function MyPosts() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: posts, isLoading } = useQuery(
    ['my-posts', user?.userId],
    () => postAPI.getByAuthor(user.userId).then(r => r.data),
    { enabled: !!user?.userId }
  )

  const { mutate: publishPost }   = useMutation(id => postAPI.publish(id),   { onSuccess: () => { queryClient.invalidateQueries('my-posts'); toast.success('Post published!') }, onError: () => toast.error('Failed to publish') })
  const { mutate: unpublishPost } = useMutation(id => postAPI.unpublish(id), { onSuccess: () => { queryClient.invalidateQueries('my-posts'); toast.success('Post unpublished') }, onError: () => toast.error('Failed') })
  const { mutate: deletePost }    = useMutation(id => postAPI.delete(id),    { onSuccess: () => { queryClient.invalidateQueries('my-posts'); toast.success('Post deleted') }, onError: () => toast.error('Failed to delete') })

  const statusBadge = s => {
    const map = { PUBLISHED: 'badge--success', DRAFT: 'badge--default', UNPUBLISHED: 'badge--warning', ARCHIVED: 'badge--danger' }
    return <span className={`badge ${map[s] || 'badge--default'}`}>{s}</span>
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>📄 My Posts</h1>
          <p style={{ color: 'var(--ink-500)' }}>{posts?.length || 0} total posts</p>
        </div>
        <Link to="/author/posts/new" className="btn btn--primary">✏️ New Post</Link>
      </div>

      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
        ) : posts?.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--ink-400)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📝</div>
            <h3 style={{ marginBottom: '8px' }}>No posts yet</h3>
            <p>Write your first post and share it with the world.</p>
            <Link to="/author/posts/new" className="btn btn--primary" style={{ marginTop: '20px' }}>Start Writing</Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--ink-100)' }}>
                  {['Title', 'Status', 'Views', 'Likes', 'Published', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {posts.map((post, i) => (
                  <tr key={post.postId} style={{ borderBottom: i < posts.length - 1 ? '1px solid var(--ink-100)' : 'none' }}>
                    <td style={{ padding: '14px 16px', maxWidth: '300px' }}>
                      <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.title}</p>
                      <p style={{ fontSize: '12px', color: 'var(--ink-400)', marginTop: '2px' }}>📖 {post.readTimeMin} min</p>
                    </td>
                    <td style={{ padding: '14px 16px' }}>{statusBadge(post.status)}</td>
                    <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--ink-600)' }}>{(post.viewCount || 0).toLocaleString()}</td>
                    <td style={{ padding: '14px 16px', fontSize: '14px', color: 'var(--ink-600)' }}>{post.likesCount || 0}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--ink-500)', whiteSpace: 'nowrap' }}>
                      {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : '—'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <Link to={`/author/posts/${post.postId}/edit`} className="btn btn--secondary btn--sm">Edit</Link>
                        {post.status === 'DRAFT' || post.status === 'UNPUBLISHED'
                          ? <button className="btn btn--primary btn--sm" onClick={() => publishPost(post.postId)}>Publish</button>
                          : post.status === 'PUBLISHED'
                          ? <button className="btn btn--secondary btn--sm" onClick={() => unpublishPost(post.postId)}>Unpublish</button>
                          : null
                        }
                        {post.status === 'PUBLISHED' && (
                          <Link to={`/blog/${post.slug}`} className="btn btn--ghost btn--sm" target="_blank">View</Link>
                        )}
                        <Link to={`/author/posts/${post.postId}/comments`} className="btn btn--ghost btn--sm">💬</Link>
                        <button className="btn btn--danger btn--sm" onClick={() => { if (window.confirm('Delete this post?')) deletePost(post.postId) }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
