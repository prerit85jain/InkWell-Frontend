import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { newsletterAPI } from '../../services/api'
import { toast } from 'react-toastify'

// ── Shared auth layout ────────────────────────────────────────────────────
function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <svg width="36" height="36" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#6366f1"/>
            <path d="M8 20L14 8l6 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10.5 16h7" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <span>InkWell</span>
        </Link>
        <h1 className="auth-title">{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
      </div>
      <style>{`
        .auth-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f4ff 0%, #fdf4ff 50%, #fff7ed 100%);
          display: flex; align-items: center; justify-content: center; padding: 24px;
        }
        .auth-card {
          background: #fff; border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,.12), 0 4px 16px rgba(0,0,0,.06);
          padding: 48px; width: 100%; max-width: 460px;
        }
        .auth-logo {
          display: flex; align-items: center; gap: 10px;
          font-family: 'Playfair Display', serif; font-size: 1.4rem; font-weight: 700;
          color: #0f172a; text-decoration: none; margin-bottom: 28px;
          justify-content: center;
        }
        .auth-title { font-size: 1.7rem; text-align: center; margin-bottom: 6px; color: #0f172a; }
        .auth-subtitle { font-size: 14px; color: #64748b; margin-bottom: 28px; text-align: center; }
        .auth-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 20px 0; color: #94a3b8; font-size: 13px;
        }
        .auth-divider::before, .auth-divider::after {
          content: ''; flex: 1; height: 1px; background: #e2e8f0;
        }
        .oauth-btn {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          width: 100%; padding: 11px 20px; border-radius: 10px;
          font-size: 14px; font-weight: 600; border: 1.5px solid #e2e8f0;
          background: #fff; color: #1e293b; cursor: pointer;
          transition: all .15s; text-decoration: none; margin-bottom: 10px;
        }
        .oauth-btn:hover { border-color: #6366f1; background: #f8fafc; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.08); }
        .oauth-btn svg { flex-shrink: 0; }
        .form-input--error { border-color: #ef4444 !important; }
        @media (max-width: 480px) { .auth-card { padding: 32px 20px; } }
      `}</style>
    </div>
  )
}

// ── OAuth2 buttons ────────────────────────────────────────────────────────
function OAuthButtons() {
  const handleGoogle = () => { window.location.href = '/oauth2/authorization/google' }
  const handleGitHub = () => { window.location.href = '/oauth2/authorization/github' }

  return (
    <>
      <a className="oauth-btn" onClick={handleGoogle} style={{cursor:'pointer'}}>
        {/* Google icon */}
        <svg width="18" height="18" viewBox="0 0 18 18">
          <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
          <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
          <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
          <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
        </svg>
        Continue with Google
      </a>
      <a className="oauth-btn" onClick={handleGitHub} style={{cursor:'pointer'}}>
        {/* GitHub icon */}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#1e293b">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        Continue with GitHub
      </a>
    </>
  )
}

// ── Login Page ────────────────────────────────────────────────────────────
export function LoginPage() {
  const [form, setForm]     = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const { login, loading, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  // Redirect if already logged in
  useEffect(() => { if (isAuthenticated) navigate(from, { replace: true }) }, [isAuthenticated])

  const validate = () => {
    const e = {}
    if (!form.email)    e.email    = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    setErrors(e); return !Object.keys(e).length
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validate()) return
    const result = await login(form)
    if (result.success) {
      toast.success('Welcome back! 👋')
      navigate(from, { replace: true })
    } else {
      toast.error(result.message)
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your InkWell account">
      {/* OAuth2 buttons */}
      <OAuthButtons />

      <div className="auth-divider">or sign in with email</div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className={`form-input${errors.email ? ' form-input--error' : ''}`}
            type="email" placeholder="you@example.com" autoComplete="email"
            value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input className={`form-input${errors.password ? ' form-input--error' : ''}`}
            type="password" placeholder="••••••••" autoComplete="current-password"
            value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          {errors.password && <p className="form-error">{errors.password}</p>}
        </div>

        <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}
          style={{ marginTop: '4px' }}>
          {loading ? (
            <><span className="spinner spinner--sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.3)' }} /> Signing in…</>
          ) : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: '#6366f1', fontWeight: 600 }}>Create account</Link>
      </p>
      <p style={{ textAlign: 'center', marginTop: '10px', fontSize: '13px' }}>
        <Link to="/" style={{ color: '#94a3b8' }}>← Back to home</Link>
      </p>
    </AuthLayout>
  )
}

