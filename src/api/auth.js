import api from './axios'

export function login(username, password) {
  return api.post('/api/auth/login', { username, password })
}

export function register(payload) {
  const data = {
    username: payload.username,
    email: payload.email,
    password: payload.password,
    role: payload.role || 'USER',
    age: payload.age
  }
  if (payload.role === 'PUBLISHER') {
    data.publisherName = payload.publisherName
    data.publisherCountry = payload.publisherCountry
    data.publisherWebsite = payload.publisherWebsite
  }
  return api.post('/api/auth/register', data)
}

export function telegramLogin(data) {
  return api.post('/api/auth/telegram', data)
}
