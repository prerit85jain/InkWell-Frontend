import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from 'react-query'
import { postAPI } from '../services/api'
import PostCard from '../components/blog/PostCard'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [input, setInput] = useState(initialQuery)
  const query = initialQuery.trim()

  const { data: results = [], isLoading } = useQuery(
    ['search', query],
    () => postAPI.search(query).then(r => Array.isArray(r.data) ? r.data : r.data?.content || []),
    { enabled: query.length >= 2 }
  )

  const handleSubmit = event => {
    event.preventDefault()
    const next = input.trim()
    if (!next) {
      setSearchParams({})
      return
    }
    setSearchParams({ q: next })
  }

  const quickFilters = ['design systems', 'spring boot', 'productivity', 'writing tips']

  return (
    <div className="page-enter">
      <section className="page-hero">
        <div className="container">
          <div className="page-hero__content">
            <span className="eyebrow">Reader tools</span>
            <h1>Search the publishing network</h1>
            <p>Find articles by title or content without breaking on empty or unexpected response shapes.</p>
          </div>

          <div className="surface" style={{ padding: 24, maxWidth: 880, marginTop: 24 }}>
            <form onSubmit={handleSubmit} className="search-layout">
              <input
                className="form-input"
                placeholder="Search for posts, topics, or keywords"
                value={input}
                onChange={event => setInput(event.target.value)}
              />
              <button type="submit" className="btn btn--primary">Search</button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
              {quickFilters.map(term => (
                <button
                  key={term}
                  type="button"
                  className="tag"
                  onClick={() => {
                    setInput(term)
                    setSearchParams({ q: term })
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        {!query && (
          <div className="empty-state">
            <h3>Start with a keyword</h3>
            <p>Use the search box above to browse the content library quickly on any screen size.</p>
          </div>
        )}

        {query && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
              <div>
                <span className="eyebrow">Results</span>
                <h2 style={{ marginTop: 6 }}>{isLoading ? 'Searching...' : `${results.length} match${results.length === 1 ? '' : 'es'}`}</h2>
              </div>
              <p style={{ color: 'var(--ink-500)', alignSelf: 'end' }}>
                Query: <strong>{query}</strong>
              </p>
            </div>

            {isLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '72px 0' }}>
                <div className="spinner spinner--lg" />
              </div>
            ) : results.length === 0 ? (
              <div className="empty-state">
                <h3>No posts found</h3>
                <p>Try a broader term, or head back to the homepage to browse by category and trending tags.</p>
              </div>
            ) : (
              <div className="grid-3">
                {results.map(post => (
                  <PostCard key={post.postId} post={post} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .search-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 12px;
        }
        @media (max-width: 640px) {
          .search-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
