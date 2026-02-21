<script setup>
import MangaCard from './MangaCard.vue'

defineProps({
  mangaList: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div v-if="loading" class="loading-container">
    <div class="spinner"></div>
  </div>
  <div v-else-if="mangaList.length === 0" class="empty-state">
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
    <h3>Ничего не найдено</h3>
    <p>Попробуйте изменить параметры поиска</p>
  </div>
  <div v-else class="manga-grid">
    <MangaCard
      v-for="manga in mangaList"
      :key="manga.id"
      :manga="manga"
    />
  </div>
</template>

<style scoped>
.manga-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
}

@media (max-width: 575px) {
  .manga-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
}

@media (min-width: 576px) and (max-width: 767px) {
  .manga-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .manga-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
}

@media (min-width: 1024px) {
  .manga-grid {
    grid-template-columns: repeat(5, 1fr);
  }
}
</style>
