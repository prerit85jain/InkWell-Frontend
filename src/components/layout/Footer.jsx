import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { newsletterAPI } from '../../services/api'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async event => {
    event.preventDefault()
    if (!email.trim()) return

    setLoading(true)
    try {
      await newsletterAPI.subscribe({ email: email.trim() })
      toast.success('Check your inbox to confirm the subscription.')
      setEmail('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Subscription failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <span className="eyebrow" style={{ marginBottom: 10 }}>Newsletter</span>
            <h2 style={{ marginBottom: 10 }}>Stay close to the best stories.</h2>
            <p style={{ color: 'rgba(226, 232, 240, 0.78)', maxWidth: 560 }}>
              Readers get curated posts, authors keep track of platform momentum, and admins can grow campaigns from the same system.
            </p>
          </div>

          <form className="footer__subscribe" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
            />
            <button className="btn btn--primary" type="submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Subscribe'}
            </button>
          </form>
        </div>

        <div className="footer__grid">
          <div>
            <div className="footer__brand">
              <span className="footer__brand-mark">IW</span>
              <div>
                <strong>InkWell</strong>
                <p style={{ color: 'rgba(226, 232, 240, 0.68)', marginTop: 8 }}>
                  A polished publishing workspace for content discovery, creation, moderation, and newsletters.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="footer__title">Reader</h4>
            <div className="footer__links">
              <Link to="/">Feed</Link>
              <Link to="/search">Search</Link>
              <Link to="/notifications">Notifications</Link>
            </div>
          </div>

          <div>
            <h4 className="footer__title">Author</h4>
            <div className="footer__links">
              <Link to="/author">Dashboard</Link>
              <Link to="/author/posts">Posts</Link>
              <Link to="/author/media">Media library</Link>
            </div>
          </div>

          <div>
            <h4 className="footer__title">Admin</h4>
            <div className="footer__links">
              <Link to="/admin">Overview</Link>
              <Link to="/admin/comments">Moderation</Link>
              <Link to="/admin/newsletter">Newsletter</Link>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>{new Date().getFullYear()} InkWell</span>
          <span>Spring Boot microservices and React frontend</span>
        </div>
      </div>

      <style>{`
        .footer {
          margin-top: 72px;
          padding: 56px 0 28px;
          background:
            radial-gradient(circle at top left, rgba(45, 212, 191, 0.14), transparent 26%),
            linear-gradient(180deg, #0f172a 0%, #111827 100%);
          color: #fff;
        }
        .footer__top {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(280px, 420px);
          gap: 28px;
          align-items: center;
          padding-bottom: 32px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .footer__subscribe {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 10px;
        }
        .footer__subscribe input {
          padding: 12px 14px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
        }
        .footer__grid {
          display: grid;
          grid-template-columns: 1.8fr 1fr 1fr 1fr;
          gap: 24px;
          padding-top: 32px;
        }
        .footer__brand {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }
        .footer__brand-mark {
          width: 44px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent), var(--accent-dark));
          font-weight: 700;
        }
        .footer__title {
          font-family: var(--font-sans);
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: rgba(226, 232, 240, 0.66);
          margin-bottom: 12px;
        }
        .footer__links {
          display: grid;
          gap: 10px;
        }
        .footer__links a {
          color: rgba(255, 255, 255, 0.82);
        }
        .footer__links a:hover {
          color: #fff;
        }
        .footer__bottom {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          padding-top: 28px;
          margin-top: 28px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          color: rgba(226, 232, 240, 0.56);
          font-size: 13px;
        }
        @media (max-width: 960px) {
          .footer__top,
          .footer__grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .footer__subscribe {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </footer>
  )
}
