<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getMangaList, updateManga, deleteManga } from '../api/manga'
import { getAllUsers, adminDeleteUser } from '../api/user'
import { getTags, createTag } from '../api/tags'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const activeTab = ref('manga')
const error = ref('')
const successMsg = ref('')

// ---- Tab 1: Manga ----
const mangaList = ref([])
const mangaLoading = ref(false)
const mangaPage = ref(0)
const mangaTotalPages = ref(1)

async function fetchManga(page = 0) {
  mangaLoading.value = true
  error.value = ''
  try {
    const res = await getMangaList({ page, size: 20 })
    const data = res.data.data
    if (data?.content) {
      mangaList.value = data.content
      mangaTotalPages.value = data.totalPages || 1
      mangaPage.value = data.number || page
    } else {
      mangaList.value = Array.isArray(data) ? data : []
    }
  } catch (e) {
    error.value = 'Не удалось загрузить манги'
  } finally {
    mangaLoading.value = false
  }
}

// Edit manga
const editingManga = ref(null)
const editForm = reactive({
  title: '',
  originalTitle: '',
  description: '',
  status: 'ONGOING',
  category: 'MANGA',
  releaseYear: new Date().getFullYear(),
  country: '',
  author: '',
  artist: '',
  publisherName: '',
  genres: [],
  tags: [],
  cover: null
})
const editCoverPreview = ref('')
const editGenreInput = ref('')
const editTagInput = ref('')
const editSubmitting = ref(false)

function openEditManga(manga) {
  editingManga.value = manga
  editForm.title = manga.title || ''
  editForm.originalTitle = manga.originalTitle || ''
  editForm.description = manga.description || ''
  editForm.status = manga.status || 'ONGOING'
  editForm.category = manga.category || 'MANGA'
  editForm.releaseYear = manga.releaseYear || new Date().getFullYear()
  editForm.country = manga.country || ''
  editForm.author = manga.author || ''
  editForm.artist = manga.artist || ''
  editForm.publisherName = manga.publisherName || ''
  editForm.genres = manga.genres ? [...manga.genres] : []
  editForm.tags = manga.tags ? [...manga.tags] : []
  editForm.cover = null
  editCoverPreview.value = manga.coverUrl || manga.cover || ''
}

function closeEditManga() {
  editingManga.value = null
}

function onEditCoverChange(e) {
  const file = e.target.files[0]
  if (file) {
    editForm.cover = file
    editCoverPreview.value = URL.createObjectURL(file)
  }
}

function addEditGenre() {
  const val = editGenreInput.value.trim()
  if (val && !editForm.genres.includes(val)) {
    editForm.genres.push(val)
  }
  editGenreInput.value = ''
}

function removeEditGenre(g) {
  editForm.genres = editForm.genres.filter(x => x !== g)
}

function addEditTag() {
  const val = editTagInput.value.trim()
  if (val && !editForm.tags.includes(val)) {
    editForm.tags.push(val)
  }
  editTagInput.value = ''
}

function removeEditTag(t) {
  editForm.tags = editForm.tags.filter(x => x !== t)
}

async function submitEditManga() {
  editSubmitting.value = true
  error.value = ''
  try {
    const fd = new FormData()
    if (editForm.cover) fd.append('cover', editForm.cover)
    fd.append('title', editForm.title)
    if (editForm.originalTitle) fd.append('originalTitle', editForm.originalTitle)
    fd.append('description', editForm.description)
    fd.append('status', editForm.status)
    fd.append('category', editForm.category)
    fd.append('releaseYear', editForm.releaseYear)
    fd.append('country', editForm.country)
    fd.append('author', editForm.author)
    fd.append('artist', editForm.artist)
    fd.append('publisherName', editForm.publisherName)
    editForm.genres.forEach(g => fd.append('genres', g))
    editForm.tags.forEach(t => fd.append('tags', t))

    await updateManga(editingManga.value.id, fd)
    showSuccess('Манга обновлена')
    editingManga.value = null
    fetchManga(mangaPage.value)
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при обновлении манги'
  } finally {
    editSubmitting.value = false
  }
}

