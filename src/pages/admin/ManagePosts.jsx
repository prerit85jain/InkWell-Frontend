import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { postAPI, commentAPI, categoryAPI } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'
import { useState } from 'react'
import { Link } from 'react-router-dom'

// ── ManagePosts ───────────────────────────────────────────────
export function ManagePosts() {
  const queryClient = useQueryClient()
  const { data: postsData, isLoading } = useQuery(
    'admin-posts',
    () => postAPI.getPublished(0, 100).then(r => r.data)
  )
  const posts = postsData?.content || []

  const { mutate: feature }  = useMutation(({ id, v }) => postAPI.feature(id, v), { onSuccess: () => { queryClient.invalidateQueries('admin-posts'); toast.success('Updated') } })
  const { mutate: delPost }  = useMutation(id => postAPI.delete(id),               { onSuccess: () => { queryClient.invalidateQueries('admin-posts'); toast.success('Post deleted') } })

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>📄 Manage Posts</h1>
      <div className="card">
        {isLoading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--ink-100)' }}>
                  {['Title', 'Author', 'Views', 'Likes', 'Featured', 'Published', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {posts.map((p, i) => (
                  <tr key={p.postId} style={{ borderBottom: i < posts.length - 1 ? '1px solid var(--ink-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', maxWidth: '260px' }}>
                      <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</p>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--ink-500)' }}>#{p.authorId}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px' }}>{(p.viewCount || 0).toLocaleString()}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px' }}>{p.likesCount || 0}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`badge ${p.isFeatured ? 'badge--warning' : 'badge--default'}`}>{p.isFeatured ? '⭐ Yes' : 'No'}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--ink-400)', whiteSpace: 'nowrap' }}>
                      {p.publishedAt ? formatDistanceToNow(new Date(p.publishedAt), { addSuffix: true }) : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className={`btn btn--sm ${p.isFeatured ? 'btn--secondary' : 'btn--primary'}`}
                          onClick={() => feature({ id: p.postId, v: !p.isFeatured })}>
                          {p.isFeatured ? 'Unfeature' : '⭐ Feature'}
                        </button>
                        <Link to={`/blog/${p.slug}`} className="btn btn--ghost btn--sm" target="_blank">View</Link>
                        <button className="btn btn--danger btn--sm" onClick={() => { if (window.confirm('Delete?')) delPost(p.postId) }}>Delete</button>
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

// ── ManageComments ────────────────────────────────────────────
export function ManageComments() {
  const queryClient = useQueryClient()
  const { data: comments, isLoading } = useQuery('admin-pending-comments', () => commentAPI.getAllPending().then(r => r.data))

  const { mutate: approve } = useMutation(id => commentAPI.approve(id), { onSuccess: () => { queryClient.invalidateQueries('admin-pending-comments'); toast.success('Approved') } })
  const { mutate: reject  } = useMutation(id => commentAPI.reject(id),  { onSuccess: () => { queryClient.invalidateQueries('admin-pending-comments'); toast.success('Rejected') } })
  const { mutate: del     } = useMutation(id => commentAPI.delete(id),  { onSuccess: () => { queryClient.invalidateQueries('admin-pending-comments'); toast.success('Deleted') } })

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>💬 Manage Comments</h1>
      <div className="card">
        {isLoading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
          : comments?.length === 0
          ? <div style={{ padding: '60px', textAlign: 'center', color: 'var(--ink-400)' }}>🎉 No pending comments!</div>
          : comments.map((c, i) => (
            <div key={c.commentId} style={{ padding: '16px 24px', borderBottom: i < comments.length - 1 ? '1px solid var(--ink-100)' : 'none', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>User #{c.authorId}</span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-400)' }}>Post #{c.postId}</span>
                  <span className={`badge ${c.status === 'APPROVED' ? 'badge--success' : c.status === 'PENDING' ? 'badge--warning' : 'badge--danger'}`}>{c.status}</span>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--ink-700)', lineHeight: 1.6 }}>{c.content}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                {c.status !== 'APPROVED'  && <button className="btn btn--primary btn--sm" onClick={() => approve(c.commentId)}>✓ Approve</button>}
                {c.status !== 'REJECTED'  && <button className="btn btn--secondary btn--sm" onClick={() => reject(c.commentId)}>✗ Reject</button>}
                <button className="btn btn--danger btn--sm" onClick={() => del(c.commentId)}>Delete</button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}

// ── ManageCategories ──────────────────────────────────────────
export function ManageCategories() {
  const queryClient = useQueryClient()
  const [newCat, setNewCat] = useState({ name: '', description: '' })
  const [newTag, setNewTag] = useState('')

  const { data: categories } = useQuery('admin-categories', () => categoryAPI.getAll().then(r => r.data))
  const { data: tags }       = useQuery('admin-tags',       () => categoryAPI.getAllTags().then(r => r.data))

  const { mutate: createCat } = useMutation(() => categoryAPI.create(newCat), { onSuccess: () => { queryClient.invalidateQueries('admin-categories'); setNewCat({ name: '', description: '' }); toast.success('Category created') } })
  const { mutate: deleteCat } = useMutation(id => categoryAPI.delete(id),     { onSuccess: () => { queryClient.invalidateQueries('admin-categories'); toast.success('Category deleted') } })
  const { mutate: createTag } = useMutation(() => categoryAPI.createTag({ name: newTag }), { onSuccess: () => { queryClient.invalidateQueries('admin-tags'); setNewTag(''); toast.success('Tag created') } })
  const { mutate: deleteTag } = useMutation(id => categoryAPI.deleteTag(id),  { onSuccess: () => { queryClient.invalidateQueries('admin-tags'); toast.success('Tag deleted') } })

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '28px' }}>📂 Categories & Tags</h1>
      <div className="grid-2" style={{ alignItems: 'start' }}>

        {/* Categories */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card__header"><h3 style={{ fontSize: '1rem' }}>Add Category</h3></div>
            <div className="card__body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Category name" value={newCat.name} onChange={e => setNewCat(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" placeholder="Optional description" value={newCat.description} onChange={e => setNewCat(f => ({ ...f, description: e.target.value }))} />
              </div>
              <button className="btn btn--primary btn--full" onClick={() => createCat()} disabled={!newCat.name.trim()}>+ Add Category</button>
            </div>
          </div>
          <div className="card">
            <div className="card__header"><h3 style={{ fontSize: '1rem' }}>All Categories ({categories?.length || 0})</h3></div>
            <div>
              {categories?.map((cat, i) => (
                <div key={cat.categoryId} style={{ display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: i < categories.length - 1 ? '1px solid var(--ink-100)' : 'none', gap: '10px' }}>
                  <span style={{ flex: 1, fontSize: '14px', fontWeight: 500 }}>{cat.name}</span>
                  <span className="badge badge--default">{cat.postCount} posts</span>
                  <button className="btn btn--danger btn--sm" onClick={() => { if (window.confirm('Delete category?')) deleteCat(cat.categoryId) }}>🗑</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card__header"><h3 style={{ fontSize: '1rem' }}>Add Tag</h3></div>
            <div className="card__body">
              <div style={{ display: 'flex', gap: '10px' }}>
                <input className="form-input" placeholder="Tag name" value={newTag} onChange={e => setNewTag(e.target.value)} onKeyDown={e => e.key === 'Enter' && newTag.trim() && createTag()} />
                <button className="btn btn--primary" onClick={() => createTag()} disabled={!newTag.trim()}>+ Add</button>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card__header"><h3 style={{ fontSize: '1rem' }}>All Tags ({tags?.length || 0})</h3></div>
            <div className="card__body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {tags?.map(tag => (
                  <div key={tag.tagId} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--ink-100)', borderRadius: 'var(--radius-full)', padding: '4px 12px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--ink-700)' }}>#{tag.name}</span>
                    <span style={{ fontSize: '11px', color: 'var(--ink-400)' }}>({tag.postCount})</span>
                    <button style={{ fontSize: '11px', color: 'var(--error)', cursor: 'pointer', marginLeft: '2px' }} onClick={() => deleteTag(tag.tagId)}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ManagePosts
