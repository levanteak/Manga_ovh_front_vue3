<script setup>
defineProps({
  manga: {
    type: Object,
    required: true
  }
})

function formatViews(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}
</script>

<template>
  <router-link :to="`/manga/${manga.id}`" class="manga-card">
    <div class="card-cover">
      <img
        :src="manga.coverUrl || '/placeholder-cover.png'"
        :alt="manga.title"
        loading="lazy"
      />
      <div class="card-overlay">
        <span v-if="manga.category" class="card-category">{{ manga.category }}</span>
      </div>
      <div class="card-rating" v-if="manga.averageRating">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        {{ manga.averageRating.toFixed(1) }}
      </div>
    </div>
    <div class="card-body">
      <h3 class="card-title">{{ manga.title }}</h3>
      <div class="card-meta">
        <span class="card-views">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          {{ formatViews(manga.views || 0) }}
        </span>
        <span v-if="manga.status" class="card-status" :class="'status-' + manga.status.toLowerCase()">
          {{ manga.status }}
        </span>
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.manga-card {
  display: block;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all 0.3s ease;
  color: var(--text-primary);
  border: 1px solid transparent;
}

.manga-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-light);
  box-shadow: var(--shadow-lg);
}

.manga-card:hover .card-cover img {
  transform: scale(1.05);
}

.card-cover {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--bg-secondary);
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 8px;
  display: flex;
  justify-content: flex-start;
}

.card-category {
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--accent);
}

.card-rating {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--warning);
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-body {
  padding: 12px;
}

.card-title {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.card-views {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.card-status {
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.status-ongoing {
  color: var(--success);
  background: rgba(34, 197, 94, 0.15);
}

.status-completed {
  color: var(--info);
  background: rgba(59, 130, 246, 0.15);
}

.status-hiatus {
  color: var(--warning);
  background: rgba(234, 179, 8, 0.15);
}

.status-dropped {
  color: var(--error);
  background: rgba(239, 68, 68, 0.15);
}

@media (max-width: 575px) {
  .card-body {
    padding: 8px;
  }

  .card-title {
    font-size: 0.8125rem;
    margin-bottom: 4px;
  }

  .card-meta {
    gap: 4px;
  }

  .card-views {
    font-size: 0.6875rem;
  }

  .card-status {
    font-size: 0.625rem;
    padding: 1px 4px;
  }
}
</style>
