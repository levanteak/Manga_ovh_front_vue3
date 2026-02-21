<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { getBookmarks, addBookmark, removeBookmark } from '../api/bookmarks'

const props = defineProps({
  mangaId: {
    type: String,
    required: true
  }
})

const auth = useAuthStore()
const currentStatus = ref(null)
const dropdownOpen = ref(false)
const loading = ref(false)

const statusOptions = [
  { value: 'READING', label: 'Читаю', icon: '📖' },
  { value: 'COMPLETED', label: 'Прочитано', icon: '✅' },
  { value: 'PLANNED', label: 'В планах', icon: '📋' },
  { value: 'DROPPED', label: 'Брошено', icon: '❌' }
]

onMounted(async () => {
  if (!auth.isLoggedIn) return
  try {
    const res = await getBookmarks()
    const bookmarks = res.data.data || []
    const found = bookmarks.find(b => b.mangaId === props.mangaId)
    if (found) currentStatus.value = found.status
  } catch {
    // ignore
  }
})

async function setStatus(status) {
  if (!auth.isLoggedIn) return
  loading.value = true
  try {
    if (currentStatus.value === status) {
      await removeBookmark(props.mangaId)
      currentStatus.value = null
    } else {
      await addBookmark(props.mangaId, status)
      currentStatus.value = status
    }
  } catch {
    // ignore
  } finally {
    loading.value = false
    dropdownOpen.value = false
  }
}

function handleClickOutside(e) {
  if (!e.target.closest('.bookmark-wrapper')) {
    dropdownOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="bookmark-wrapper">
    <button
      class="btn bookmark-btn"
      :class="{ active: currentStatus }"
      @click="dropdownOpen = !dropdownOpen"
      :disabled="!auth.isLoggedIn"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" :fill="currentStatus ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
      {{ currentStatus ? statusOptions.find(s => s.value === currentStatus)?.label : 'В закладки' }}
    </button>

    <div v-if="dropdownOpen" class="bookmark-dropdown">
      <button
        v-for="opt in statusOptions"
        :key="opt.value"
        class="dropdown-item"
        :class="{ selected: currentStatus === opt.value }"
        @click="setStatus(opt.value)"
        :disabled="loading"
      >
        <span>{{ opt.label }}</span>
        <svg v-if="currentStatus === opt.value" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </button>
      <button
        v-if="currentStatus"
        class="dropdown-item remove"
        @click="setStatus(currentStatus)"
        :disabled="loading"
      >
        Удалить из закладок
      </button>
    </div>
  </div>
</template>

<style scoped>
.bookmark-wrapper {
  position: relative;
}

.bookmark-btn {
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

.bookmark-btn:hover {
  border-color: var(--border-light);
  color: var(--text-primary);
}

.bookmark-btn.active {
  background: var(--accent-light);
  border-color: var(--accent);
  color: var(--accent);
}

.bookmark-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 200px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  z-index: 50;
  overflow: hidden;
}

.dropdown-item {
  width: 100%;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all var(--transition);
}

.dropdown-item:hover {
  background: var(--bg-card-hover);
  color: var(--text-primary);
}

.dropdown-item.selected {
  color: var(--accent);
}

.dropdown-item.remove {
  border-top: 1px solid var(--border);
  color: var(--error);
}
</style>
