<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['update:currentPage'])

const pages = computed(() => {
  const total = props.totalPages
  const current = props.currentPage
  const items = []

  if (total <= 7) {
    for (let i = 0; i < total; i++) items.push(i)
    return items
  }

  items.push(0)

  if (current > 3) items.push('...')

  const start = Math.max(1, current - 1)
  const end = Math.min(total - 2, current + 1)

  for (let i = start; i <= end; i++) items.push(i)

  if (current < total - 4) items.push('...')

  items.push(total - 1)
  return items
})

function goTo(page) {
  if (page >= 0 && page < props.totalPages && page !== props.currentPage) {
    emit('update:currentPage', page)
  }
}
</script>

<template>
  <div v-if="totalPages > 1" class="pagination">
    <button
      class="page-btn prev"
      :disabled="currentPage === 0"
      @click="goTo(currentPage - 1)"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    </button>

    <template v-for="(p, i) in pages" :key="i">
      <span v-if="p === '...'" class="page-dots">...</span>
      <button
        v-else
        class="page-btn"
        :class="{ active: p === currentPage }"
        @click="goTo(p)"
      >
        {{ p + 1 }}
      </button>
    </template>

    <button
      class="page-btn next"
      :disabled="currentPage >= totalPages - 1"
      @click="goTo(currentPage + 1)"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-top: 32px;
}

.page-btn {
  min-width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all var(--transition);
  cursor: pointer;
}

.page-btn:hover:not(:disabled):not(.active) {
  background: var(--bg-card-hover);
  color: var(--text-primary);
  border-color: var(--border-light);
}

.page-btn.active {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
}

.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-dots {
  padding: 0 8px;
  color: var(--text-muted);
}
</style>
