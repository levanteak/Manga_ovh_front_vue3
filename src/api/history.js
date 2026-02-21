import api from './axios'

export function getHistory() {
  return api.get('/api/history')
}

export function saveProgress(mangaId, chapterId, lastPage) {
  return api.post('/api/history', { mangaId, chapterId, lastPage })
}

export function deleteHistory(mangaId) {
  return api.delete(`/api/history/${mangaId}`)
}
