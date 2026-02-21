import api from './axios'

export function getRating(mangaId) {
  return api.get(`/api/ratings/${mangaId}`)
}

export function rateManga(mangaId, score) {
  return api.post(`/api/ratings/${mangaId}`, { score })
}
