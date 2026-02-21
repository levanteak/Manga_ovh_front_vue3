<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  chapters: {
    type: Array,
    required: true
  },
  mangaId: {
    type: String,
    required: true
  }
})

const sortAsc = ref(false)

const sortedChapters = computed(() => {
  const arr = [...props.chapters]
  arr.sort((a, b) => sortAsc.value
    ? a.number - b.number
    : b.number - a.number
  )
  return arr
})
</script>

<template>
  <div class="chapter-list">
    <div class="chapter-header">
      <h3 class="section-title">Главы</h3>
      <div class="chapter-actions">
        <span class="chapter-count">{{ chapters.length }} глав</span>
        <button class="btn btn-ghost btn-sm" @click="sortAsc = !sortAsc">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path v-if="sortAsc" d="M12 5v14M5 12l7-7 7 7"/>
            <path v-else d="M12 19V5M5 12l7 7 7-7"/>
          </svg>
          {{ sortAsc ? 'Сначала первые' : 'Сначала последние' }}
        </button>
      </div>
    </div>

    <div v-if="chapters.length === 0" class="empty-chapters">
      Главы пока не добавлены
    </div>

    <div v-else class="chapters-grid">
      <router-link
        v-for="ch in sortedChapters"
        :key="ch.id"
        :to="`/manga/${mangaId}/chapter/${ch.id}`"
        class="chapter-item"
      >
        <div class="chapter-number">
          Глава {{ ch.number }}
        </div>
        <div v-if="ch.title" class="chapter-title">{{ ch.title }}</div>
        <svg class="chapter-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.chapter-list {
  margin-top: 32px;
}

.chapter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.chapter-header .section-title {
  margin-bottom: 0;
}

.chapter-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chapter-count {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.empty-chapters {
  padding: 32px;
  text-align: center;
  color: var(--text-muted);
  background: var(--bg-card);
  border-radius: var(--radius);
}

.chapters-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chapter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--bg-card);
  border-radius: var(--radius);
  color: var(--text-primary);
  transition: all var(--transition);
  border: 1px solid transparent;
}

.chapter-item:hover {
  background: var(--bg-card-hover);
  border-color: var(--border-light);
}

.chapter-number {
  font-weight: 600;
  font-size: 0.9375rem;
  flex-shrink: 0;
}

.chapter-title {
  color: var(--text-secondary);
  font-size: 0.875rem;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chapter-arrow {
  color: var(--text-muted);
  flex-shrink: 0;
  margin-left: auto;
}
</style>
