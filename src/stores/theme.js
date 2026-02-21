import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(localStorage.getItem('theme') !== 'light')

  function toggle() {
    isDark.value = !isDark.value
    const theme = isDark.value ? 'dark' : 'light'
    localStorage.setItem('theme', theme)
    document.documentElement.className = theme
  }

  function init() {
    const saved = localStorage.getItem('theme') || 'dark'
    isDark.value = saved === 'dark'
    document.documentElement.className = saved
  }

  return { isDark, toggle, init }
})
