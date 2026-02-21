import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getMangaById } from '../api/manga'

export const useMangaStore = defineStore('manga', () => {
  const cache = ref({})

  async function fetchManga(id) {
    if (cache.value[id]) return cache.value[id]
    const res = await getMangaById(id)
    const manga = res.data.data
    cache.value[id] = manga
    return manga
  }

  function invalidate(id) {
    if (id) {
      delete cache.value[id]
    } else {
      cache.value = {}
    }
  }

  return { cache, fetchManga, invalidate }
})
