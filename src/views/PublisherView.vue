<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getMangaList, createManga, updateManga, deleteManga } from '../api/manga'
import { getChapters, createChapter, uploadPages } from '../api/chapters'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const activeTab = ref('my-manga')
const loading = ref(false)
const error = ref('')
const successMsg = ref('')

// ---- Tab 1: My Manga ----
const myMangaList = ref([])
const myMangaLoading = ref(false)

async function fetchMyManga() {
  myMangaLoading.value = true
  error.value = ''
  try {
    const res = await getMangaList({ publisherName: auth.user?.publisherName })

    myMangaList.value = res.data.data?.content || res.data.data || []
  } catch (e) {
    error.value = 'Не удалось загрузить список манг'
  } finally {
    myMangaLoading.value = false
  }
}

// Edit mode
const editingManga = ref(null)

function startEdit(manga) {
  editingManga.value = manga
  mangaForm.title = manga.title || ''
  mangaForm.originalTitle = manga.originalTitle || ''
  mangaForm.description = manga.description || ''
  mangaForm.status = manga.status || 'ONGOING'
  mangaForm.category = manga.category || 'MANGA'
  mangaForm.releaseYear = manga.releaseYear || new Date().getFullYear()
  mangaForm.country = manga.country || ''
  mangaForm.author = manga.author || ''
  mangaForm.artist = manga.artist || ''
  mangaForm.publisherName = manga.publisherName || ''
  mangaForm.genres = manga.genres ? [...manga.genres] : []
  mangaForm.tags = manga.tags ? [...manga.tags] : []
  mangaForm.cover = null
  coverPreview.value = manga.coverUrl || manga.cover || ''
  activeTab.value = 'add-manga'
}

async function handleDeleteManga(id) {
  if (!confirm('Удалить эту мангу?')) return
  try {
    await deleteManga(id)
    myMangaList.value = myMangaList.value.filter(m => m.id !== id)
    showSuccess('Манга удалена')
  } catch (e) {
    error.value = 'Ошибка при удалении'
  }
}

