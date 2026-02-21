<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getMangaById } from '../api/manga'
import { getChapters } from '../api/chapters'
import { getRating, rateManga } from '../api/ratings'
import { getLikes, toggleLike } from '../api/likes'
import { useAuthStore } from '../stores/auth'
import StarRating from '../components/StarRating.vue'
import BookmarkButton from '../components/BookmarkButton.vue'
import ChapterList from '../components/ChapterList.vue'
import CommentSection from '../components/CommentSection.vue'

const route = useRoute()
const auth = useAuthStore()

const manga = ref(null)
const chapters = ref([])
const loading = ref(true)
const error = ref('')

const ratingData = ref({ averageRating: 0, totalRatings: 0, userScore: 0 })
const userScore = ref(0)
const likes = ref(0)
const liked = ref(false)

const mangaId = ref(route.params.id)

watch(() => route.params.id, (newId) => {
  if (newId) {
    mangaId.value = newId
    loadData()
  }
})

onMounted(() => {
  loadData()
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

    // Load rating and likes in parallel (non-blocking)
    loadRatingAndLikes()
  } catch {
    error.value = 'Не удалось загрузить информацию о манге'
  } finally {
    loading.value = false
  }
}

async function loadRatingAndLikes() {
  try {
    const [ratingRes, likesRes] = await Promise.all([
      getRating(mangaId.value).catch(() => null),
      getLikes(mangaId.value).catch(() => null)
    ])
    if (ratingRes) {
      ratingData.value = ratingRes.data.data || { averageRating: 0, totalRatings: 0, userScore: 0 }
      userScore.value = ratingData.value.userScore || 0
    }
    if (likesRes) {
      likes.value = typeof likesRes.data.data === 'number' ? likesRes.data.data : manga.value?.likes || 0
    }
  } catch {
    // ignore
  }
}

async function handleRate(score) {
  if (!auth.isLoggedIn) return
  try {
    await rateManga(mangaId.value, score)
    userScore.value = score
    const res = await getRating(mangaId.value)
    ratingData.value = res.data.data || ratingData.value
  } catch {
    // ignore
  }
}

async function handleLike() {
  if (!auth.isLoggedIn) return
  try {
    await toggleLike(mangaId.value)
    liked.value = !liked.value
    likes.value += liked.value ? 1 : -1
  } catch {
    // ignore
  }
}

function statusLabel(status) {
  const map = {
    ONGOING: 'Онгоинг',
    COMPLETED: 'Завершён',
    HIATUS: 'На паузе',
    DROPPED: 'Заброшен'
  }
  return map[status] || status
}
</script>

<template>
  <div class="manga-detail">
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="container">
      <div class="error-message">{{ error }}</div>
    </div>

    <template v-else-if="manga">
      <!-- Banner -->
      <div class="detail-banner">
        <img :src="manga.coverUrl" :alt="manga.title" />
        <div class="banner-gradient"></div>
      </div>

      <div class="detail-content container">
        <div class="detail-grid">
          <!-- Cover -->
          <div class="detail-cover">
            <img :src="manga.coverUrl || '/placeholder-cover.png'" :alt="manga.title" />
          </div>

          <!-- Info -->
          <div class="detail-info">
            <div class="detail-badges">
              <span class="badge">{{ manga.category }}</span>
              <span class="badge" :class="'status-badge-' + manga.status?.toLowerCase()">
                {{ statusLabel(manga.status) }}
              </span>
            </div>

            <h1 class="detail-title">{{ manga.title }}</h1>
            <p v-if="manga.originalTitle" class="detail-original">{{ manga.originalTitle }}</p>

            <!-- Meta info -->
            <div class="detail-meta-grid">
              <div class="meta-item" v-if="manga.author">
                <span class="meta-label">Автор</span>
                <span class="meta-value">{{ manga.author }}</span>
              </div>
              <div class="meta-item" v-if="manga.artist">
                <span class="meta-label">Художник</span>
                <span class="meta-value">{{ manga.artist }}</span>
              </div>
              <div class="meta-item" v-if="manga.releaseYear">
                <span class="meta-label">Год</span>
                <span class="meta-value">{{ manga.releaseYear }}</span>
              </div>
              <div class="meta-item" v-if="manga.country">
                <span class="meta-label">Страна</span>
                <span class="meta-value">{{ manga.country }}</span>
              </div>
              <div class="meta-item" v-if="manga.publisherName">
                <span class="meta-label">Издатель</span>
                <span class="meta-value">{{ manga.publisherName }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Просмотры</span>
                <span class="meta-value">{{ manga.views?.toLocaleString() }}</span>
              </div>
            </div>

            <!-- Genres -->
            <div v-if="manga.genres?.length" class="detail-genres">
              <router-link
                v-for="g in manga.genres"
                :key="g"
                :to="{ name: 'catalog', query: { genre: g } }"
                class="genre-tag"
              >{{ g }}</router-link>
            </div>

            <!-- Tags -->
            <div v-if="manga.tags?.length" class="detail-tags">
              <span v-for="t in manga.tags" :key="t" class="tag-item">{{ t }}</span>
            </div>

            <!-- Description -->
            <div class="detail-desc">
              <p>{{ manga.description }}</p>
            </div>

            <!-- Actions row -->
            <div class="detail-actions">
              <!-- Rating -->
              <StarRating
                v-model="userScore"
                :average="ratingData.averageRating || manga.averageRating || 0"
                :total-ratings="ratingData.totalRatings || manga.ratingCount || 0"
                :readonly="!auth.isLoggedIn"
                @update:model-value="handleRate"
              />

              <div class="action-buttons">
                <!-- Like -->
                <button class="btn like-btn" :class="{ active: liked }" @click="handleLike" :disabled="!auth.isLoggedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" :fill="liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  {{ likes }}
                </button>

                <!-- Bookmark -->
                <BookmarkButton :manga-id="mangaId" />
              </div>
            </div>

            <!-- Start reading button -->
            <router-link
              v-if="chapters.length > 0"
              :to="`/manga/${mangaId}/chapter/${chapters[chapters.length - 1]?.id || chapters[0]?.id}`"
              class="btn btn-primary btn-lg start-reading"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              Начать читать
            </router-link>
          </div>
        </div>

        <!-- Chapters -->
        <ChapterList :chapters="chapters" :manga-id="mangaId" />

        <!-- Comments -->
        <CommentSection :manga-id="mangaId" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.manga-detail {
  padding-bottom: 60px;
}

/* Banner */
.detail-banner {
  position: relative;
  height: 300px;
  overflow: hidden;
}

.detail-banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(12px) brightness(0.25);
  transform: scale(1.15);
}