async function handleDeleteManga(id) {
  if (!confirm('Удалить эту мангу?')) return
  try {
    await deleteManga(id)
    showSuccess('Манга удалена')
    fetchManga(mangaPage.value)
  } catch (e) {
    error.value = 'Ошибка при удалении манги'
  }
}

// ---- Tab 2: Users ----
const userList = ref([])
const usersLoading = ref(false)

async function fetchUsers() {
  usersLoading.value = true
  error.value = ''
  try {
    const res = await getAllUsers()
    userList.value = res.data.data || res.data || []
  } catch (e) {
    error.value = 'Не удалось загрузить пользователей'
  } finally {
    usersLoading.value = false
  }
}

async function handleDeleteUser(username) {
  if (username === auth.user?.username) {
    error.value = 'Нельзя удалить самого себя'
    return
  }
  if (!confirm(`Удалить пользователя ${username}?`)) return
  try {
    await adminDeleteUser(username)
    showSuccess('Пользователь удалён')
    fetchUsers()
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при удалении пользователя'
  }
}

// ---- Tab 3: Tags ----
const tagList = ref([])
const tagsLoading = ref(false)
const newTagName = ref('')
const tagCreating = ref(false)

async function fetchTags() {
  tagsLoading.value = true
  error.value = ''
  try {
    const res = await getTags()
    tagList.value = res.data.data || res.data || []
  } catch (e) {
    error.value = 'Не удалось загрузить теги'
  } finally {
    tagsLoading.value = false
  }
}

async function handleCreateTag() {
  const name = newTagName.value.trim()
  if (!name) return
  tagCreating.value = true
  error.value = ''
  try {
    await createTag(name)
    showSuccess('Тег создан')
    newTagName.value = ''
    fetchTags()
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при создании тега'
  } finally {
    tagCreating.value = false
  }
}

// ---- Utils ----
function showSuccess(msg) {
  successMsg.value = msg
  setTimeout(() => { successMsg.value = '' }, 3000)
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('ru-RU')
}

function switchTab(tab) {
  activeTab.value = tab
  error.value = ''
  if (tab === 'manga') fetchManga()
  if (tab === 'users') fetchUsers()
  if (tab === 'tags') fetchTags()
}

onMounted(() => {
  fetchManga()
})
</script>

