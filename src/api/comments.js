import api from './axios'

export function getComments(mangaId) {
  return api.get(`/api/comments/${mangaId}`)
}

export function postComment(mangaId, content) {
  return api.post(`/api/comments/${mangaId}`, { content })
}
