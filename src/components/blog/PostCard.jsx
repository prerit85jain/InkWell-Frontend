import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'

export default function PostCard({ post, featured = false }) {
  const timeAgo = post.publishedAt
    ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })
    : 'Recently'

  return (
    <article className={`post-card surface${featured ? ' post-card--featured' : ''}`}>
      {post.featuredImageUrl && (
        <div className="post-card__media">
          <img src={post.featuredImageUrl} alt={post.title} loading="lazy" />
          {post.isFeatured && <span className="badge badge--warning post-card__badge">Featured</span>}
        </div>
      )}

      <div className="post-card__body">
        <div className="post-card__meta">
          <span>{post.readTimeMin || 1} min read</span>
          <span className="post-card__dot" />
          <span>{timeAgo}</span>
        </div>

        <h3 className={`post-card__title${featured ? ' post-card__title--featured' : ''}`}>
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        {post.excerpt && (
          <p className="post-card__excerpt">{post.excerpt}</p>
        )}

        <div className="post-card__footer">
          <div className="post-card__stats">
            <span>{post.viewCount || 0} views</span>
            <span>{post.likesCount || 0} likes</span>
          </div>
          <Link to={`/blog/${post.slug}`} className="btn btn--secondary btn--sm">Read post</Link>
        </div>
      </div>

      <style>{`
        .post-card {
          overflow: hidden;
          height: 100%;
        }
        .post-card__media {
          position: relative;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          border-bottom: 1px solid rgba(15, 23, 42, 0.08);
        }
        .post-card__media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 220ms ease;
        }
        .post-card:hover .post-card__media img {
          transform: scale(1.04);
        }
        .post-card__badge {
          position: absolute;
          top: 14px;
          left: 14px;
        }
        .post-card__body {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 22px;
          height: 100%;
        }
        .post-card__meta {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--ink-500);
          font-size: 13px;
          flex-wrap: wrap;
        }
        .post-card__dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--ink-300);
        }
        .post-card__title {
          font-size: 1.25rem;
          line-height: 1.25;
        }
        .post-card__title--featured {
          font-size: clamp(1.6rem, 4vw, 2.1rem);
        }
        .post-card__title a:hover {
          color: var(--accent-dark);
        }
        .post-card__excerpt {
          color: var(--ink-600);
          line-height: 1.7;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .post-card__footer {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .post-card__stats {
          display: flex;
          gap: 12px;
          color: var(--ink-500);
          font-size: 13px;
          flex-wrap: wrap;
        }
      `}</style>
    </article>
  )
}