// ── Register Page ─────────────────────────────────────────────────────────
export function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '', username: '', email: '', password: '',
    confirmPassword: '', role: 'READER'
  })
  const [errors, setErrors] = useState({})
  const { register, loading, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { if (isAuthenticated) navigate('/') }, [isAuthenticated])

  const validate = () => {
    const e = {}
    if (!form.fullName || form.fullName.trim().length < 2)
      e.fullName = 'Full name must be at least 2 characters'
    if (!form.username || form.username.length < 3)
      e.username = 'Username must be at least 3 characters'
    if (!/^[a-zA-Z0-9_]+$/.test(form.username))
      e.username = 'Username can only contain letters, numbers, and underscores'
    if (!form.email)
      e.email = 'Email is required'
    if (!form.password || form.password.length < 8)
      e.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match'
    setErrors(e); return !Object.keys(e).length
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validate()) return
    const { confirmPassword, ...payload } = form
    const result = await register(payload)
    if (result.success) {
      toast.success('Account created! Welcome to InkWell 🎉')
      if (form.role === 'AUTHOR') navigate('/author')
      else navigate('/')
    } else {
      toast.error(result.message)
    }
  }

  const field = (key, label, type = 'text', placeholder = '', hint = null) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input className={`form-input${errors[key] ? ' form-input--error' : ''}`}
        type={type} placeholder={placeholder} autoComplete={type === 'password' ? 'new-password' : undefined}
        value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
      {errors[key] ? <p className="form-error">{errors[key]}</p>
        : hint ? <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{hint}</p>
        : null}
    </div>
  )

  return (
    <AuthLayout title="Create your account" subtitle="Join the InkWell community">
      {/* OAuth2 buttons */}
      <OAuthButtons />

      <div className="auth-divider">or register with email</div>

      <form onSubmit={handleSubmit}>
        {field('fullName', 'Full Name', 'text', 'Jane Smith')}
        {field('username', 'Username', 'text', 'janesmith', 'Letters, numbers and underscores only')}
        {field('email', 'Email Address', 'email', 'jane@example.com')}
        {field('password', 'Password', 'password', 'Min. 8 characters')}
        {field('confirmPassword', 'Confirm Password', 'password', 'Re-enter your password')}

        {/* Role selection — this is visible to user */}
        <div className="form-group">
          <label className="form-label">I want to…</label>
          <div className="role-selector">
            {[
              { value: 'READER', icon: '📖', label: 'Read & Explore', desc: 'Discover and engage with content' },
              { value: 'AUTHOR', icon: '✍️', label: 'Write & Publish', desc: 'Create and share my own posts' },
            ].map(r => (
              <label key={r.value} className={`role-option${form.role === r.value ? ' role-option--active' : ''}`}>
                <input type="radio" name="role" value={r.value} checked={form.role === r.value}
                  onChange={() => setForm(f => ({ ...f, role: r.value }))} style={{ display: 'none' }} />
                <span className="role-option__icon">{r.icon}</span>
                <div>
                  <p className="role-option__label">{r.label}</p>
                  <p className="role-option__desc">{r.desc}</p>
                </div>
              </label>
            ))}
          </div>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
            Reader accounts can explore the platform. Author accounts can create and publish their own posts right away.
          </p>
        </div>

        <button type="submit" className="btn btn--primary btn--full btn--lg" disabled={loading}
          style={{ marginTop: '4px' }}>
          {loading ? (
            <><span className="spinner spinner--sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.3)' }} /> Creating account…</>
          ) : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: '#6366f1', fontWeight: 600 }}>Sign in</Link>
      </p>

      <style>{`
        .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .role-option {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 12px 14px; border-radius: 10px; cursor: pointer;
          border: 1.5px solid #e2e8f0; transition: all .15s;
        }
        .role-option:hover { border-color: #6366f1; background: #f8faff; }
        .role-option--active { border-color: #6366f1; background: #eef2ff; }
        .role-option__icon { font-size: 1.4rem; flex-shrink: 0; }
        .role-option__label { font-size: 13px; font-weight: 600; color: #1e293b; }
        .role-option__desc { font-size: 11px; color: #64748b; margin-top: 2px; }
      `}</style>
    </AuthLayout>
  )
}

// ── Confirm newsletter subscription ──────────────────────────────────────
export function ConfirmPage() {
  const [status, setStatus] = useState('loading')
  const navigate = useNavigate()

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token')
    if (!token) { setStatus('error'); return }
    newsletterAPI.confirm(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        {status === 'loading' && <><div className="spinner spinner--lg" style={{ margin: '0 auto 24px' }} /><p>Confirming your subscription…</p></>}
        {status === 'success' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎉</div>
            <h2 style={{ marginBottom: '8px' }}>You're subscribed!</h2>
            <p style={{ color: '#64748b', marginBottom: '24px' }}>Welcome to InkWell newsletter. You'll receive updates on new posts.</p>
            <button className="btn btn--primary" onClick={() => navigate('/')}>Back to Home</button>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>😕</div>
            <h2 style={{ marginBottom: '8px' }}>Link invalid or expired</h2>
            <p style={{ color: '#64748b', marginBottom: '24px' }}>This confirmation link has expired or is invalid.</p>
            <button className="btn btn--secondary" onClick={() => navigate('/')}>Back to Home</button>
          </>
        )}
      </div>
    </div>
  )
}

export default LoginPage