// ---- Tab 2: Add/Edit Manga ----
const mangaForm = reactive({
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

const coverPreview = ref('')
const genreInput = ref('')
const tagInput = ref('')
const submitting = ref(false)

function onCoverChange(e) {
  const file = e.target.files[0]
  if (file) {
    mangaForm.cover = file
    coverPreview.value = URL.createObjectURL(file)
  }
}

function addGenre() {
  const val = genreInput.value.trim()
  if (val && !mangaForm.genres.includes(val)) {
    mangaForm.genres.push(val)
  }
  genreInput.value = ''
}

function removeGenre(g) {
  mangaForm.genres = mangaForm.genres.filter(x => x !== g)
}

function addTag() {
  const val = tagInput.value.trim()
  if (val && !mangaForm.tags.includes(val)) {
    mangaForm.tags.push(val)
  }
  tagInput.value = ''
}

function removeTag(t) {
  mangaForm.tags = mangaForm.tags.filter(x => x !== t)
}

async function submitManga() {
  submitting.value = true
  error.value = ''
  try {
    const fd = new FormData()
    if (mangaForm.cover) fd.append('cover', mangaForm.cover)
    fd.append('title', mangaForm.title)
    if (mangaForm.originalTitle) fd.append('originalTitle', mangaForm.originalTitle)
    fd.append('description', mangaForm.description)
    fd.append('status', mangaForm.status)
    fd.append('category', mangaForm.category)
    fd.append('releaseYear', mangaForm.releaseYear)
    fd.append('country', mangaForm.country)
    fd.append('author', mangaForm.author)
    fd.append('artist', mangaForm.artist)
    fd.append('publisherName', mangaForm.publisherName)
    mangaForm.genres.forEach(g => fd.append('genres', g))
    mangaForm.tags.forEach(t => fd.append('tags', t))

    if (editingManga.value) {
      await updateManga(editingManga.value.id, fd)
      showSuccess('Манга обновлена')
      editingManga.value = null
    } else {
      await createManga(fd)
      showSuccess('Манга создана')
    }
    resetMangaForm()
    activeTab.value = 'my-manga'
    fetchMyManga()
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при сохранении манги'
  } finally {
    submitting.value = false
  }
}

function resetMangaForm() {
  mangaForm.title = ''
  mangaForm.originalTitle = ''
  mangaForm.description = ''
  mangaForm.status = 'ONGOING'
  mangaForm.category = 'MANGA'
  mangaForm.releaseYear = new Date().getFullYear()
  mangaForm.country = ''
  mangaForm.author = ''
  mangaForm.artist = ''
  mangaForm.publisherName = ''
  mangaForm.genres = []
  mangaForm.tags = []
  mangaForm.cover = null
  coverPreview.value = ''
  editingManga.value = null
}

// ---- Tab 3: Chapters ----
const selectedMangaId = ref('')
const chapterList = ref([])
const chaptersLoading = ref(false)

const chapterForm = reactive({
  number: 1,
  title: ''
})
const chapterSubmitting = ref(false)

const pageUploadChapterId = ref(null)
const pageFiles = ref(null)
const pageUploading = ref(false)

const selectedMangaList = computed(() => myMangaList.value)

async function fetchChapters() {
  if (!selectedMangaId.value) return
  chaptersLoading.value = true
  error.value = ''
  try {
    const res = await getChapters(selectedMangaId.value)
    chapterList.value = res.data.data || res.data || []
  } catch (e) {
    error.value = 'Не удалось загрузить главы'
  } finally {
    chaptersLoading.value = false
  }
}

async function submitChapter() {
  if (!selectedMangaId.value) return
  chapterSubmitting.value = true
  error.value = ''
  try {
    await createChapter(selectedMangaId.value, {
      number: chapterForm.number,
      title: chapterForm.title
    })
    showSuccess('Глава добавлена')
    chapterForm.number++
    chapterForm.title = ''
    fetchChapters()
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при создании главы'
  } finally {
    chapterSubmitting.value = false
  }
}

function openPageUpload(chapterId) {
  pageUploadChapterId.value = pageUploadChapterId.value === chapterId ? null : chapterId
  pageFiles.value = null
}

function onPageFilesChange(e) {
  pageFiles.value = e.target.files
}

async function submitPages() {
  if (!pageUploadChapterId.value || !pageFiles.value?.length) return
  pageUploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    for (let i = 0; i < pageFiles.value.length; i++) {
      fd.append('images', pageFiles.value[i])
    }
    await uploadPages(pageUploadChapterId.value, fd)
    showSuccess('Страницы загружены')
    pageUploadChapterId.value = null
    pageFiles.value = null
  } catch (e) {
    error.value = e.response?.data?.message || 'Ошибка при загрузке страниц'
  } finally {
    pageUploading.value = false
  }
}

// ---- Utils ----
function showSuccess(msg) {
  successMsg.value = msg
  setTimeout(() => { successMsg.value = '' }, 3000)
}

onMounted(() => {
  fetchMyManga()
})
</script>

<template>
  <div class="dashboard container">
    <h1 class="section-title">Панель издателя</h1>

    <!-- Tabs -->
    <div class="tabs">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'my-manga' }"
        @click="activeTab = 'my-manga'; fetchMyManga()"
      >Мои манги</button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'add-manga' }"
        @click="activeTab = 'add-manga'; resetMangaForm()"
      >Добавить мангу</button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'chapters' }"
        @click="activeTab = 'chapters'"
      >Главы</button>
    </div>

    <!-- Messages -->
    <div v-if="error" class="error-message">{{ error }}</div>
    <div v-if="successMsg" class="toast toast-success">{{ successMsg }}</div>

    <!-- Tab 1: My Manga -->
    <div v-if="activeTab === 'my-manga'" class="tab-content">
      <div v-if="myMangaLoading" class="loading-container"><div class="spinner"></div></div>
      <div v-else-if="myMangaList.length === 0" class="empty-state">
        <h3>Нет манг</h3>
        <p>Вы ещё не добавили ни одной манги</p>
      </div>
      <div v-else class="manga-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Обложка</th>
              <th>Название</th>
              <th>Статус</th>
              <th>Категория</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="manga in myMangaList" :key="manga.id">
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
              <td class="actions-cell">
                <button class="btn btn-secondary btn-sm" @click="startEdit(manga)">Изменить</button>
                <button class="btn btn-danger btn-sm" @click="handleDeleteManga(manga.id)">Удалить</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 2: Add / Edit Manga -->
    <div v-if="activeTab === 'add-manga'" class="tab-content">
      <h2 class="form-title">{{ editingManga ? 'Редактировать мангу' : 'Добавить мангу' }}</h2>
      <form class="manga-form" @submit.prevent="submitManga">
        <div class="form-grid">
          <!-- Cover -->
          <div class="form-group form-full">
            <label class="form-label">Обложка</label>
            <input type="file" accept="image/*" class="form-input" @change="onCoverChange" />
            <img v-if="coverPreview" :src="coverPreview" alt="preview" class="cover-preview" />
          </div>

          <div class="form-group">
            <label class="form-label">Название *</label>
            <input v-model="mangaForm.title" type="text" class="form-input" required />
          </div>

          <div class="form-group">
            <label class="form-label">Оригинальное название</label>
            <input v-model="mangaForm.originalTitle" type="text" class="form-input" />
          </div>

          <div class="form-group form-full">
            <label class="form-label">Описание *</label>
            <textarea v-model="mangaForm.description" class="form-input form-textarea" rows="4" required></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Статус</label>
            <select v-model="mangaForm.status" class="form-select">
              <option value="ONGOING">ONGOING</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="HIATUS">HIATUS</option>
              <option value="DROPPED">DROPPED</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Категория</label>
            <select v-model="mangaForm.category" class="form-select">
              <option value="MANGA">MANGA</option>
              <option value="MANHWA">MANHWA</option>
              <option value="MANHUA">MANHUA</option>
              <option value="WEBTOON">WEBTOON</option>
              <option value="DOUJINSHI">DOUJINSHI</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Год выпуска</label>
            <input v-model.number="mangaForm.releaseYear" type="number" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Страна</label>
            <input v-model="mangaForm.country" type="text" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Автор</label>
            <input v-model="mangaForm.author" type="text" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Художник</label>
            <input v-model="mangaForm.artist" type="text" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Издатель</label>
            <input v-model="mangaForm.publisherName" type="text" class="form-input" />
          </div>

          <!-- Genres tag input -->
          <div class="form-group form-full">
            <label class="form-label">Жанры</label>
            <div class="tag-input-wrapper">
              <div class="tags-list">
                <span v-for="g in mangaForm.genres" :key="g" class="tag-chip">
                  {{ g }}
                  <button type="button" class="tag-remove" @click="removeGenre(g)">&times;</button>
                </span>
              </div>
              <input
                v-model="genreInput"
                type="text"
                class="form-input"
                placeholder="Введите жанр и нажмите Enter"
                @keydown.enter.prevent="addGenre"
              />
            </div>
          </div>

          <!-- Tags tag input -->
          <div class="form-group form-full">
            <label class="form-label">Теги</label>
            <div class="tag-input-wrapper">
              <div class="tags-list">
                <span v-for="t in mangaForm.tags" :key="t" class="tag-chip">
                  {{ t }}
                  <button type="button" class="tag-remove" @click="removeTag(t)">&times;</button>
                </span>
              </div>
              <input
                v-model="tagInput"
                type="text"
                class="form-input"
                placeholder="Введите тег и нажмите Enter"
                @keydown.enter.prevent="addTag"
              />
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? 'Сохранение...' : (editingManga ? 'Обновить' : 'Создать') }}
          </button>
          <button v-if="editingManga" type="button" class="btn btn-secondary" @click="resetMangaForm">Отмена</button>
        </div>
      </form>
    </div>

    <!-- Tab 3: Chapters -->
    <div v-if="activeTab === 'chapters'" class="tab-content">
      <div class="form-group">
        <label class="form-label">Выберите мангу</label>
        <select v-model="selectedMangaId" class="form-select" @change="fetchChapters">
          <option value="">-- Выберите --</option>
          <option v-for="m in selectedMangaList" :key="m.id" :value="m.id">{{ m.title }}</option>
        </select>
      </div>

      <template v-if="selectedMangaId">
        <!-- Add chapter form -->
        <div class="card chapter-add-card">
          <h3>Добавить главу</h3>
          <form class="chapter-form" @submit.prevent="submitChapter">
            <div class="form-group">
              <label class="form-label">Номер</label>
              <input v-model.number="chapterForm.number" type="number" class="form-input" required />
            </div>
            <div class="form-group">
              <label class="form-label">Название</label>
              <input v-model="chapterForm.title" type="text" class="form-input" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm" :disabled="chapterSubmitting">
              {{ chapterSubmitting ? 'Добавление...' : 'Добавить' }}
            </button>
          </form>
        </div>

        <!-- Chapters list -->
        <div v-if="chaptersLoading" class="loading-container"><div class="spinner"></div></div>
        <div v-else-if="chapterList.length === 0" class="empty-state">
          <h3>Нет глав</h3>
        </div>
        <div v-else class="chapters-list">
          <div v-for="ch in chapterList" :key="ch.id" class="card chapter-card">
            <div class="chapter-info">
              <span class="chapter-number">Глава {{ ch.number }}</span>
              <span v-if="ch.title" class="chapter-title-text">{{ ch.title }}</span>
            </div>
            <button class="btn btn-secondary btn-sm" @click="openPageUpload(ch.id)">
              {{ pageUploadChapterId === ch.id ? 'Скрыть' : 'Загрузить страницы' }}
            </button>

            <!-- Page upload sub-form -->
            <div v-if="pageUploadChapterId === ch.id" class="page-upload">
              <input type="file" accept="image/*" multiple class="form-input" @change="onPageFilesChange" />
              <button
                class="btn btn-primary btn-sm"
                :disabled="pageUploading || !pageFiles?.length"
                @click="submitPages"
              >
                {{ pageUploading ? 'Загрузка...' : 'Загрузить' }}
              </button>
            </div>
          </div>
        </div>
      </template>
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
  padding-bottom: 0;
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

/* Form */
.form-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 20px;
}

.manga-form {
  background: var(--bg-card);
  padding: 24px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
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

/* Chapters */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
}

.chapter-add-card {
  margin-bottom: 20px;
}

.chapter-add-card h3 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.chapter-form {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.chapter-form .form-group {
  margin-bottom: 0;
  flex: 1;
  min-width: 120px;
}

.chapters-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chapter-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.chapter-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.chapter-number {
  font-weight: 600;
  font-size: 0.9375rem;
}

.chapter-title-text {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.page-upload {
  width: 100%;
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.page-upload .form-input {
  flex: 1;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .chapter-form {
    flex-direction: column;
    align-items: stretch;
  }

  .tabs {
    overflow-x: auto;
  }

  .tab-btn {
    white-space: nowrap;
    padding: 10px 14px;
    font-size: 0.875rem;
  }
}
</style>
