import api from './axios'

export function getChapters(mangaId) {
  return api.get(`/api/chapters/${mangaId}`)
}

export function createChapter(mangaId, payload) {
  return api.post(`/api/chapters/${mangaId}`, payload)
}

export function getPages(chapterId) {
  return api.get(`/api/pages/${chapterId}`)
}

export function uploadPages(chapterId, formData) {
  return api.post(`/api/pages/${chapterId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
