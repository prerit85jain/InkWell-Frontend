import { useMutation, useQuery, useQueryClient } from 'react-query'
import { formatDistanceToNow } from 'date-fns'
import { notificationAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function NotificationsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: notifications = [], isLoading } = useQuery(
    ['notifications', user?.userId],
    () => notificationAPI.getForUser(user.userId).then(r => r.data || []),
    { enabled: !!user?.userId }
  )

  const refresh = () => {
    queryClient.invalidateQueries(['notifications', user?.userId])
    queryClient.invalidateQueries(['unread', user?.userId])
  }

  const { mutate: markRead } = useMutation(
    id => notificationAPI.markRead(id),
    { onSuccess: refresh }
  )

  const { mutate: markAllRead, isLoading: markingAll } = useMutation(
    () => notificationAPI.markAllRead(user.userId),
    { onSuccess: refresh }
  )

  const unreadCount = notifications.filter(item => !item.isRead).length

  return (
    <div className="page-enter">
      <section className="page-hero">
        <div className="container">
          <div className="page-hero__content">
            <span className="eyebrow">Reader center</span>
            <h1>Notifications</h1>
            <p>Keep up with replies, approvals, and account activity in one place.</p>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div className="surface" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>Inbox</h2>
              <p style={{ color: 'var(--ink-500)' }}>
                {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
              </p>
            </div>
            <button className="btn btn--secondary" onClick={() => markAllRead()} disabled={markingAll || unreadCount === 0}>
              Mark all as read
            </button>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '56px 0' }}>
              <div className="spinner spinner--lg" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <h3>No notifications yet</h3>
              <p>Your updates will appear here as readers and editors interact with your account.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {notifications.map(item => (
                <article
                  key={item.notificationId}
                  className="surface"
                  style={{
                    padding: 18,
                    borderColor: item.isRead ? 'var(--ink-200)' : 'rgba(13, 148, 136, 0.28)',
                    background: item.isRead ? '#fff' : 'linear-gradient(135deg, rgba(240,253,250,0.95), rgba(255,255,255,1))'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                        <span className={`badge ${item.isRead ? 'badge--default' : 'badge--primary'}`}>
                          {item.type || 'Update'}
                        </span>
                        <span style={{ color: 'var(--ink-400)', fontSize: 13 }}>
                          {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 'Just now'}
                        </span>
                      </div>
                      <p style={{ marginBottom: 0, color: 'var(--ink-700)' }}>
                        {item.message || 'A new activity update is available.'}
                      </p>
                    </div>
                    {!item.isRead && (
                      <button className="btn btn--ghost btn--sm" onClick={() => markRead(item.notificationId)}>
                        Mark read
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
