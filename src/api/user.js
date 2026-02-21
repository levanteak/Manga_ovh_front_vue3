import api from './axios'

export function getMe() {
  return api.get('/api/user/me')
}

export function editUser(payload) {
  return api.post('/api/user/edit', payload)
}

export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/api/user/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function getAllUsers() {
  return api.get('/api/user/all')
}

export function adminDeleteUser(username) {
  return api.post(`/api/user/admin/delete?username=${encodeURIComponent(username)}`)
}
