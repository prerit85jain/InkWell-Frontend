import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { newsletterAPI, mediaAPI, postAPI, authAPI } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'

// ── ManageNewsletter ─────────────────────────────────────────
export function ManageNewsletter() {
  const [campaign, setCampaign] = useState({ subject: '', body: '' })
  const [tab, setTab] = useState('subscribers')
  const queryClient = useQueryClient()

  const { data: subscribers, isLoading } = useQuery('admin-subscribers', () => newsletterAPI.getAll().then(r => r.data))
  const { data: counts }                 = useQuery('admin-sub-counts',  () => newsletterAPI.getCount().then(r => r.data))

  const { mutate: sendCampaign, isLoading: sending } = useMutation(
    () => newsletterAPI.sendCampaign(campaign),
    {
      onSuccess: () => {
        toast.success('Campaign dispatched!')
        setCampaign({ subject: '', body: '' })
        queryClient.invalidateQueries('admin-subscribers')
      },
      onError: err => toast.error(err.response?.data?.message || 'Failed to send')
    }
  )

  const statusBadge = s => {
    const map = { ACTIVE: 'badge--success', PENDING: 'badge--warning', UNSUBSCRIBED: 'badge--danger' }
    return <span className={`badge ${map[s] || 'badge--default'}`}>{s}</span>
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>📧 Newsletter</h1>
      <div style={{ display: 'flex', gap: '24px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <div style={{ textAlign: 'center', background: '#fff', border: '1px solid var(--ink-200)', borderRadius: 'var(--radius-md)', padding: '16px 24px' }}>
          <p style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink-900)' }}>{counts?.total || 0}</p>
          <p style={{ fontSize: '12px', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Total</p>
        </div>
        <div style={{ textAlign: 'center', background: '#fff', border: '1px solid var(--ink-200)', borderRadius: 'var(--radius-md)', padding: '16px 24px' }}>
          <p style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--success)' }}>{counts?.active || 0}</p>
          <p style={{ fontSize: '12px', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Active</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--ink-100)', padding: '4px', borderRadius: 'var(--radius-md)', width: 'fit-content' }}>
        {['subscribers', 'campaign'].map(t => (
          <button key={t} className={`btn btn--sm ${tab === t ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setTab(t)}>
            {t === 'subscribers' ? '👥 Subscribers' : '📤 Send Campaign'}
          </button>
        ))}
      </div>

      {tab === 'subscribers' ? (
        <div className="card">
          {isLoading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div> : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--ink-100)' }}>
                    {['Email', 'Name', 'Status', 'Subscribed'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subscribers?.map((sub, i) => (
                    <tr key={sub.subscriberId} style={{ borderBottom: i < subscribers.length - 1 ? '1px solid var(--ink-100)' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500 }}>{sub.email}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--ink-500)' }}>{sub.fullName || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>{statusBadge(sub.status)}</td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--ink-400)' }}>
                        {sub.subscribedAt ? formatDistanceToNow(new Date(sub.subscribedAt), { addSuffix: true }) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="card__header"><h3 style={{ fontSize: '1rem' }}>📤 Send Newsletter Campaign</h3></div>
          <div className="card__body">
            <p style={{ fontSize: '13px', color: 'var(--ink-500)', marginBottom: '20px' }}>
              This will send to all <strong>{counts?.active || 0} active</strong> subscribers.
            </p>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input className="form-input" placeholder="Your newsletter subject line" value={campaign.subject} onChange={e => setCampaign(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Body (HTML) *</label>
              <textarea className="form-textarea" placeholder="<h2>Hello!</h2><p>Your content here…</p>" value={campaign.body} onChange={e => setCampaign(f => ({ ...f, body: e.target.value }))} rows={10} style={{ fontFamily: 'monospace', fontSize: '13px' }} />
            </div>
            <button className="btn btn--primary" onClick={() => sendCampaign()} disabled={sending || !campaign.subject.trim() || !campaign.body.trim()}>
              {sending ? '⏳ Sending…' : '🚀 Send Campaign'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── ManageMedia ───────────────────────────────────────────────
export function ManageMedia() {
  const queryClient = useQueryClient()
  const { data: files, isLoading } = useQuery('admin-all-media', () => mediaAPI.getAllAdmin().then(r => r.data))
  const { mutate: del }            = useMutation(id => mediaAPI.delete(id),   { onSuccess: () => { queryClient.invalidateQueries('admin-all-media'); toast.success('File deleted') } })
  const { mutate: cleanup }        = useMutation(() => mediaAPI.cleanup(),    { onSuccess: () => { queryClient.invalidateQueries('admin-all-media'); toast.success('Cleanup done') } })

  const isImage = f => f.mimeType?.startsWith('image/')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🖼️ Media Library</h1>
          <p style={{ color: 'var(--ink-500)' }}>{files?.length || 0} total files</p>
        </div>
        <button className="btn btn--secondary" onClick={() => cleanup()}>🧹 Cleanup Deleted</button>
      </div>

      {isLoading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
        : files?.length === 0 ? <div style={{ textAlign: 'center', padding: '80px', color: 'var(--ink-400)' }}>No media files yet.</div>
        : (
          <div className="grid-4">
            {files.map(file => (
              <div key={file.mediaId} className="card">
                <div style={{ aspectRatio: '1', overflow: 'hidden', background: 'var(--ink-100)' }}>
                  {isImage(file)
                    ? <img src={file.url} alt={file.altText || file.originalName} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>📄</div>
                  }
                </div>
                <div className="card__body" style={{ padding: '12px' }}>
                  <p style={{ fontSize: '11px', color: 'var(--ink-500)', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.originalName}</p>
                  <p style={{ fontSize: '11px', color: 'var(--ink-400)', marginBottom: '8px' }}>Uploader #{file.uploaderId} · {file.sizeKb}KB</p>
                  <button className="btn btn--danger btn--sm" style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => { if (window.confirm('Delete this file?')) del(file.mediaId) }}>
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}

// ── Analytics ─────────────────────────────────────────────────
export function Analytics() {
  const { data: users }     = useQuery('analytics-users', () => authAPI.getAllUsers().then(r => r.data))
  const { data: postsData } = useQuery('analytics-posts', () => postAPI.getPublished(0, 100).then(r => r.data))
  const { data: subCounts } = useQuery('analytics-subs',  () => newsletterAPI.getCount().then(r => r.data))

  const posts = postsData?.content || []
  const totalViews = posts.reduce((a, p) => a + (p.viewCount || 0), 0)
  const totalLikes = posts.reduce((a, p) => a + (p.likesCount || 0), 0)
  const topPosts = [...posts].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 10)
  const roleCount = (r) => users?.filter(u => u.role === r).length || 0

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '28px' }}>📈 Platform Analytics</h1>

      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom: '36px' }}>
        {[
          { icon: '👥', label: 'Total Users',    value: users?.length || 0,               color: '#eef2ff' },
          { icon: '📄', label: 'Published Posts', value: posts.length,                    color: '#f0fdf4' },
          { icon: '👁', label: 'Total Views',     value: totalViews.toLocaleString(),     color: '#fffbeb' },
          { icon: '♥', label: 'Total Likes',     value: totalLikes.toLocaleString(),     color: '#fef2f2' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>{s.icon}</div>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '2px' }}>{s.label}</p>
                <p style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink-900)', lineHeight: 1 }}>{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start', gap: '24px' }}>
        {/* User breakdown */}
        <div className="card">
          <div className="card__header"><h3 style={{ fontSize: '1rem' }}>👥 User Breakdown</h3></div>
          <div className="card__body">
            {[['READER', roleCount('READER'), 'var(--ink-100)', 'var(--ink-600)'],
              ['AUTHOR', roleCount('AUTHOR'), 'var(--accent-bg)', 'var(--accent-dark)'],
              ['ADMIN',  roleCount('ADMIN'),  '#fef3c7', '#b45309']].map(([role, count, bg, color]) => (
              <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <span className="badge" style={{ background: bg, color, minWidth: '80px', justifyContent: 'center' }}>{role}</span>
                <div style={{ flex: 1, height: '8px', background: 'var(--ink-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${users?.length ? (count / users.length * 100) : 0}%`, background: color, borderRadius: 'var(--radius-full)', transition: 'width .6s' }} />
                </div>
                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ink-900)', minWidth: '24px', textAlign: 'right' }}>{count}</span>
              </div>
            ))}
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--ink-500)' }}>
              <span>Newsletter Active</span><strong style={{ color: 'var(--success)' }}>{subCounts?.active || 0}</strong>
            </div>
          </div>
        </div>

        {/* Top posts */}
        <div className="card">
          <div className="card__header"><h3 style={{ fontSize: '1rem' }}>🔥 Top Posts by Views</h3></div>
          <div>
            {topPosts.map((p, i) => (
              <div key={p.postId} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px', borderBottom: i < topPosts.length - 1 ? '1px solid var(--ink-100)' : 'none' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-300)', minWidth: '20px' }}>#{i + 1}</span>
                <p style={{ flex: 1, fontSize: '13px', color: 'var(--ink-800)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</p>
                <span style={{ fontSize: '12px', color: 'var(--ink-400)', flexShrink: 0 }}>👁 {(p.viewCount || 0).toLocaleString()}</span>
              </div>
            ))}
            {topPosts.length === 0 && <p style={{ padding: '32px', textAlign: 'center', color: 'var(--ink-400)' }}>No published posts yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ManageNewsletter