.banner-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, var(--bg-primary) 0%, transparent 100%);
}

/* Content */
.detail-content {
  margin-top: -120px;
  position: relative;
  z-index: 1;
}

.detail-grid {
  display: flex;
  gap: 32px;
}

.detail-cover {
  width: 220px;
  flex-shrink: 0;
}

.detail-cover img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.detail-info {
  flex: 1;
  min-width: 0;
}

.detail-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.status-badge-ongoing {
  background: rgba(34, 197, 94, 0.15);
  color: var(--success);
}

.status-badge-completed {
  background: rgba(59, 130, 246, 0.15);
  color: var(--info);
}

.status-badge-hiatus {
  background: rgba(234, 179, 8, 0.15);
  color: var(--warning);
}

.status-badge-dropped {
  background: rgba(239, 68, 68, 0.15);
  color: var(--error);
}

.detail-title {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 4px;
  letter-spacing: -0.5px;
}

.detail-original {
  font-size: 0.9375rem;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.detail-meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.meta-value {
  font-size: 0.875rem;
  font-weight: 500;
}

.detail-genres {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.genre-tag {
  padding: 4px 12px;
  border-radius: 100px;
  background: var(--accent-light);
  color: var(--accent);
  font-size: 0.8125rem;
  font-weight: 500;
  transition: all var(--transition);
}

.genre-tag:hover {
  background: var(--accent);
  color: #fff;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.tag-item {
  padding: 3px 10px;
  border-radius: 100px;
  border: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.75rem;
}

.detail-desc {
  margin-bottom: 24px;
}

.detail-desc p {
  color: var(--text-secondary);
  font-size: 0.9375rem;
  line-height: 1.7;
}

/* Actions */
.detail-actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.like-btn {
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  padding: 8px 16px;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all var(--transition);
}

.like-btn:hover {
  border-color: var(--border-light);
  color: var(--text-primary);
}

.like-btn.active {
  color: var(--error);
  border-color: rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.1);
}

.start-reading {
  width: 100%;
  max-width: 300px;
}

@media (max-width: 768px) {
  .detail-banner {
    height: 200px;
  }

  .detail-content {
    margin-top: -80px;
  }

  .detail-grid {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .detail-cover {
    width: 160px;
  }

  .detail-genres,
  .detail-tags,
  .detail-badges {
    justify-content: center;
  }

  .detail-actions {
    flex-direction: column;
    align-items: center;
  }

  .action-buttons {
    justify-content: center;
  }

  .detail-title {
    font-size: 1.5rem;
  }

  .start-reading {
    max-width: 100%;
  }
}
</style>
