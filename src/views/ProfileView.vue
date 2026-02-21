<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { getMe, editUser, uploadAvatar } from '../api/user'
import { getBookmarks, removeBookmark } from '../api/bookmarks'
import { getHistory, deleteHistory } from '../api/history'

const auth = useAuthStore()

const activeTab = ref('bookmarks')
const bookmarkFilter = ref('')

// User data
const user = ref(null)
const loadingUser = ref(true)

// Edit form
const editEmail = ref('')
const editPassword = ref('')
const editMessage = ref('')
const editError = ref('')
const editLoading = ref(false)

// Bookmarks
const bookmarks = ref([])
const loadingBookmarks = ref(false)

// History
const history = ref([])
const loadingHistory = ref(false)

const bookmarkStatuses = [
  { value: '', label: 'Все' },
  { value: 'READING', label: 'Читаю' },
  { value: 'COMPLETED', label: 'Прочитано' },
  { value: 'PLANNED', label: 'В планах' },
  { value: 'DROPPED', label: 'Брошено' }
]

const filteredBookmarks = computed(() => {
  if (!bookmarkFilter.value) return bookmarks.value
  return bookmarks.value.filter(b => b.status === bookmarkFilter.value)
})

onMounted(async () => {
  await loadUser()
  await Promise.all([loadBookmarks(), loadHistory()])
})

async function loadUser() {
  loadingUser.value = true
  try {
    const res = await getMe()
    user.value = res.data.data
    editEmail.value = user.value?.email || ''
  } catch {
    // use store data
    user.value = auth.user
    editEmail.value = auth.user?.email || ''
  } finally {
    loadingUser.value = false
  }
}

async function loadBookmarks() {
  loadingBookmarks.value = true
  try {
    const res = await getBookmarks()
    bookmarks.value = res.data.data || []
  } catch {
    bookmarks.value = []
  } finally {
    loadingBookmarks.value = false
  }
}

async function loadHistory() {
  loadingHistory.value = true
  try {
    const res = await getHistory()
    history.value = res.data.data || []
  } catch {
    history.value = []
  } finally {
    loadingHistory.value = false
  }
}

async function handleEditProfile() {
  editError.value = ''
  editMessage.value = ''
  editLoading.value = true

  const payload = {}
  if (editEmail.value.trim()) payload.email = editEmail.value.trim()
  if (editPassword.value) payload.password = editPassword.value

  if (Object.keys(payload).length === 0) {
    editError.value = 'Нечего обновлять'
    editLoading.value = false
    return
  }

  try {
    await editUser(payload)
    editMessage.value = 'Профиль обновлён'
    editPassword.value = ''
    await auth.fetchUser()
  } catch (e) {
    editError.value = e.response?.data?.message || 'Ошибка при обновлении'
  } finally {
    editLoading.value = false
  }
}

async function handleAvatarUpload(event) {
  const file = event.target.files[0]
  if (!file) return
  try {
    await uploadAvatar(file)
    await loadUser()
    await auth.fetchUser()
  } catch {
    editError.value = 'Не удалось загрузить аватар'
  }
}

async function handleRemoveBookmark(mangaId) {
  try {
    await removeBookmark(mangaId)
    bookmarks.value = bookmarks.value.filter(b => b.mangaId !== mangaId)
  } catch {
    // ignore
  }
}

