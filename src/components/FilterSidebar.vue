<script setup>
import { ref, onMounted, watch } from 'vue'
import { getTags } from '../api/manga'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

const tags = ref([])
const mobileOpen = ref(false)

const statuses = ['ONGOING', 'COMPLETED', 'HIATUS', 'DROPPED']
const categories = ['MANGA', 'MANHWA', 'MANHUA', 'WEBTOON', 'DOUJINSHI']
const genres = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life',
  'Sports', 'Supernatural', 'Thriller', 'Psychological',
  'Isekai', 'Mecha', 'Shounen', 'Shoujo', 'Seinen', 'Josei'
]
const sortOptions = [
  { value: 'createdAt', label: 'По дате' },
  { value: 'views', label: 'По просмотрам' },
  { value: 'averageRating', label: 'По рейтингу' },
  { value: 'title', label: 'По названию' }
]

onMounted(async () => {
  try {
    const res = await getTags()
    tags.value = res.data.data || []
  } catch {
    // use empty tags
  }
})

function update(key, value) {
  const newVal = { ...props.modelValue }
  if (value === '' || value === null || value === undefined) {
    delete newVal[key]
  } else {
    newVal[key] = value
  }
  emit('update:modelValue', newVal)
}

function clearAll() {
  emit('update:modelValue', {})
}

const activeCount = ref(0)
watch(() => props.modelValue, (val) => {
  activeCount.value = Object.keys(val).filter(k => val[k] !== '' && val[k] !== undefined).length
}, { immediate: true, deep: true })
</script>

<template>
  <!-- Mobile toggle -->
  <button class="filter-mobile-toggle btn btn-secondary" @click="mobileOpen = !mobileOpen">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="4" y1="6" x2="20" y2="6"/>
      <line x1="4" y1="12" x2="16" y2="12"/>
      <line x1="4" y1="18" x2="12" y2="18"/>
    </svg>
    Фильтры
    <span v-if="activeCount > 0" class="filter-count">{{ activeCount }}</span>
  </button>

  <aside class="filter-sidebar" :class="{ open: mobileOpen }">
    <div class="filter-header">
      <h3>Фильтры</h3>
      <button v-if="activeCount > 0" class="btn btn-ghost btn-sm" @click="clearAll">Сбросить</button>
      <button class="filter-close btn btn-ghost btn-sm" @click="mobileOpen = false">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <!-- Sort -->
    <div class="filter-section">
      <label class="filter-label">Сортировка</label>
      <select
        class="form-select"
        :value="modelValue.sortBy || ''"
        @change="update('sortBy', $event.target.value)"
      >
        <option value="">По умолчанию</option>
        <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>

    <!-- Sort Direction -->
    <div class="filter-section">
      <label class="filter-label">Направление</label>
      <div class="filter-row">
        <button
          class="filter-chip"
          :class="{ active: modelValue.sortDir === 'DESC' || !modelValue.sortDir }"
          @click="update('sortDir', 'DESC')"
        >По убыванию</button>
        <button
          class="filter-chip"
          :class="{ active: modelValue.sortDir === 'ASC' }"
          @click="update('sortDir', 'ASC')"
        >По возрастанию</button>
      </div>
    </div>

    <!-- Status -->
    <div class="filter-section">
      <label class="filter-label">Статус</label>
      <select
        class="form-select"
        :value="modelValue.status || ''"
        @change="update('status', $event.target.value)"
      >
        <option value="">Все</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>

    <!-- Category -->
    <div class="filter-section">
      <label class="filter-label">Категория</label>
      <select
        class="form-select"
        :value="modelValue.category || ''"
        @change="update('category', $event.target.value)"
      >
        <option value="">Все</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <!-- Genre -->
    <div class="filter-section">
      <label class="filter-label">Жанр</label>
      <div class="filter-chips">
        <button
          v-for="g in genres"
          :key="g"
          class="filter-chip"
          :class="{ active: modelValue.genre === g }"
          @click="update('genre', modelValue.genre === g ? '' : g)"
        >{{ g }}</button>
      </div>
    </div>

    <!-- Tags -->
    <div v-if="tags.length" class="filter-section">
      <label class="filter-label">Теги</label>
      <div class="filter-chips">
        <button
          v-for="t in tags"
          :key="t.id"
          class="filter-chip"
          :class="{ active: modelValue.tag === t.name }"
          @click="update('tag', modelValue.tag === t.name ? '' : t.name)"
        >{{ t.name }}</button>
      </div>
    </div>

    <!-- Release Year -->
    <div class="filter-section">
      <label class="filter-label">Год выпуска</label>
      <input
        type="number"
        class="form-input"
        placeholder="2024"
        :value="modelValue.releaseYear || ''"
        @input="update('releaseYear', $event.target.value)"
        min="1900"
        max="2030"
      />
    </div>
  </aside>

  <!-- Mobile backdrop -->
  <div v-if="mobileOpen" class="filter-backdrop" @click="mobileOpen = false"></div>
</template>

<style scoped>
.filter-sidebar {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.filter-header h3 {
  font-size: 1.125rem;
  font-weight: 700;
}

.filter-close {
  display: none;
}

.filter-mobile-toggle {
  display: none;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-chip {
  padding: 5px 12px;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 500;
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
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

.filter-row {
  display: flex;
  gap: 6px;
}

.filter-count {
  background: var(--accent);
  color: #fff;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6875rem;
  font-weight: 700;
}

.filter-backdrop {
  display: none;
}

@media (max-width: 768px) {
  .filter-mobile-toggle {
    display: inline-flex;
    margin-bottom: 16px;
  }

  .filter-sidebar {
    position: fixed;
    top: 0;
    left: -300px;
    width: 280px;
    height: 100vh;
    background: var(--bg-secondary);
    z-index: 200;
    padding: 20px;
    overflow-y: auto;
    transition: left 0.3s ease;
  }

  .filter-sidebar.open {
    left: 0;
  }

  .filter-close {
    display: block;
  }

  .filter-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 199;
  }
}
</style>
