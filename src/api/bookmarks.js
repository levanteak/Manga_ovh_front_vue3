import api from './axios'

export function getBookmarks(status) {
  const params = {}
  if (status) params.status = status
  return api.get('/api/bookmarks', { params })
}

export function addBookmark(mangaId, status) {
  return api.post(`/api/bookmarks/${mangaId}`, { status })
}

export function removeBookmark(mangaId) {
  return api.delete(`/api/bookmarks/${mangaId}`)
}
