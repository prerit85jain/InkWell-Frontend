import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from 'react-query'
import { toast } from 'react-toastify'
import { postAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function PostEditor() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isEdit   = !!id
  const editorRef = useRef(null)

  const [form, setForm] = useState({
    title: '', content: '', excerpt: '', featuredImageUrl: ''
  })
  const [saving,    setSaving]    = useState(false)
  const [publishing, setPublishing] = useState(false)

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return

    if (editor.innerHTML !== form.content) {
      editor.innerHTML = form.content || ''
    }
  }, [form.content])

  // Load existing post for edit
  const { data: post } = useQuery(
    ['post-edit', id],
    () => postAPI.getById(id).then(r => r.data),
    { enabled: isEdit, onSuccess: p => setForm({ title: p.title || '', content: p.content || '', excerpt: p.excerpt || '', featuredImageUrl: p.featuredImageUrl || '' }) }
  )

  const { mutate: savePost } = useMutation(
    () => isEdit
      ? postAPI.update(id, form)
      : postAPI.create(form),
    {
      onSuccess: res => {
        toast.success(isEdit ? 'Post updated!' : 'Post saved as draft!')
        if (!isEdit) navigate(`/author/posts/${res.data.postId}/edit`)
      },
      onError: err => toast.error(err.response?.data?.message || 'Failed to save')
    }
  )

  const { mutate: publishPost } = useMutation(
    async () => {
      let postId = id
      if (!isEdit) {
        const res = await postAPI.create(form)
        postId = res.data.postId
      } else {
        await postAPI.update(id, form)
      }
      return postAPI.publish(postId)
    },
    {
      onSuccess: () => { toast.success('🎉 Post published!'); navigate('/author/posts') },
      onError: err => toast.error(err.response?.data?.message || 'Failed to publish')
    }
  )

  const field = (key, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {type === 'textarea'
        ? <textarea className="form-textarea" placeholder={placeholder} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} rows={4} />
        : <input className="form-input" type={type} placeholder={placeholder} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
      }
    </div>
  )

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>
            {isEdit ? '✏️ Edit Post' : '✏️ New Post'}
          </h1>
          {post && <span className={`badge ${post.status === 'PUBLISHED' ? 'badge--success' : 'badge--default'}`}>{post.status}</span>}
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn--secondary" onClick={() => savePost()} disabled={!form.title.trim()}>
            💾 Save Draft
          </button>
          <button className="btn btn--primary" onClick={() => publishPost()} disabled={!form.title.trim() || !form.content.trim()}>
            🚀 Publish
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>
        {/* Main editor */}
        <div>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card__body">
              {field('title', 'Post Title *', 'text', 'Enter a compelling title…')}

              {/* Content editor */}
              <div className="form-group">
                <label className="form-label">Content *</label>
                <div className="editor-toolbar">
                  {[
                    { label: 'B',  cmd: 'bold' },
                    { label: 'I',  cmd: 'italic' },
                    { label: 'U',  cmd: 'underline' },
                    { label: 'H2', cmd: 'formatBlock', val: 'h2' },
                    { label: 'H3', cmd: 'formatBlock', val: 'h3' },
                    { label: '""', cmd: 'formatBlock', val: 'blockquote' },
                    { label: '• List', cmd: 'insertUnorderedList' },
                    { label: '1. List', cmd: 'insertOrderedList' },
                  ].map(btn => (
                    <button key={btn.cmd + btn.label} type="button" className="editor-toolbar__btn"
                      onMouseDown={e => { e.preventDefault(); document.execCommand(btn.cmd, false, btn.val || null) }}>
                      {btn.label}
                    </button>
                  ))}
                </div>
                <div
                  ref={editorRef}
                  className="editor-content"
                  contentEditable
                  suppressContentEditableWarning
                  onInput={e => setForm(f => ({ ...f, content: e.currentTarget?.innerHTML || '' }))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="card__header"><h3 style={{ fontSize: '0.95rem' }}>📋 Post Settings</h3></div>
            <div className="card__body">
              {field('excerpt', 'Excerpt', 'textarea', 'Short description shown in post listings…')}
              {field('featuredImageUrl', 'Featured Image URL', 'url', 'https://example.com/image.jpg')}

              {form.featuredImageUrl && (
                <div style={{ marginTop: '8px', borderRadius: 'var(--radius-md)', overflow: 'hidden', aspectRatio: '16/9' }}>
                  <img src={form.featuredImageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none' }} />
                </div>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="card" style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-light)' }}>
            <div className="card__body">
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-dark)', marginBottom: '10px' }}>✨ Writing Tips</h4>
              <ul style={{ fontSize: '13px', color: 'var(--ink-600)', lineHeight: 1.7, paddingLeft: '16px', listStyle: 'disc' }}>
                <li>Keep your title under 70 characters</li>
                <li>Write a clear, engaging excerpt</li>
                <li>Add a featured image for better reach</li>
                <li>Use headings to structure your content</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .editor-toolbar {
          display: flex; gap: 4px; flex-wrap: wrap;
          padding: 8px; background: var(--ink-50);
          border: 1.5px solid var(--ink-200);
          border-bottom: none;
          border-radius: var(--radius-md) var(--radius-md) 0 0;
        }
        .editor-toolbar__btn {
          padding: 4px 10px; border-radius: var(--radius-sm);
          font-size: 12px; font-weight: 600;
          color: var(--ink-600); background: #fff;
          border: 1px solid var(--ink-200);
          transition: all var(--transition);
        }
        .editor-toolbar__btn:hover { background: var(--ink-100); color: var(--ink-900); }
        .editor-content {
          min-height: 400px; padding: 20px;
          border: 1.5px solid var(--ink-200);
          border-radius: 0 0 var(--radius-md) var(--radius-md);
          background: #fff; font-size: 15px; line-height: 1.75;
          color: var(--ink-800); outline: none;
        }
        .editor-content:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(99,102,241,.12); }
        .editor-content h2 { font-size: 1.4rem; margin: 1em 0 .5em; }
        .editor-content h3 { font-size: 1.2rem; margin: 1em 0 .5em; }
        .editor-content blockquote { border-left: 4px solid var(--accent); padding-left: 1em; color: var(--ink-500); }
        @media (max-width: 900px) {
          .post-editor-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
