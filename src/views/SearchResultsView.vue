<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchManga } from '../api/manga'

const route = useRoute()
const router = useRouter()

const results = ref([])
const loading = ref(false)
const error = ref('')
const keyword = ref(route.query.keyword || '')
const searchInput = ref(route.query.keyword || '')

watch(() => route.query.keyword, (newKeyword) => {
  if (newKeyword) {
    keyword.value = newKeyword
    searchInput.value = newKeyword
    doSearch()
  }
})

onMounted(() => {
  if (keyword.value) {
    doSearch()
  }
})

async function doSearch() {
  if (!keyword.value.trim()) return
  loading.value = true
  error.value = ''
  try {
    const res = await searchManga(keyword.value.trim())
    results.value = res.data.data || []
  } catch {
    error.value = 'Ошибка при поиске. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  const q = searchInput.value.trim()
  if (q) {
    router.push({ name: 'search', query: { keyword: q } })
  }
}
</script>

<template>
  <div class="search-page container">
    <h1 class="page-title">Поиск</h1>

    <form @submit.prevent="handleSearch" class="search-bar">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
      <input
        v-model="searchInput"
        type="text"
        class="form-input"
        placeholder="Поиск манги..."
      />
      <button type="submit" class="btn btn-primary">Найти</button>
    </form>

    <div v-if="keyword" class="search-info">
      Результаты по запросу: <strong>"{{ keyword }}"</strong>
      <span v-if="!loading"> ({{ results.length }})</span>
    </div>

    <div v-if="error" class="error-message">{{ error }}</div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <div v-else-if="results.length === 0 && keyword" class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
      <h3>Ничего не найдено</h3>
      <p>Попробуйте другой запрос</p>
    </div>

    <div v-else class="search-results">
      <router-link
        v-for="item in results"
        :key="item.id"
        :to="`/manga/${item.id}`"
        class="result-card"
      >
        <div class="result-info">
          <h3 class="result-title">{{ item.title }}</h3>
          <p v-if="item.description" class="result-desc">
            {{ item.description.slice(0, 150) }}{{ item.description.length > 150 ? '...' : '' }}
          </p>
          <div v-if="item.genres?.length" class="result-genres">
            <span v-for="g in item.genres" :key="g" class="genre-tag">{{ g }}</span>
          </div>
        </div>
        <svg class="result-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.search-page {
  padding-top: 32px;
  padding-bottom: 60px;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 24px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--bg-secondary);
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  margin-bottom: 24px;
}

.search-bar svg {
  color: var(--text-muted);
  flex-shrink: 0;
}

.search-bar .form-input {
  border: none;
  background: transparent;
  flex: 1;
  padding: 8px;
}

.search-info {
  font-size: 0.9375rem;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.search-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.result-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--bg-card);
  border-radius: var(--radius);
  border: 1px solid transparent;
  transition: all var(--transition);
  color: var(--text-primary);
}

.result-card:hover {
  border-color: var(--border-light);
  background: var(--bg-card-hover);
}

.result-info {
  flex: 1;
  min-width: 0;
}

.result-title {
  font-size: 1.0625rem;
  font-weight: 600;
  margin-bottom: 6px;
}

.result-desc {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 8px;
}

.result-genres {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.genre-tag {
  padding: 2px 8px;
  border-radius: 100px;
  background: var(--accent-light);
  color: var(--accent);
  font-size: 0.6875rem;
  font-weight: 600;
}

.result-arrow {
  color: var(--text-muted);
  flex-shrink: 0;
}
</style>
