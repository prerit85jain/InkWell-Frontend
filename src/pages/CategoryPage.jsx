import { Link, useParams } from 'react-router-dom'
import { useQuery } from 'react-query'
import { categoryAPI, postAPI } from '../services/api'
import PostCard from '../components/blog/PostCard'

function TaxonomyPage({ mode }) {
  const { slug } = useParams()
  const isCategory = mode === 'category'

  const { data: taxonomy, isLoading: taxonomyLoading } = useQuery(
    [mode, slug],
    () => (
      isCategory
        ? categoryAPI.getBySlug(slug).then(r => r.data)
        : categoryAPI.getTagBySlug(slug).then(r => r.data)
    )
  )

  const { data: postIds = [], isLoading: idsLoading } = useQuery(
    [`${mode}-post-ids`, taxonomy?.categoryId || taxonomy?.tagId],
    () => (
      isCategory
        ? categoryAPI.getCategoryPostIds(taxonomy.categoryId).then(r => r.data || [])
        : categoryAPI.getTagPostIds(taxonomy.tagId).then(r => r.data || [])
    ),
    { enabled: !!taxonomy }
  )

  const { data: posts = [], isLoading: postsLoading } = useQuery(
    [`${mode}-posts`, postIds.join(',')],
    () => postAPI.getByIds(postIds).then(r => r.data || []),
    { enabled: postIds.length > 0 }
  )

  const isLoading = taxonomyLoading || idsLoading || (postIds.length > 0 && postsLoading)
  const title = isCategory ? taxonomy?.name || slug : `#${taxonomy?.name || slug}`
  const subtitle = isCategory
    ? taxonomy?.description || 'Browse all posts assigned to this category.'
    : `${taxonomy?.postCount || postIds.length || 0} post assignments for this tag.`

  return (
    <div className="page-enter">
      <section className="page-hero">
        <div className="container">
          <div className="page-hero__content">
            <span className="eyebrow">{isCategory ? 'Category archive' : 'Tag archive'}</span>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '72px 0' }}>
            <div className="spinner spinner--lg" />
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <h3>No published posts found</h3>
            <p>This archive exists, but there are no currently published posts attached to it.</p>
            <Link to="/" className="btn btn--secondary" style={{ marginTop: 16 }}>Back to homepage</Link>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 20, color: 'var(--ink-500)' }}>
              Showing {posts.length} published post{posts.length === 1 ? '' : 's'}.
            </div>
            <div className="grid-3">
              {posts.map(post => (
                <PostCard key={post.postId} post={post} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function CategoryPage() {
  return <TaxonomyPage mode="category" />
}

export function TagPage() {
  return <TaxonomyPage mode="tag" />
}

export default CategoryPage
