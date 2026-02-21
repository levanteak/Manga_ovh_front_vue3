<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0
  },
  average: {
    type: Number,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const hovered = ref(0)

function setRating(score) {
  if (props.readonly) return
  emit('update:modelValue', score)
}
</script>

<template>
  <div class="star-rating">
    <div class="stars-row">
      <button
        v-for="i in 10"
        :key="i"
        class="star-btn"
        :class="{
          filled: i <= (hovered || modelValue),
          readonly: readonly
        }"
        @mouseenter="!readonly && (hovered = i)"
        @mouseleave="hovered = 0"
        @click="setRating(i)"
        :aria-label="`Оценка ${i}`"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" :fill="i <= (hovered || modelValue) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      </button>
    </div>
    <div class="rating-info">
      <span class="rating-value">{{ average.toFixed(1) }}</span>
      <span class="rating-count">{{ totalRatings }} оценок</span>
    </div>
  </div>
</template>

<style scoped>
.star-rating {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stars-row {
  display: flex;
  gap: 2px;
}

.star-btn {
  background: none;
  border: none;
  padding: 2px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s ease;
}

.star-btn:hover:not(.readonly) {
  transform: scale(1.15);
}

.star-btn.filled {
  color: var(--warning);
}

.star-btn.readonly {
  cursor: default;
}

.rating-info {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.rating-value {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--warning);
}

.rating-count {
  font-size: 0.8125rem;
  color: var(--text-muted);
}
</style>
