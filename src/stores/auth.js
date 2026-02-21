import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister } from '../api/auth'
import { getMe } from '../api/user'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => user.value?.username || '')

  async function login(usernameVal, password) {
    const res = await apiLogin(usernameVal, password)
    const t = res.data.data.token
    token.value = t
    localStorage.setItem('token', t)
    await fetchUser()
  }

  async function register(payload) {
    await apiRegister(payload)
  }

  async function fetchUser() {
    try {
      const res = await getMe()
      user.value = res.data.data
      localStorage.setItem('user', JSON.stringify(user.value))
    } catch {
      // token might be invalid
    }
  }

  async function setToken(t) {
    token.value = t
    localStorage.setItem('token', t)
    await fetchUser()
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    isLoggedIn,
    username,
    login,
    register,
    fetchUser,
    setToken,
    logout
  }
})
