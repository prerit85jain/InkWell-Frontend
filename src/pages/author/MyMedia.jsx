import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { mediaAPI, commentAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

// ── MyMedia ──────────────────────────────────────────────────
export function MyMedia() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [dragging, setDragging] = useState(false)

  const { data: files, isLoading } = useQuery(
    ['my-media', user?.userId],
    () => mediaAPI.getByUploader(user.userId).then(r => r.data),
    { enabled: !!user?.userId }
  )

  const { mutate: uploadFile, isLoading: uploading } = useMutation(
    (file) => {
      const fd = new FormData(); fd.append('file', file)
      return mediaAPI.upload(fd)
    },
    {
      onSuccess: () => { queryClient.invalidateQueries('my-media'); toast.success('File uploaded!') },
      onError: err => toast.error(err.response?.data?.message || 'Upload failed')
    }
  )

  const { mutate: deleteFile } = useMutation(
    id => mediaAPI.delete(id),
    {
      onSuccess: () => { queryClient.invalidateQueries('my-media'); toast.success('File deleted') },
      onError: () => toast.error('Failed to delete')
    }
  )

  const handleFiles = files => [...files].forEach(uploadFile)

  const handleDrop = e => {
    e.preventDefault(); setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const isImage = f => f.mimeType?.startsWith('image/')

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>🖼️ Media Library</h1>
        <p style={{ color: 'var(--ink-500)' }}>{files?.length || 0} files uploaded</p>
      </div>

      {/* Upload area */}
      <div
        className={`upload-zone${dragging ? ' upload-zone--active' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input id="file-input" type="file" multiple accept="image/*,.pdf" style={{ display: 'none' }}
          onChange={e => handleFiles(e.target.files)} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>☁️</div>
          <p style={{ fontWeight: 600, color: 'var(--ink-700)', marginBottom: '4px' }}>
            {uploading ? 'Uploading…' : 'Drop files here or click to upload'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--ink-400)' }}>JPEG, PNG, GIF, WebP, PDF — max 10 MB</p>
        </div>
      </div>

      {/* Gallery */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
      ) : files?.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--ink-400)' }}>
          <p>No files yet. Upload your first image!</p>
        </div>
      ) : (
        <div className="grid-4" style={{ marginTop: '28px' }}>
          {files.map(file => (
            <div key={file.mediaId} className="card media-card">
              <div className="media-card__preview">
                {isImage(file)
                  ? <img src={file.url} alt={file.altText || file.originalName} loading="lazy" />
                  : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', background: 'var(--ink-50)' }}>📄</div>
                }
              </div>
              <div className="card__body" style={{ padding: '12px' }}>
                <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink-700)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '6px' }}>
                  {file.originalName}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--ink-400)', marginBottom: '8px' }}>{file.sizeKb} KB</p>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button className="btn btn--ghost btn--sm" style={{ flex: 1, fontSize: '11px' }}
                    onClick={() => { navigator.clipboard.writeText(file.url); toast.success('URL copied!') }}>
                    📋 Copy URL
                  </button>
                  <button className="btn btn--danger btn--sm" style={{ fontSize: '11px' }}
                    onClick={() => { if (window.confirm('Delete this file?')) deleteFile(file.mediaId) }}>
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .upload-zone {
          border: 2px dashed var(--ink-300); border-radius: var(--radius-lg);
          padding: 48px; cursor: pointer; transition: all var(--transition);
          margin-bottom: 8px;
        }
        .upload-zone:hover, .upload-zone--active {
          border-color: var(--accent); background: var(--accent-bg);
        }
        .media-card__preview { aspect-ratio: 1; overflow: hidden; background: var(--ink-100); }
        .media-card__preview img { width: 100%; height: 100%; object-fit: cover; }
      `}</style>
    </div>
  )
}

// ── PostComments ──────────────────────────────────────────────
export function PostComments() {
  const { id: postId } = useParams()
  const queryClient = useQueryClient()

  const { data: comments, isLoading } = useQuery(
    ['post-comments-mod', postId],
    () => commentAPI.getForModeration(postId).then(r => r.data)
  )

  const { mutate: approve } = useMutation(id => commentAPI.approve(id), {
    onSuccess: () => { queryClient.invalidateQueries(['post-comments-mod', postId]); toast.success('Comment approved') }
  })
  const { mutate: reject } = useMutation(id => commentAPI.reject(id), {
    onSuccess: () => { queryClient.invalidateQueries(['post-comments-mod', postId]); toast.success('Comment rejected') }
  })

  const statusBadge = s => {
    const map = { APPROVED: 'badge--success', PENDING: 'badge--warning', REJECTED: 'badge--danger', DELETED: 'badge--default' }
    return <span className={`badge ${map[s]}`}>{s}</span>
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>💬 Comment Moderation</h1>
      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
        ) : comments?.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--ink-400)' }}>No comments yet.</div>
        ) : (
          comments.map((c, i) => (
            <div key={c.commentId} style={{ padding: '16px 24px', borderBottom: i < comments.length - 1 ? '1px solid var(--ink-100)' : 'none', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>User #{c.authorId}</span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-400)' }}>
                    {c.createdAt ? formatDistanceToNow(new Date(c.createdAt), { addSuffix: true }) : ''}
                  </span>
                  {statusBadge(c.status)}
                  {c.parentCommentId && <span className="badge badge--default">↩ Reply</span>}
                </div>
                <p style={{ fontSize: '14px', color: 'var(--ink-700)', lineHeight: 1.6 }}>{c.content}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                {c.status === 'PENDING' && <>
                  <button className="btn btn--primary btn--sm" onClick={() => approve(c.commentId)}>✓ Approve</button>
                  <button className="btn btn--danger btn--sm"  onClick={() => reject(c.commentId)}>✗ Reject</button>
                </>}
                {c.status === 'APPROVED' && (
                  <button className="btn btn--secondary btn--sm" onClick={() => reject(c.commentId)}>Reject</button>
                )}
                {c.status === 'REJECTED' && (
                  <button className="btn btn--primary btn--sm" onClick={() => approve(c.commentId)}>Approve</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default MyMedia
