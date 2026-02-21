<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMangaList } from '../api/manga'
import MangaGrid from '../components/MangaGrid.vue'

const router = useRouter()

const popular = ref([])
const latest = ref([])
const heroManga = ref(null)
const loading = ref(true)
const error = ref('')

const genres = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Supernatural',
  'Isekai', 'Shounen', 'Seinen'
]

onMounted(async () => {
  try {
    const [popRes, latRes] = await Promise.all([
      getMangaList({ sortBy: 'views', sortDir: 'DESC', size: 10, page: 0 }),
      getMangaList({ sortBy: 'createdAt', sortDir: 'DESC', size: 10, page: 0 })
    ])

    popular.value = popRes.data.data?.content || []
    latest.value = latRes.data.data?.content || []

    if (popular.value.length > 0) {
      heroManga.value = popular.value[0]
    }
  } catch (e) {
    error.value = 'Не удалось загрузить данные'
  } finally {
    loading.value = false
  }
})

function goToGenre(genre) {
  router.push({ name: 'catalog', query: { genre } })
}
</script>

<template>
  <div class="home">
    <!-- Hero Section -->
    <section v-if="heroManga" class="hero">
      <div class="hero-bg">
        <img :src="heroManga.coverUrl" :alt="heroManga.title" />
        <div class="hero-gradient"></div>
      </div>
      <div class="hero-content container">
        <div class="hero-info">
          <div class="hero-badges">
            <span class="badge">{{ heroManga.category }}</span>
            <span v-if="heroManga.status" class="badge badge-outline">{{ heroManga.status }}</span>
          </div>
          <h1 class="hero-title">{{ heroManga.title }}</h1>
          <p class="hero-desc">{{ heroManga.description?.slice(0, 200) }}{{ heroManga.description?.length > 200 ? '...' : '' }}</p>
          <div class="hero-meta">
            <span v-if="heroManga.averageRating" class="hero-rating">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              {{ heroManga.averageRating.toFixed(1) }}
            </span>
            <span class="hero-views">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              {{ heroManga.views?.toLocaleString() }}
            </span>
          </div>
          <router-link :to="`/manga/${heroManga.id}`" class="btn btn-primary btn-lg">
            Читать
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Genre chips -->
    <section class="genres-section container">
      <div class="genres-row">
        <button
          v-for="g in genres"
          :key="g"
          class="genre-chip"
          @click="goToGenre(g)"
        >{{ g }}</button>
      </div>
    </section>

    <div v-if="error" class="container">
      <div class="error-message">{{ error }}</div>
    </div>

    <!-- Popular -->
    <section class="section container">
      <div class="section-header">
        <h2 class="section-title">Популярное</h2>
        <router-link to="/catalog?sortBy=views&sortDir=DESC" class="see-all">
          Смотреть все
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </router-link>
      </div>
      <MangaGrid :manga-list="popular" :loading="loading" />
    </section>

    <!-- Latest -->
    <section class="section container">
      <div class="section-header">
        <h2 class="section-title">Последние обновления</h2>
        <router-link to="/catalog?sortBy=createdAt&sortDir=DESC" class="see-all">
          Смотреть все
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </router-link>
      </div>
      <MangaGrid :manga-list="latest" :loading="loading" />
    </section>
  </div>
</template>

<style scoped>
.home {
  padding-bottom: 60px;
}

/* Hero */
.hero {
  position: relative;
  min-height: 480px;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  margin-bottom: 32px;
}

.hero-bg {
  position: absolute;
  inset: 0;
}

.hero-bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(8px) brightness(0.3);
  transform: scale(1.1);
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    var(--bg-primary) 0%,
    rgba(15, 15, 15, 0.8) 40%,
    rgba(15, 15, 15, 0.4) 100%
  );
}

.hero-content {
  position: relative;
  z-index: 1;
  padding: 60px 24px;
  width: 100%;
}

.hero-info {
  max-width: 600px;
}

.hero-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.hero-desc {
  color: var(--text-secondary);
  font-size: 0.9375rem;
  line-height: 1.6;
  margin-bottom: 16px;
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.hero-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--warning);
  font-weight: 700;
  font-size: 0.9375rem;
}

.hero-views {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

/* Genres */
.genres-section {
  margin-bottom: 40px;
}

.genres-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 8px;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.genres-row::-webkit-scrollbar {
  display: none;
}

.genre-chip {
  padding: 8px 18px;
  border-radius: 100px;
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  font-size: 0.8125rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: all var(--transition);
}

.genre-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-light);
}

/* Sections */
.section {
  margin-bottom: 48px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-header .section-title {
  margin-bottom: 0;
}

.see-all {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color var(--transition);
}

.see-all:hover {
  color: var(--accent);
}

@media (max-width: 768px) {
  .hero {
    min-height: 380px;
  }

  .hero-title {
    font-size: 1.75rem;
  }

  .hero-desc {
    display: none;
  }
}
</style>