async function handleDeleteHistory(mangaId) {
  try {
    await deleteHistory(mangaId)
    history.value = history.value.filter(h => h.mangaId !== mangaId)
  } catch {
    // ignore
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function statusLabel(status) {
  const map = { READING: 'Читаю', COMPLETED: 'Прочитано', PLANNED: 'В планах', DROPPED: 'Брошено' }
  return map[status] || status
}
</script>

<template>
  <div class="profile container">
    <h1 class="page-title">Профиль</h1>

    <!-- User Card -->
    <div v-if="loadingUser" class="loading-container"><div class="spinner"></div></div>
    <div v-else class="user-card">
      <div class="user-avatar-section">
        <div class="user-avatar">
          <img v-if="user?.avatarUrl" :src="user.avatarUrl" alt="Аватар" />
          <span v-else class="avatar-placeholder">{{ (user?.username || '?').charAt(0).toUpperCase() }}</span>
        </div>
        <label class="btn btn-secondary btn-sm avatar-upload-btn">
          Загрузить аватар
          <input type="file" accept="image/*" @change="handleAvatarUpload" hidden />
        </label>
      </div>
      <div class="user-info">
        <h2>{{ user?.username }}</h2>
        <p class="user-email">{{ user?.email }}</p>
      </div>
    </div>

    <!-- Edit profile form -->
    <div class="edit-section">
      <h3 class="section-title">Редактировать профиль</h3>

      <div v-if="editMessage" class="success-msg">{{ editMessage }}</div>
      <div v-if="editError" class="error-message">{{ editError }}</div>

      <form @submit.prevent="handleEditProfile" class="edit-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input v-model="editEmail" type="email" class="form-input" placeholder="Новый email" />
        </div>
        <div class="form-group">
          <label class="form-label">Новый пароль</label>
          <input v-model="editPassword" type="password" class="form-input" placeholder="Оставьте пустым, чтобы не менять" />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="editLoading">
          {{ editLoading ? 'Сохранение...' : 'Сохранить' }}
        </button>
      </form>
    </div>

    <!-- Tabs -->
    <div class="profile-tabs">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'bookmarks' }"
        @click="activeTab = 'bookmarks'"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
        Закладки
        <span class="tab-count">{{ bookmarks.length }}</span>
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        История
        <span class="tab-count">{{ history.length }}</span>
      </button>
    </div>

    <!-- Bookmarks tab -->
    <div v-if="activeTab === 'bookmarks'" class="tab-content">
      <div class="bookmark-filters">
        <button
          v-for="s in bookmarkStatuses"
          :key="s.value"
          class="filter-chip"
          :class="{ active: bookmarkFilter === s.value }"
          @click="bookmarkFilter = s.value"
        >{{ s.label }}</button>
      </div>

      <div v-if="loadingBookmarks" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="filteredBookmarks.length === 0" class="empty-state">
        <h3>Закладок пока нет</h3>
        <p>Добавляйте мангу в закладки, чтобы не потерять</p>
      </div>
      <div v-else class="items-grid">
        <div v-for="bm in filteredBookmarks" :key="bm.mangaId" class="item-card">
          <router-link :to="`/manga/${bm.mangaId}`" class="item-cover">
            <img :src="bm.coverUrl || '/placeholder-cover.png'" :alt="bm.mangaTitle" />
          </router-link>
          <div class="item-info">
            <router-link :to="`/manga/${bm.mangaId}`" class="item-title">{{ bm.mangaTitle }}</router-link>
            <span class="item-status badge">{{ statusLabel(bm.status) }}</span>
            <span class="item-date">{{ formatDate(bm.updatedAt) }}</span>
          </div>
          <button class="btn btn-ghost btn-sm item-remove" @click="handleRemoveBookmark(bm.mangaId)" title="Удалить">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- History tab -->
    <div v-if="activeTab === 'history'" class="tab-content">
      <div v-if="loadingHistory" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="history.length === 0" class="empty-state">
        <h3>История пуста</h3>
        <p>Начните читать мангу, и она появится здесь</p>
      </div>
      <div v-else class="items-grid">
        <div v-for="h in history" :key="h.mangaId" class="item-card">
          <router-link :to="`/manga/${h.mangaId}`" class="item-cover">
            <img :src="h.coverUrl || '/placeholder-cover.png'" :alt="h.mangaTitle" />
          </router-link>
          <div class="item-info">
            <router-link :to="`/manga/${h.mangaId}`" class="item-title">{{ h.mangaTitle }}</router-link>
            <span class="item-meta">Глава {{ h.chapterNumber }}, стр. {{ h.lastPage + 1 }}</span>
            <span class="item-date">{{ formatDate(h.updatedAt) }}</span>
            <router-link
              v-if="h.chapterId"
              :to="`/manga/${h.mangaId}/chapter/${h.chapterId}`"
              class="btn btn-primary btn-sm"
              style="margin-top: 4px; align-self: flex-start;"
            >Продолжить</router-link>
          </div>
          <button class="btn btn-ghost btn-sm item-remove" @click="handleDeleteHistory(h.mangaId)" title="Удалить">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile {
  padding-top: 32px;
  padding-bottom: 60px;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 24px;
}

/* User card */
.user-card {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  margin-bottom: 32px;
}

.user-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 2rem;
  font-weight: 700;
  color: var(--accent);
}

.user-info h2 {
  font-size: 1.5rem;
  font-weight: 700;
}

.user-email {
  color: var(--text-muted);
  font-size: 0.875rem;
}

/* Edit section */
.edit-section {
  margin-bottom: 40px;
}

.edit-form {
  display: flex;
  gap: 16px;
  align-items: flex-end;
  flex-wrap: wrap;
}

.edit-form .form-group {
  flex: 1;
  min-width: 200px;
  margin-bottom: 0;
}

.success-msg {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: var(--success);
  padding: 10px 16px;
  border-radius: var(--radius);
  font-size: 0.875rem;
  margin-bottom: 12px;
}

/* Tabs */
.profile-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 24px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: none;
  color: var(--text-secondary);
  font-size: 0.9375rem;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  transition: all var(--transition);
  margin-bottom: -1px;
}

.tab-btn:hover {
  color: var(--text-primary);
}

.tab-btn.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.tab-count {
  background: var(--bg-card);
  padding: 2px 8px;
  border-radius: 100px;
  font-size: 0.75rem;
}

/* Bookmark filters */
.bookmark-filters {
  display: flex;
  gap: 6px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-chip {
  padding: 6px 14px;
  border-radius: 100px;
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
}

.filter-chip:hover {
  border-color: var(--border-light);
  color: var(--text-primary);
}

.filter-chip.active {
  background: var(--accent-light);
  border-color: var(--accent);
  color: var(--accent);
}

/* Items grid */
.items-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: var(--bg-card);
  border-radius: var(--radius);
  border: 1px solid transparent;
  transition: all var(--transition);
}

.item-card:hover {
  border-color: var(--border-light);
}

.item-cover {
  width: 50px;
  height: 70px;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.item-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.item-title {
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-title:hover {
  color: var(--accent);
}

.item-status {
  align-self: flex-start;
}

.item-meta {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.item-date {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.item-remove {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity var(--transition);
}

.item-card:hover .item-remove {
  opacity: 1;
}

@media (max-width: 768px) {
  .user-card {
    flex-direction: column;
    text-align: center;
  }

  .edit-form {
    flex-direction: column;
  }

  .edit-form .form-group {
    min-width: auto;
  }

  .profile-tabs {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    white-space: nowrap;
    gap: 0;
  }

  .profile-tabs::-webkit-scrollbar {
    display: none;
  }

  .tab-btn {
    flex-shrink: 0;
    padding: 10px 16px;
    font-size: 0.875rem;
  }

  .bookmark-filters {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    flex-wrap: nowrap;
    scrollbar-width: none;
  }

  .bookmark-filters::-webkit-scrollbar {
    display: none;
  }

  .filter-chip {
    flex-shrink: 0;
  }

  .item-remove {
    opacity: 1;
  }

  .page-title {
    font-size: 1.5rem;
  }
}
</style>