<template>
  <div class="dashboard container">
    <h1 class="section-title">Панель администратора</h1>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab-btn" :class="{ active: activeTab === 'manga' }" @click="switchTab('manga')">Манги</button>
      <button class="tab-btn" :class="{ active: activeTab === 'users' }" @click="switchTab('users')">Пользователи</button>
      <button class="tab-btn" :class="{ active: activeTab === 'tags' }" @click="switchTab('tags')">Теги</button>
    </div>

    <!-- Messages -->
    <div v-if="error" class="error-message">{{ error }}</div>
    <div v-if="successMsg" class="toast toast-success">{{ successMsg }}</div>

    <!-- Tab 1: Manga -->
    <div v-if="activeTab === 'manga'" class="tab-content">
      <!-- Edit modal overlay -->
      <div v-if="editingManga" class="modal-overlay" @click.self="closeEditManga">
        <div class="modal">
          <div class="modal-header">
            <h2>Редактировать мангу</h2>
            <button class="btn btn-ghost btn-sm" @click="closeEditManga">&times;</button>
          </div>
          <form class="modal-body" @submit.prevent="submitEditManga">
            <div class="form-grid">
              <div class="form-group form-full">
                <label class="form-label">Обложка</label>
                <input type="file" accept="image/*" class="form-input" @change="onEditCoverChange" />
                <img v-if="editCoverPreview" :src="editCoverPreview" alt="preview" class="cover-preview" />
              </div>

              <div class="form-group">
                <label class="form-label">Название *</label>
                <input v-model="editForm.title" type="text" class="form-input" required />
              </div>

              <div class="form-group">
                <label class="form-label">Оригинальное название</label>
                <input v-model="editForm.originalTitle" type="text" class="form-input" />
              </div>

              <div class="form-group form-full">
                <label class="form-label">Описание *</label>
                <textarea v-model="editForm.description" class="form-input form-textarea" rows="4" required></textarea>
              </div>

              <div class="form-group">
                <label class="form-label">Статус</label>
                <select v-model="editForm.status" class="form-select">
                  <option value="ONGOING">ONGOING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="HIATUS">HIATUS</option>
                  <option value="DROPPED">DROPPED</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Категория</label>
                <select v-model="editForm.category" class="form-select">
                  <option value="MANGA">MANGA</option>
                  <option value="MANHWA">MANHWA</option>
                  <option value="MANHUA">MANHUA</option>
                  <option value="WEBTOON">WEBTOON</option>
                  <option value="DOUJINSHI">DOUJINSHI</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Год выпуска</label>
                <input v-model.number="editForm.releaseYear" type="number" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Страна</label>
                <input v-model="editForm.country" type="text" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Автор</label>
                <input v-model="editForm.author" type="text" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Художник</label>
                <input v-model="editForm.artist" type="text" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Издатель</label>
                <input v-model="editForm.publisherName" type="text" class="form-input" />
              </div>

              <!-- Genres -->
              <div class="form-group form-full">
                <label class="form-label">Жанры</label>
                <div class="tag-input-wrapper">
                  <div class="tags-list">
                    <span v-for="g in editForm.genres" :key="g" class="tag-chip">
                      {{ g }}
                      <button type="button" class="tag-remove" @click="removeEditGenre(g)">&times;</button>
                    </span>
                  </div>
                  <input
                    v-model="editGenreInput"
                    type="text"
                    class="form-input"
                    placeholder="Жанр + Enter"
                    @keydown.enter.prevent="addEditGenre"
                  />
                </div>
              </div>

              <!-- Tags -->
              <div class="form-group form-full">
                <label class="form-label">Теги</label>
                <div class="tag-input-wrapper">
                  <div class="tags-list">
                    <span v-for="t in editForm.tags" :key="t" class="tag-chip">
                      {{ t }}
                      <button type="button" class="tag-remove" @click="removeEditTag(t)">&times;</button>
                    </span>
                  </div>
                  <input
                    v-model="editTagInput"
                    type="text"
                    class="form-input"
                    placeholder="Тег + Enter"
                    @keydown.enter.prevent="addEditTag"
                  />
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" :disabled="editSubmitting">
                {{ editSubmitting ? 'Сохранение...' : 'Обновить' }}
              </button>
              <button type="button" class="btn btn-secondary" @click="closeEditManga">Отмена</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Manga table -->
      <div v-if="mangaLoading" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="mangaList.length === 0" class="empty-state">
        <h3>Нет манг</h3>
      </div>
      <div v-else>
        <div class="manga-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Обложка</th>
                <th>Название</th>
                <th>Статус</th>
                <th>Категория</th>
                <th>Просмотры</th>
                <th>Рейтинг</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="manga in mangaList" :key="manga.id">
                <td>
                  <img
                    v-if="manga.coverUrl || manga.cover"
                    :src="manga.coverUrl || manga.cover"
                    alt="cover"
                    class="table-cover"
                  />
                  <div v-else class="table-cover-placeholder"></div>
                </td>
                <td>{{ manga.title }}</td>
                <td><span class="badge">{{ manga.status }}</span></td>
                <td>{{ manga.category }}</td>
                <td>{{ manga.views ?? 0 }}</td>
                <td>{{ manga.rating != null ? manga.rating.toFixed(1) : '-' }}</td>
                <td class="actions-cell">
                  <button class="btn btn-secondary btn-sm" @click="openEditManga(manga)">Изменить</button>
                  <button class="btn btn-danger btn-sm" @click="handleDeleteManga(manga.id)">Удалить</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="mangaTotalPages > 1" class="pagination">
          <button
            class="btn btn-secondary btn-sm"
            :disabled="mangaPage <= 0"
            @click="fetchManga(mangaPage - 1)"
          >Назад</button>
          <span class="page-info">{{ mangaPage + 1 }} / {{ mangaTotalPages }}</span>
          <button
            class="btn btn-secondary btn-sm"
            :disabled="mangaPage >= mangaTotalPages - 1"
            @click="fetchManga(mangaPage + 1)"
          >Далее</button>
        </div>
      </div>
    </div>

    <!-- Tab 2: Users -->
    <div v-if="activeTab === 'users'" class="tab-content">
      <div v-if="usersLoading" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="userList.length === 0" class="empty-state">
        <h3>Нет пользователей</h3>
      </div>
      <div v-else class="manga-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Имя пользователя</th>
              <th>Email</th>
              <th>Роль</th>
              <th>Дата регистрации</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in userList" :key="u.username">
              <td>{{ u.username }}</td>
              <td>{{ u.email }}</td>
              <td><span class="badge">{{ u.role }}</span></td>
              <td>{{ formatDate(u.createdAt) }}</td>
              <td>
                <button
                  class="btn btn-danger btn-sm"
                  :disabled="u.username === auth.user?.username"
                  @click="handleDeleteUser(u.username)"
                >
                  {{ u.username === auth.user?.username ? 'Вы' : 'Удалить' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 3: Tags -->
    <div v-if="activeTab === 'tags'" class="tab-content">
      <div class="card tag-create-card">
        <form class="tag-create-form" @submit.prevent="handleCreateTag">
          <input
            v-model="newTagName"
            type="text"
            class="form-input"
            placeholder="Название тега"
          />
          <button type="submit" class="btn btn-primary btn-sm" :disabled="tagCreating || !newTagName.trim()">
            {{ tagCreating ? 'Создание...' : 'Создать' }}
          </button>
        </form>
      </div>

      <div v-if="tagsLoading" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="tagList.length === 0" class="empty-state">
        <h3>Нет тегов</h3>
      </div>
      <div v-else class="tags-grid">
        <span v-for="tag in tagList" :key="tag.id || tag.name" class="tag-chip tag-chip-lg">
          {{ tag.name || tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  padding-top: 32px;
  padding-bottom: 60px;
  min-height: calc(100vh - var(--nav-height));
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border);
}

.tab-btn {
  padding: 12px 20px;
  background: none;
  color: var(--text-secondary);
  font-size: 0.9375rem;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  transition: all var(--transition);
  border-radius: 0;
}

.tab-btn:hover {
  color: var(--text-primary);
}

.tab-btn.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.tab-content {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Table */
.manga-table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.data-table th,
.data-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  font-size: 0.875rem;
}

.data-table th {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.8125rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table tbody tr:hover {
  background: var(--bg-secondary);
}

.table-cover {
  width: 48px;
  height: 64px;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

.table-cover-placeholder {
  width: 48px;
  height: 64px;
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
}

.actions-cell {
  display: flex;
  gap: 8px;
  align-items: center;
}

.btn-danger {
  background: var(--error);
  color: #fff;
}

.btn-danger:hover {
  background: #dc2626;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}

.page-info {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 16px;
  overflow-y: auto;
}

.modal {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 720px;
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
}

.modal-header h2 {
  font-size: 1.125rem;
  font-weight: 600;
}

.modal-body {
  padding: 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-full {
  grid-column: 1 / -1;
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.cover-preview {
  margin-top: 12px;
  max-width: 200px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

/* Tag input */
.tag-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--accent-light);
  color: var(--accent);
  border-radius: 100px;
  font-size: 0.8125rem;
  font-weight: 500;
}

.tag-chip-lg {
  padding: 6px 14px;
  font-size: 0.875rem;
}

.tag-remove {
  background: none;
  color: var(--accent);
  font-size: 1rem;
  line-height: 1;
  padding: 0 2px;
  opacity: 0.7;
}

.tag-remove:hover {
  opacity: 1;
}

/* Cards */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
}

.tag-create-card {
  margin-bottom: 20px;
}

.tag-create-form {
  display: flex;
  gap: 12px;
  align-items: center;
}

.tag-create-form .form-input {
  flex: 1;
  max-width: 400px;
}

.tags-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .tabs {
    overflow-x: auto;
  }

  .tab-btn {
    white-space: nowrap;
    padding: 10px 14px;
    font-size: 0.875rem;
  }

  .modal {
    margin: 16px;
  }
}
</style>
