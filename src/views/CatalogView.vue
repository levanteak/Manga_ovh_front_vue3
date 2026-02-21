<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMangaList } from '../api/manga'
import MangaGrid from '../components/MangaGrid.vue'
import FilterSidebar from '../components/FilterSidebar.vue'
import Pagination from '../components/Pagination.vue'

const route = useRoute()
const router = useRouter()

const mangaList = ref([])
const loading = ref(true)
const totalPages = ref(0)
const totalElements = ref(0)
const currentPage = ref(0)
const searchQuery = ref('')
const error = ref('')

const filters = ref({})

// Initialize filters from query params
onMounted(() => {
  const q = route.query
  const f = {}
  if (q.status) f.status = q.status
  if (q.category) f.category = q.category
  if (q.genre) f.genre = q.genre
  if (q.tag) f.tag = q.tag
  if (q.sortBy) f.sortBy = q.sortBy
  if (q.sortDir) f.sortDir = q.sortDir
  if (q.releaseYear) f.releaseYear = q.releaseYear
  filters.value = f
  if (q.page) currentPage.value = parseInt(q.page) || 0
  if (q.q) searchQuery.value = q.q
  fetchManga()
})

watch([filters, currentPage], () => {
  fetchManga()
  updateUrl()
}, { deep: true })

async function fetchManga() {
  loading.value = true
  error.value = ''
  try {
    const params = {
      ...filters.value,
      page: currentPage.value,
      size: 20
    }
    const res = await getMangaList(params)
    const data = res.data.data
    mangaList.value = data?.content || []
    totalPages.value = data?.totalPages || 0
    totalElements.value = data?.totalElements || 0
  } catch {
    error.value = 'Не удалось загрузить каталог'
  } finally {
    loading.value = false
  }
}

function updateUrl() {
  const query = {}
  Object.entries(filters.value).forEach(([k, v]) => {
    if (v) query[k] = v
  })
  if (currentPage.value > 0) query.page = currentPage.value
  router.replace({ query })
}

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ name: 'search', query: { keyword: searchQuery.value.trim() } })
  }
}

function onPageChange(page) {
  currentPage.value = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="catalog container">
    <div class="catalog-header">
      <h1 class="page-title">Каталог</h1>
      <span class="manga-count">{{ totalElements }} тайтлов</span>
    </div>

    <!-- Search bar -->
    <form @submit.prevent="handleSearch" class="catalog-search">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Поиск по каталогу..."
        class="form-input"
      />
      <button type="submit" class="btn btn-primary">Найти</button>
    </form>

    <div class="catalog-layout">
      <FilterSidebar v-model="filters" />

      <div class="catalog-main">
        <div v-if="error" class="error-message">{{ error }}</div>
        <MangaGrid :manga-list="mangaList" :loading="loading" />
        <Pagination
          :current-page="currentPage"
          :total-pages="totalPages"
          @update:current-page="onPageChange"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.catalog {
  padding-top: 32px;
  padding-bottom: 60px;
}

.catalog-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 24px;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.manga-count {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.catalog-search {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  background: var(--bg-secondary);
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
}

.catalog-search svg {
  color: var(--text-muted);
  flex-shrink: 0;
}

.catalog-search .form-input {
  border: none;
  background: transparent;
  flex: 1;
  padding: 8px;
}

.catalog-search .form-input:focus {
  border: none;
}

.catalog-layout {
  display: flex;
  gap: 32px;
}

.catalog-main {
  flex: 1;
  min-width: 0;
}

@media (max-width: 768px) {
  .catalog-layout {
    flex-direction: column;
  }

  .catalog-search {
    flex-wrap: wrap;
  }
}
</style>
