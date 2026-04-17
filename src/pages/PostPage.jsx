import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'react-toastify'
import { authAPI, categoryAPI, commentAPI, postAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

function CommentForm({ postId, parentCommentId = null, onDone, placeholder = 'Write a thoughtful comment' }) {
  const [content, setContent] = useState('')
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const { mutate, isLoading } = useMutation(
    () => commentAPI.add(postId, { content, parentCommentId }),
    {
      onSuccess: () => {
        setContent('')
        queryClient.invalidateQueries(['comments', postId])
        toast.success(parentCommentId ? 'Reply posted.' : 'Comment posted.')
        onDone?.()
      },
      onError: err => toast.error(err.response?.data?.message || 'Failed to post comment')
    }
  )

  if (!isAuthenticated) {
    return (
      <div className="surface" style={{ padding: 18 }}>
        <p style={{ color: 'var(--ink-600)' }}>
          <Link to="/login" style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>Sign in</Link> to join the conversation.
        </p>
      </div>
    )
  }

  return (
    <div className="surface" style={{ padding: 18 }}>
      <textarea
        className="form-textarea"
        rows={4}
        placeholder={placeholder}
        value={content}
        onChange={event => setContent(event.target.value)}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
        {onDone && <button className="btn btn--ghost btn--sm" onClick={onDone}>Cancel</button>}
        <button className="btn btn--primary btn--sm" onClick={() => mutate()} disabled={isLoading || !content.trim()}>
          {isLoading ? 'Posting...' : parentCommentId ? 'Post reply' : 'Post comment'}
        </button>
      </div>
    </div>
  )
}

function CommentItem({ comment, postId, depth = 0 }) {
  const [showReply, setShowReply] = useState(false)
  const { user, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const isOwner = user?.userId === comment.authorId

  const { mutate: likeComment } = useMutation(
    () => commentAPI.like(comment.commentId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', postId])
        toast.success('Comment liked!')
      },
      onError: err => {
        const msg = err.response?.data?.message || 'Failed to like comment'
        toast.error(msg)
      }
    }
  )

  const { mutate: deleteComment, isLoading: deleting } = useMutation(
    () => commentAPI.delete(comment.commentId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', postId])
        toast.success('Comment deleted.')
      },
      onError: err => {
        const msg = err.response?.data?.message || 'Failed to delete comment'
        toast.error(msg)
      }
    }
  )

  const deleted = comment.status === 'DELETED' || comment.content === '[This comment has been deleted]'

  return (
    <article className={`comment-row${depth > 0 ? ' comment-row--reply' : ''}`}>
      <div className="avatar avatar--sm">
        {comment.authorName?.slice(0, 1)?.toUpperCase() || 'U'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="comment-row__meta">
          <strong>{comment.authorName || `User #${comment.authorId}`}</strong>
          <span>{comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : 'Recently'}</span>
          {comment.status === 'PENDING' && <span className="badge badge--warning">Pending</span>}
        </div>

        <p style={{ color: deleted ? 'var(--ink-400)' : 'var(--ink-700)', fontStyle: deleted ? 'italic' : 'normal' }}>
          {deleted ? 'This comment was deleted.' : comment.content}
        </p>

        {!deleted && (
          <div className="comment-row__actions">
            {isAuthenticated && <button onClick={() => likeComment()} disabled={comment.likesCount > 0}>♥ {comment.likesCount > 0 ? comment.likesCount : 'Like'}</button>}
            {isAuthenticated && depth === 0 && <button onClick={() => setShowReply(open => !open)}>{showReply ? 'Cancel' : 'Reply'}</button>}
            {isOwner && <button onClick={() => window.confirm('Delete this comment?') && deleteComment()} disabled={deleting} style={{ color: '#b91c1c' }}>{deleting ? 'Deleting...' : 'Delete'}</button>}
          </div>
        )}

        {showReply && (
          <div style={{ marginTop: 12 }}>
            <CommentForm
              postId={postId}
              parentCommentId={comment.commentId}
              placeholder={`Reply to ${comment.authorName || 'this comment'}`}
              onDone={() => setShowReply(false)}
            />
          </div>
        )}

        {comment.replies?.length > 0 && (
          <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
            {comment.replies.map(reply => (
              <CommentItem key={reply.commentId} comment={reply} postId={postId} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

export default function PostPage() {
  const { slug } = useParams()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: post, isLoading, error } = useQuery(
    ['post', slug],
    () => postAPI.getBySlug(slug).then(r => r.data),
    { retry: 1 }
  )

  const { data: author } = useQuery(
    ['post-author', post?.authorId],
    () => authAPI.getProfile(post.authorId).then(r => r.data),
    { enabled: !!post?.authorId }
  )

  const { data: categories = [] } = useQuery(
    ['post-categories', post?.postId],
    () => categoryAPI.getCategoriesByPost(post.postId).then(r => r.data || []),
    { enabled: !!post?.postId }
  )

  const { data: tags = [] } = useQuery(
    ['post-tags', post?.postId],
    () => categoryAPI.getTagsByPost(post.postId).then(r => r.data || []),
    { enabled: !!post?.postId }
  )

  const { data: comments = [], isLoading: commentsLoading } = useQuery(
    ['comments', post?.postId],
    () => commentAPI.getThreaded(post.postId).then(r => r.data || []),
    { enabled: !!post?.postId }
  )

  // Like state - track if current user has liked this post
  const [isLiked, setIsLiked] = useState(false)

  // Update like state when post data loads
  useEffect(() => {
    if (post) {
      setIsLiked(post.likedByCurrentUser || false)
    }
  }, [post?.likedByCurrentUser])

  const { mutate: likePost, isLoading: liking } = useMutation(
    () => postAPI.like(post.postId),
    {
      onMutate: () => {
        // Optimistic update - immediately toggle like state
        setIsLiked(true)
        queryClient.setQueryData(['post', slug], (old) => old ? { ...old, likesCount: (old.likesCount || 0) + 1, likedByCurrentUser: true } : old)
      },
      onError: () => {
        // Rollback on error
        setIsLiked(false)
        queryClient.invalidateQueries(['post', slug])
      }
    }
  )

  const { mutate: unlikePost, isLoading: unliking } = useMutation(
    () => postAPI.unlike(post.postId),
    {
      onMutate: () => {
        // Optimistic update
        setIsLiked(false)
        queryClient.setQueryData(['post', slug], (old) => old ? { ...old, likesCount: Math.max(0, (old.likesCount || 1) - 1), likedByCurrentUser: false } : old)
      },
      onError: () => {
        // Rollback on error
        setIsLiked(true)
        queryClient.invalidateQueries(['post', slug])
      }
    }
  )

  const handleLikeToggle = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/blog/${slug}` } })
      return
    }
    if (isLiked) {
      unlikePost()
    } else {
      likePost()
    }
  }

  useEffect(() => {
    if (post?.postId) {
      postAPI.incrementView(post.postId)
        .then(response => {
          if (response.data?.viewCount) {
            queryClient.setQueryData(['post', slug], (old) => 
              old ? { ...old, viewCount: response.data.viewCount } : old
            )
          }
        })
        .catch(err => console.error('Failed to increment view:', err))
    }
  }, [post?.postId, slug])

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner spinner--lg" />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="container" style={{ paddingTop: 72, paddingBottom: 72 }}>
        <div className="empty-state">
          <h3>Post not found</h3>
          <p>This article may have been removed or the URL is incorrect.</p>
          <Link to="/" className="btn btn--secondary" style={{ marginTop: 16 }}>Back to homepage</Link>
        </div>
      </div>
    )
  }

  const publishedAgo = post.publishedAt
    ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })
    : 'Recently'

  const commentList = Array.isArray(comments)
    ? comments.map(item => item.comment ? { ...item.comment, replies: item.replies || [] } : item)
    : []

  return (
    <div className="page-enter">
      <section className="post-shell">
        <div className="container container--narrow" style={{ paddingTop: 40, paddingBottom: 52 }}>
          <div className="post-header surface" style={{ padding: 28 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <span className="badge badge--primary">{post.readTimeMin || 1} min read</span>
              {post.isFeatured && <span className="badge badge--warning">Featured</span>}
              <span className="badge badge--default">{publishedAgo}</span>
            </div>

            <h1 style={{ marginBottom: 14 }}>{post.title}</h1>
            <p style={{ color: 'var(--ink-600)', fontSize: 16 }}>
              {post.excerpt || 'Read the full story below and join the discussion.'}
            </p>

            <div className="post-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="avatar avatar--md">
                  {author?.avatarUrl ? <img src={author.avatarUrl} alt={author.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (author?.fullName?.slice(0, 1) || 'A')}
                </div>
                <div>
                  <Link to={`/author/${post.authorId}`} style={{ fontWeight: 700 }}>{author?.fullName || `Author #${post.authorId}`}</Link>
                  <div style={{ color: 'var(--ink-500)', fontSize: 13 }}>{post.viewCount || 0} views · {post.likesCount || 0} likes</div>
                </div>
              </div>

              <button
                className={`btn ${isLiked ? 'btn--primary' : 'btn--secondary'}`}
                onClick={handleLikeToggle}
                disabled={liking || unliking}
              >
                {isLiked ? (unliking ? 'Unliking...' : 'Liked ✓') : (liking ? 'Liking...' : 'Like post')}
              </button>
            </div>

            {(categories.length > 0 || tags.length > 0) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                {categories.map(category => (
                  <Link key={category.categoryId} to={`/category/${category.slug}`} className="tag">
                    {category.name}
                  </Link>
                ))}
                {tags.map(tag => (
                  <Link key={tag.tagId} to={`/tag/${tag.slug}`} className="tag">
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {post.featuredImageUrl && (
            <div className="surface" style={{ overflow: 'hidden', marginTop: 20 }}>
              <img src={post.featuredImageUrl} alt={post.title} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} />
            </div>
          )}

          <article className="surface prose" style={{ padding: 28, marginTop: 20 }} dangerouslySetInnerHTML={{ __html: post.content }} />

          <section className="surface" style={{ padding: 28, marginTop: 20 }}>
            <div style={{ marginBottom: 18 }}>
              <span className="eyebrow">Conversation</span>
              <h2 style={{ marginTop: 8 }}>Comments {commentList.length > 0 ? `(${commentList.length})` : ''}</h2>
            </div>

            <div style={{ marginBottom: 20 }}>
              <CommentForm postId={post.postId} />
            </div>

            {commentsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
                <div className="spinner" />
              </div>
            ) : commentList.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <h3>No comments yet</h3>
                <p>Be the first reader to respond.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {commentList.map(comment => (
                  <CommentItem key={comment.commentId} comment={comment} postId={post.postId} />
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      <style>{`
        .post-shell {
          background:
            radial-gradient(circle at top left, rgba(45, 212, 191, 0.12), transparent 24%),
            linear-gradient(180deg, #f8fffd 0%, #fcfbf7 100%);
          min-height: 100vh;
        }
        .post-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: center;
          flex-wrap: wrap;
          margin-top: 18px;
        }
        .comment-row {
          display: flex;
          gap: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--ink-100);
        }
        .comment-row--reply {
          margin-left: 28px;
        }
        .comment-row__meta {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-wrap: wrap;
          margin-bottom: 8px;
          color: var(--ink-500);
          font-size: 13px;
        }
        .comment-row__actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
        }
        .comment-row__actions button {
          color: var(--ink-500);
          font-size: 13px;
        }
      `}</style>
    </div>
  )
}
