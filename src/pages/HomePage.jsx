import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery } from 'react-query'
import { categoryAPI, postAPI } from '../services/api'
import PostCard from '../components/blog/PostCard'

function Stat({ value, label }) {
  return (
    <div className="surface" style={{ padding: 20 }}>
      <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--ink-900)', marginBottom: 6 }}>{value}</div>
      <div style={{ color: 'var(--ink-500)', fontSize: 14 }}>{label}</div>
    </div>
  )
}

export default function HomePage() {
  const [page, setPage] = useState(0)
  const size = 9

  const { data: postsData, isLoading: postsLoading } = useQuery(
    ['posts', page],
    () => postAPI.getPublished(page, size).then(r => r.data),
    { keepPreviousData: true }
  )

  const { data: categories = [] } = useQuery(
    'categories',
    () => categoryAPI.getAll().then(r => r.data || [])
  )

  const { data: trending = [] } = useQuery(
    'trending-tags',
    () => categoryAPI.getTrending().then(r => r.data || [])
  )

  const posts = postsData?.content || []
  const totalPages = postsData?.totalPages || 0
  const totalPosts = postsData?.totalElements || posts.length
  const featuredPost = posts[0]
  const feedPosts = posts.slice(1)
  const totalCategoryPosts = categories.reduce((sum, item) => sum + (item.postCount || 0), 0)

  const roleCards = [
    {
      title: 'Reader flow',
      text: 'Browse the feed, explore categories, search quickly, and follow favorite authors.',
      link: '/search',
      cta: 'Explore content'
    },
    {
      title: 'Author flow',
      text: 'Draft, edit, publish, manage comments, and keep your media organized from one dashboard.',
      link: '/register',
      cta: 'Start writing'
    },
    {
      title: 'Administrator flow',
      text: 'Review users, posts, comments, newsletters, media, and analytics with clearer controls.',
      link: '/admin',
      cta: 'Open control panel'
    }
  ]

  return (
    <div className="page-enter">
      <section className="home-hero">
        <div className="container">
          <div className="home-hero__grid">
            <div className="home-hero__copy">
              <span className="eyebrow">Full-stack publishing platform</span>
              <h1>Responsive editorial tools for readers, authors, and admins.</h1>
              <p>
                InkWell now surfaces the three big product paths from your mind map: discovery for readers,
                creation for authors, and control for administrators.
              </p>
              <div className="home-hero__actions">
                <Link to="/register" className="btn btn--primary btn--lg">Start writing</Link>
                <Link to="/search" className="btn btn--secondary btn--lg">Browse the feed</Link>
              </div>
            </div>

            <div className="home-hero__panel">
              <div className="surface home-hero__feature">
                <span className="badge badge--primary">Live structure</span>
                <h3>What is working now</h3>
                <ul className="feature-list">
                  <li>Reader feed, categories, tags, search, author profiles</li>
                  <li>Author post drafting, media, comment workflows</li>
                  <li>Admin moderation, newsletter, analytics entry points</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="grid-4" style={{ marginTop: 28 }}>
            <Stat value={totalPosts || 0} label="Published stories" />
            <Stat value={categories.length} label="Categories" />
            <Stat value={trending.length} label="Trending tags" />
            <Stat value={totalCategoryPosts || 0} label="Taxonomy assignments" />
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 36 }}>
        <div className="grid-3">
          {roleCards.map(card => (
            <article key={card.title} className="surface" style={{ padding: 24 }}>
              <span className="eyebrow" style={{ marginBottom: 10 }}>User journey</span>
              <h3 style={{ marginBottom: 10 }}>{card.title}</h3>
              <p style={{ color: 'var(--ink-600)', marginBottom: 18 }}>{card.text}</p>
              <Link to={card.link} className="btn btn--secondary btn--sm">{card.cta}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 44 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'end', flexWrap: 'wrap', marginBottom: 24 }}>
          <div>
            <span className="eyebrow">Reader experience</span>
            <h2>Latest published posts</h2>
          </div>
          <div style={{ color: 'var(--ink-500)' }}>Curated for fast reading on desktop and mobile.</div>
        </div>

        {postsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '72px 0' }}>
            <div className="spinner spinner--lg" />
          </div>
        ) : (
          <>
            {featuredPost && (
              <div style={{ marginBottom: 24 }}>
                <PostCard post={featuredPost} featured />
              </div>
            )}

            <div className="grid-3">
              {feedPosts.map(post => (
                <PostCard key={post.postId} post={post} />
              ))}
            </div>

            {posts.length === 0 && (
              <div className="empty-state">
                <h3>No published posts yet</h3>
                <p>Create a first post from the author dashboard to populate the homepage.</p>
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination-bar">
                <button className="btn btn--secondary" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                  Previous
                </button>
                <span className="pagination-bar__meta">Page {page + 1} of {totalPages}</span>
                <button className="btn btn--secondary" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="container" style={{ paddingTop: 44, paddingBottom: 24 }}>
        <div className="home-discovery">
          <div className="surface" style={{ padding: 24 }}>
            <span className="eyebrow" style={{ marginBottom: 10 }}>Discover by topic</span>
            <h3 style={{ marginBottom: 14 }}>Popular categories</h3>
            <div className="chip-cloud">
              {categories.slice(0, 10).map(cat => (
                <Link key={cat.categoryId} className="chip-link" to={`/category/${cat.slug}`}>
                  <span>{cat.name}</span>
                  <span>{cat.postCount || 0}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="surface" style={{ padding: 24 }}>
            <span className="eyebrow" style={{ marginBottom: 10 }}>Momentum</span>
            <h3 style={{ marginBottom: 14 }}>Trending tags</h3>
            <div className="chip-cloud">
              {trending.slice(0, 12).map(tag => (
                <Link key={tag.tagId} className="tag" to={`/tag/${tag.slug}`}>
                  #{tag.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-hero {
          position: relative;
          overflow: hidden;
          padding: 72px 0 36px;
          background:
            radial-gradient(circle at top left, rgba(45, 212, 191, 0.22), transparent 28%),
            radial-gradient(circle at 85% 10%, rgba(251, 191, 36, 0.2), transparent 22%),
            linear-gradient(180deg, #f7fffd 0%, #fbf8ef 100%);
          border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        }
        .home-hero__grid {
          display: grid;
          grid-template-columns: minmax(0, 1.3fr) minmax(300px, 0.8fr);
          gap: 28px;
          align-items: center;
        }
        .home-hero__copy p {
          font-size: 1.05rem;
          color: var(--ink-600);
          max-width: 60ch;
          margin-top: 18px;
          margin-bottom: 28px;
        }
        .home-hero__actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }
        .home-hero__feature h3 {
          margin: 14px 0 14px;
        }
        .feature-list {
          display: grid;
          gap: 10px;
          color: var(--ink-600);
          font-size: 14px;
          list-style: disc;
          padding-left: 18px;
        }
        .home-discovery {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }
        .chip-cloud {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .chip-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border: 1px solid var(--ink-200);
          border-radius: 999px;
          background: #fff;
          color: var(--ink-700);
          transition: transform var(--transition), border-color var(--transition), box-shadow var(--transition);
        }
        .chip-link:hover {
          transform: translateY(-1px);
          border-color: rgba(13, 148, 136, 0.35);
          box-shadow: var(--shadow-sm);
        }
        .pagination-bar {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 16px;
          margin-top: 28px;
          flex-wrap: wrap;
        }
        .pagination-bar__meta {
          color: var(--ink-500);
          font-size: 14px;
        }
        @media (max-width: 900px) {
          .home-hero__grid,
          .home-discovery {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
