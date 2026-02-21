import api from './axios'

export function getLikes(mangaId) {
  return api.get(`/api/likes/${mangaId}`)
}

export function toggleLike(mangaId) {
  return api.post(`/api/likes/${mangaId}`)
}
