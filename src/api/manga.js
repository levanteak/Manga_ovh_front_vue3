import api from './axios'

export function getMangaList(params = {}) {
  return api.get('/api/manga', { params })
}

export function getMangaById(id) {
  return api.get(`/api/manga/${id}`)
}

export function createManga(formData) {
  return api.post('/api/manga', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function updateManga(id, formData) {
  return api.put(`/api/manga/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function deleteManga(id) {
  return api.delete(`/api/manga/${id}`)
}

export function searchManga(keyword) {
  return api.get('/api/search', { params: { keyword } })
}

export function getTags() {
  return api.get('/api/tags')
}
