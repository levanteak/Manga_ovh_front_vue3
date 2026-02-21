import api from './axios'

export function getTags() {
  return api.get('/api/tags')
}

export function createTag(name) {
  return api.post(`/api/tags?name=${encodeURIComponent(name)}`)
}
