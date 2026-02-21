<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPages } from '../api/chapters'
import { getChapters } from '../api/chapters'
import { getMangaById } from '../api/manga'
import { saveProgress } from '../api/history'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const mangaId = ref(route.params.id)
const chapterId = ref(route.params.chapterId)

const manga = ref(null)
const pages = ref([])
const chapters = ref([])
const loading = ref(true)
const error = ref('')
const currentPage = ref(0)
const readingMode = ref('vertical') // vertical | single

const sortedChapters = computed(() => {
  return [...chapters.value].sort((a, b) => a.number - b.number)
})

const currentChapterIndex = computed(() => {
  return sortedChapters.value.findIndex(c => c.id === chapterId.value)
})

const currentChapter = computed(() => {
  return sortedChapters.value[currentChapterIndex.value] || null
})

const prevChapter = computed(() => {
  const idx = currentChapterIndex.value
  return idx > 0 ? sortedChapters.value[idx - 1] : null
})

const nextChapter = computed(() => {
  const idx = currentChapterIndex.value
  return idx < sortedChapters.value.length - 1 ? sortedChapters.value[idx + 1] : null
})

watch(() => route.params.chapterId, (newId) => {
  if (newId && newId !== chapterId.value) {
    chapterId.value = newId
    loadPages()
  }
})

onMounted(async () => {
  await loadData()
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const [mangaRes, chaptersRes] = await Promise.all([
      getMangaById(mangaId.value),
      getChapters(mangaId.value)
    ])
    manga.value = mangaRes.data.data
    chapters.value = chaptersRes.data.data || []
    await loadPages()
  } catch {
    error.value = 'Не удалось загрузить читалку'
  } finally {
    loading.value = false
  }
}

async function loadPages() {
  loading.value = true
  try {
    const res = await getPages(chapterId.value)
    pages.value = (res.data.data || []).sort((a, b) => a.pageNumber - b.pageNumber)
    currentPage.value = 0
    window.scrollTo({ top: 0 })
    trackProgress()
  } catch {
    error.value = 'Не удалось загрузить страницы'
  } finally {
    loading.value = false
  }
}

function goToChapter(chapter) {
  if (chapter) {
    router.push(`/manga/${mangaId.value}/chapter/${chapter.id}`)
  }
}

function handleKeyDown(e) {
  if (readingMode.value !== 'single') return
  if (e.key === 'ArrowLeft') prevPage()
  if (e.key === 'ArrowRight') nextPage()
}

function prevPage() {
  if (currentPage.value > 0) {
    currentPage.value--
    trackProgress()
  } else if (prevChapter.value) {
    goToChapter(prevChapter.value)
  }
}

function nextPage() {
  if (currentPage.value < pages.value.length - 1) {
    currentPage.value++
    trackProgress()
  } else if (nextChapter.value) {
    goToChapter(nextChapter.value)
  }
}

let progressTimer = null
function trackProgress() {
  if (!auth.isLoggedIn) return
  clearTimeout(progressTimer)
  progressTimer = setTimeout(() => {
    saveProgress(mangaId.value, chapterId.value, currentPage.value).catch(() => {})
  }, 2000)
}

function toggleMode() {
  readingMode.value = readingMode.value === 'vertical' ? 'single' : 'vertical'
}
</script>

