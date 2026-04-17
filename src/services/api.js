import axios from 'axios'

const api = axios.create({ baseURL: '/', timeout: 15000 })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('inkwell_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      const publicPaths = ['/login', '/register', '/']
      const isPublic = publicPaths.some(p => window.location.pathname === p)
        || window.location.pathname.startsWith('/blog/')
        || window.location.pathname.startsWith('/category/')
        || window.location.pathname.startsWith('/tag/')
        || window.location.pathname === '/search'

      if (!isPublic) {
        localStorage.removeItem('inkwell_token')
        localStorage.removeItem('inkwell_user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register:          (data)         => api.post('/auth/register', data),
  login:             (data)         => api.post('/auth/login', data),
  logout:            ()             => api.post('/auth/logout'),
  getProfile:        (userId)       => api.get(`/auth/profile/${userId}`),
  getProfileByToken: (token)        => api.get(`/auth/validate?token=${token}`).then(() =>
    api.get(`/auth/profile/${parseJwtUserId(token)}`)
  ),
  updateProfile:     (userId, data) => api.put(`/auth/profile/${userId}`, data),
  changePassword:    (userId, data) => api.put(`/auth/password/${userId}`, data),
  searchUsers:       (query)        => api.get(`/auth/search?query=${query}`),
  getAllUsers:       ()             => api.get('/auth/admin/users'),
  getUsersByRole:    (role)         => api.get(`/auth/admin/users/role/${role}`),
  changeUserRole:    (userId, role) => api.put(`/auth/admin/users/${userId}/role`, { role }),
  deactivateUser:    (userId)       => api.put(`/auth/admin/users/${userId}/deactivate`),
  reactivateUser:    (userId)       => api.put(`/auth/admin/users/${userId}/reactivate`),
  deleteUser:        (userId)       => api.delete(`/auth/admin/users/${userId}`),
  googleLoginUrl:    ()             => '/oauth2/authorization/google',
  githubLoginUrl:    ()             => '/oauth2/authorization/github',
}

function parseJwtUserId(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.userId
  } catch {
    return null
  }
}

export const postAPI = {
  getPublished:     (page = 0, size = 10) => api.get(`/posts/published?page=${page}&size=${size}`),
  getByIds:         (ids)                  => api.get(`/posts/by-ids?ids=${ids.join(',')}`),
  getBySlug:        (slug)                 => api.get(`/posts/slug/${slug}`),
  getById:          (id)                   => api.get(`/posts/${id}`),
  getByAuthor:      (authorId)             => api.get(`/posts/author/${authorId}`),
  search:           (query)                => api.get(`/posts/search?query=${encodeURIComponent(query)}`),
  create:           (data)                 => api.post('/posts', data),
  update:           (id, data)             => api.put(`/posts/${id}`, data),
  publish:          (id)                   => api.put(`/posts/${id}/publish`),
  unpublish:        (id)                   => api.put(`/posts/${id}/unpublish`),
  archive:          (id)                   => api.put(`/posts/${id}/archive`),
  delete:           (id)                   => api.delete(`/posts/${id}`),
  incrementView:    (id)                   => api.post(`/posts/${id}/view`),
  like:             (id)                   => api.post(`/posts/${id}/like`),
  unlike:           (id)                   => api.delete(`/posts/${id}/like`),
  feature:          (id, featured)         => api.put(`/posts/${id}/feature?featured=${featured}`),
  countByAuthor:    (authorId)             => api.get(`/posts/count/author/${authorId}`),
  countPublished:   ()                     => api.get('/posts/count/published'),
}

export const commentAPI = {
  getThreaded:      (postId)               => api.get(`/comments/post/${postId}/thread`),
  getCount:         (postId)               => api.get(`/comments/count/${postId}`),
  getById:          (id)                   => api.get(`/comments/${id}`),
  getReplies:       (id)                   => api.get(`/comments/${id}/replies`),
  add:              (postId, data)         => api.post(`/comments/post/${postId}`, data),
  update:           (id, data)             => api.put(`/comments/${id}`, data),
  delete:           (id)                   => api.delete(`/comments/${id}`),
  like:             (id)                   => api.post(`/comments/${id}/like`),
  unlike:           (id)                   => api.delete(`/comments/${id}/like`),
  approve:          (id)                   => api.put(`/comments/${id}/approve`),
  reject:           (id)                   => api.put(`/comments/${id}/reject`),
  getForModeration: (postId)               => api.get(`/comments/post/${postId}/moderate`),
  getAllPending:    ()                     => api.get('/comments/admin/pending'),
}

export const categoryAPI = {
  getAll:               ()               => api.get('/categories'),
  getBySlug:            (slug)           => api.get(`/categories/slug/${slug}`),
  create:               (data)           => api.post('/categories', data),
  update:               (id, data)       => api.put(`/categories/${id}`, data),
  delete:               (id)             => api.delete(`/categories/${id}`),
  getAllTags:           ()               => api.get('/tags'),
  getTagBySlug:         (slug)           => api.get(`/tags/slug/${slug}`),
  getTrending:          ()               => api.get('/tags/trending'),
  createTag:            (data)           => api.post('/tags', data),
  deleteTag:            (id)             => api.delete(`/tags/${id}`),
  addTagToPost:         (tagId, postId)  => api.post(`/tags/${tagId}/posts/${postId}`),
  removeTagFromPost:    (tagId, postId)  => api.delete(`/tags/${tagId}/posts/${postId}`),
  getTagsByPost:        (postId)         => api.get(`/tags/post/${postId}`),
  getCategoriesByPost:  (postId)         => api.get(`/categories/post/${postId}`),
  getCategoryPostIds:   (categoryId)     => api.get(`/categories/${categoryId}/post-ids`),
  getTagPostIds:        (tagId)          => api.get(`/tags/${tagId}/post-ids`),
}

export const mediaAPI = {
  upload:          (formData) => api.post('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getById:         (id)            => api.get(`/media/${id}`),
  getByUploader:   (uploaderId)    => api.get(`/media/uploader/${uploaderId}`),
  getByPost:       (postId)        => api.get(`/media/post/${postId}`),
  updateAltText:   (id, data)      => api.put(`/media/${id}/alt-text`, data),
  linkToPost:      (id, postId)    => api.put(`/media/${id}/link`, { postId }),
  unlinkFromPost:  (id)            => api.put(`/media/${id}/unlink`),
  delete:          (id)            => api.delete(`/media/${id}`),
  getAllAdmin:     ()              => api.get('/media/admin/all'),
  cleanup:         ()              => api.delete('/media/admin/cleanup'),
}

export const newsletterAPI = {
  subscribe:       (data)          => api.post('/newsletter/subscribe', data),
  confirm:         (token)         => api.get(`/newsletter/confirm?token=${token}`),
  unsubscribe:     (token)         => api.get(`/newsletter/unsubscribe?token=${token}`),
  updatePrefs:     (id, data)      => api.put(`/newsletter/preferences/${id}`, data),
  getAll:          ()              => api.get('/newsletter/admin/subscribers'),
  getByStatus:     (status)        => api.get(`/newsletter/admin/subscribers/status/${status}`),
  sendCampaign:    (data)          => api.post('/newsletter/admin/send', data),
  getCount:        ()              => api.get('/newsletter/admin/count'),
}

export const notificationAPI = {
  getForUser:      (userId)        => api.get(`/notifications/recipient/${userId}`),
  getUnread:       (userId)        => api.get(`/notifications/recipient/${userId}/unread`),
  getUnreadCount:  (userId)        => api.get(`/notifications/recipient/${userId}/count`),
  markRead:        (id)            => api.put(`/notifications/${id}/read`),
  markAllRead:     (userId)        => api.put(`/notifications/recipient/${userId}/read-all`),
  delete:          (id)            => api.delete(`/notifications/${id}`),
  deleteRead:      (userId)        => api.delete(`/notifications/recipient/${userId}/read`),
  send:            (data)          => api.post('/notifications/send', data),
  sendBulk:        (data)          => api.post('/notifications/send-bulk', data),
  getAll:          ()              => api.get('/notifications/admin/all'),
}

export default api
