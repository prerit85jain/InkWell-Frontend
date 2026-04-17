import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { authAPI } from '../../services/api'

export default function ManageUsers() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')

  const { data: users, isLoading } = useQuery('admin-all-users', () => authAPI.getAllUsers().then(r => r.data))

  const { mutate: changeRole }   = useMutation(({ id, role }) => authAPI.changeUserRole(id, role),  { onSuccess: () => { queryClient.invalidateQueries('admin-all-users'); toast.success('Role updated') } })
  const { mutate: deactivate }   = useMutation(id => authAPI.deactivateUser(id),                    { onSuccess: () => { queryClient.invalidateQueries('admin-all-users'); toast.success('User suspended') } })
  const { mutate: reactivate }   = useMutation(id => authAPI.reactivateUser(id),                    { onSuccess: () => { queryClient.invalidateQueries('admin-all-users'); toast.success('User reactivated') } })
  const { mutate: deleteUser }   = useMutation(id => authAPI.deleteUser(id),                        { onSuccess: () => { queryClient.invalidateQueries('admin-all-users'); toast.success('User deleted') } })

  const filtered = users?.filter(u =>
    !search || u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.username?.toLowerCase().includes(search.toLowerCase())
  ) || []

  const roleBadge = r => {
    const map = { ADMIN: 'badge--danger', AUTHOR: 'badge--primary', READER: 'badge--default' }
    return <span className={`badge ${map[r] || 'badge--default'}`}>{r}</span>
  }

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>👥 Manage Users</h1>
        <p style={{ color: 'var(--ink-500)' }}>{users?.length || 0} total users</p>
      </div>

      <div className="card">
        <div className="card__header">
          <input className="form-input" placeholder="🔍 Search by name, email or username…"
            value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: '360px' }} />
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner spinner--lg" /></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--ink-100)' }}>
                  {['User', 'Role', 'Status', 'Provider', 'Joined', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((user, i) => (
                  <tr key={user.userId} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--ink-100)' : 'none' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar avatar--sm" style={{ background: 'var(--accent-bg)', color: 'var(--accent)', fontSize: '12px', flexShrink: 0 }}>
                          {user.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink-900)' }}>{user.fullName}</p>
                          <p style={{ fontSize: '12px', color: 'var(--ink-400)' }}>{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>{roleBadge(user.role)}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={`badge ${user.isActive ? 'badge--success' : 'badge--danger'}`}>
                        {user.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--ink-500)' }}>{user.provider}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--ink-500)', whiteSpace: 'nowrap' }}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <select className="form-select" style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
                          value={user.role}
                          onChange={e => changeRole({ id: user.userId, role: e.target.value })}>
                          <option value="READER">READER</option>
                          <option value="AUTHOR">AUTHOR</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                        {user.isActive
                          ? <button className="btn btn--secondary btn--sm" onClick={() => deactivate(user.userId)}>Suspend</button>
                          : <button className="btn btn--primary btn--sm"   onClick={() => reactivate(user.userId)}>Activate</button>
                        }
                        <button className="btn btn--danger btn--sm" onClick={() => { if (window.confirm('Permanently delete user?')) deleteUser(user.userId) }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