<template>
  <div class="reader">
    <!-- Top Bar -->
    <div class="reader-topbar">
      <div class="topbar-inner container">
        <router-link :to="`/manga/${mangaId}`" class="topbar-back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          <span class="topbar-title">{{ manga?.title }}</span>
        </router-link>

        <div class="topbar-controls">
          <!-- Chapter selector -->
          <select
            class="chapter-select"
            :value="chapterId"
            @change="goToChapter(sortedChapters.find(c => c.id === $event.target.value))"
          >
            <option
              v-for="ch in sortedChapters"
              :key="ch.id"
              :value="ch.id"
            >Глава {{ ch.number }}{{ ch.title ? ': ' + ch.title : '' }}</option>
          </select>

          <!-- Nav buttons -->
          <button class="btn btn-ghost btn-sm" :disabled="!prevChapter" @click="goToChapter(prevChapter)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <button class="btn btn-ghost btn-sm" :disabled="!nextChapter" @click="goToChapter(nextChapter)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>

          <!-- Mode toggle -->
          <button class="btn btn-ghost btn-sm" @click="toggleMode" :title="readingMode === 'vertical' ? 'Постраничный режим' : 'Вертикальный режим'">
            <svg v-if="readingMode === 'vertical'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <line x1="12" y1="3" x2="12" y2="21"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="container" style="padding-top: 40px;">
      <div class="error-message">{{ error }}</div>
    </div>

    <!-- No pages -->
    <div v-else-if="pages.length === 0" class="empty-state" style="padding-top: 80px;">
      <h3>Страницы не найдены</h3>
      <p>Эта глава ещё не содержит страниц</p>
    </div>

    <!-- Vertical mode -->
    <div v-else-if="readingMode === 'vertical'" class="reader-vertical">
      <div class="vertical-pages">
        <img
          v-for="page in pages"
          :key="page.pageNumber"
          :src="page.imageUrl"
          :alt="`Страница ${page.pageNumber}`"
          loading="lazy"
          class="page-image"
        />
      </div>
    </div>

    <!-- Single page mode -->
    <div v-else class="reader-single" @click="nextPage">
      <div class="single-page-container">
        <img
          :src="pages[currentPage]?.imageUrl"
          :alt="`Страница ${currentPage + 1}`"
          class="page-image-single"
        />
        <div class="page-indicator">
          {{ currentPage + 1 }} / {{ pages.length }}
        </div>
      </div>

      <div class="single-nav">
        <button class="nav-zone nav-prev" @click.stop="prevPage" aria-label="Предыдущая страница">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button class="nav-zone nav-next" @click.stop="nextPage" aria-label="Следующая страница">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Bottom nav -->
    <div v-if="!loading && pages.length > 0" class="reader-bottombar">
      <div class="bottombar-inner container">
        <button
          class="btn btn-secondary btn-sm"
          :disabled="!prevChapter"
          @click="goToChapter(prevChapter)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Предыдущая глава
        </button>
        <span class="chapter-label">
          Глава {{ currentChapter?.number }}
        </span>
        <button
          class="btn btn-secondary btn-sm"
          :disabled="!nextChapter"
          @click="goToChapter(nextChapter)"
        >
          Следующая глава
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reader {
  min-height: 100vh;
  background: #000;
}

/* Top bar */
.reader-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--nav-bg);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  padding: 10px 0;
}

.topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-back {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-primary);
  flex-shrink: 1;
  min-width: 0;
}

.topbar-title {
  font-weight: 600;
  font-size: 0.9375rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.chapter-select {
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-size: 0.8125rem;
  max-width: 200px;
  cursor: pointer;
}

/* Vertical mode */
.reader-vertical {
  max-width: 900px;
  margin: 0 auto;
}

.vertical-pages {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.page-image {
  width: 100%;
  height: auto;
  display: block;
}

/* Single mode */
.reader-single {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: calc(100vh - 120px);
  cursor: pointer;
}

.single-page-container {
  position: relative;
  max-width: 900px;
  width: 100%;
}

.page-image-single {
  width: 100%;
  height: auto;
  display: block;
}

.page-indicator {
  position: fixed;
  bottom: 70px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  padding: 6px 16px;
  border-radius: 100px;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  z-index: 20;
}

.single-nav {
  position: fixed;
  inset: 80px 0 60px 0;
  display: flex;
  z-index: 10;
  pointer-events: none;
}

.nav-zone {
  flex: 1;
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: transparent;
  cursor: pointer;
  pointer-events: auto;
  transition: color 0.2s;
}

.nav-prev {
  justify-content: flex-start;
  padding-left: 16px;
}

.nav-next {
  justify-content: flex-end;
  padding-right: 16px;
}

.nav-zone:hover {
  color: rgba(255, 255, 255, 0.5);
}

/* Bottom bar */
.reader-bottombar {
  background: var(--nav-bg);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--border);
  padding: 12px 0;
}

.bottombar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.chapter-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
}

@media (max-width: 768px) {
  .reader-vertical {
    max-width: 100%;
  }

  .topbar-inner {
    flex-wrap: wrap;
    gap: 8px;
  }

  .topbar-back {
    flex: 1 1 100%;
    order: 1;
  }

  .topbar-title {
    max-width: 200px;
  }

  .topbar-controls {
    flex: 1 1 100%;
    order: 2;
    justify-content: space-between;
  }

  .chapter-select {
    max-width: none;
    flex: 1;
  }

  .single-page-container {
    max-width: 100%;
  }

  .bottombar-inner {
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }

  .bottombar-inner .btn {
    font-size: 0.75rem;
    padding: 8px 12px;
  }

  .chapter-label {
    width: 100%;
    text-align: center;
    order: -1;
  }
}
</style>
