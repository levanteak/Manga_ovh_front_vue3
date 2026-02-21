<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { getComments, postComment } from '../api/comments'

const props = defineProps({
  mangaId: {
    type: String,
    required: true
  }
})

const auth = useAuthStore()
const comments = ref([])
const newComment = ref('')
const loading = ref(false)
const submitting = ref(false)
const error = ref('')

onMounted(async () => {
  await fetchComments()
})

async function fetchComments() {
  loading.value = true
  try {
    const res = await getComments(props.mangaId)
    comments.value = res.data.data || []
  } catch {
    error.value = 'Не удалось загрузить комментарии'
  } finally {
    loading.value = false
  }
}

async function submitComment() {
  if (!newComment.value.trim()) return
  submitting.value = true
  try {
    await postComment(props.mangaId, newComment.value.trim())
    newComment.value = ''
    await fetchComments()
  } catch {
    error.value = 'Не удалось отправить комментарий'
  } finally {
    submitting.value = false
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div class="comments-section">
    <h3 class="section-title">Комментарии</h3>

    <!-- Comment form -->
    <div v-if="auth.isLoggedIn" class="comment-form">
      <div class="comment-avatar">
        {{ auth.username.charAt(0).toUpperCase() }}
      </div>
      <div class="comment-input-wrapper">
        <textarea
          v-model="newComment"
          class="comment-input"
          placeholder="Написать комментарий..."
          rows="3"
        ></textarea>
        <button
          class="btn btn-primary btn-sm"
          @click="submitComment"
          :disabled="!newComment.trim() || submitting"
        >
          {{ submitting ? 'Отправка...' : 'Отправить' }}
        </button>
      </div>
    </div>
    <div v-else class="comment-login-prompt">
      <router-link to="/login">Войдите</router-link>, чтобы оставить комментарий
    </div>

    <div v-if="error" class="error-message">{{ error }}</div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <div v-else-if="comments.length === 0" class="empty-comments">
      Комментариев пока нет. Будьте первым!
    </div>

    <div v-else class="comments-list">
      <div v-for="(comment, i) in comments" :key="i" class="comment-item">
        <div class="comment-avatar">
          {{ comment.username ? comment.username.charAt(0).toUpperCase() : '?' }}
        </div>
        <div class="comment-body">
          <div class="comment-header">
            <span class="comment-username">{{ comment.username }}</span>
            <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
          </div>
          <p class="comment-text">{{ comment.content }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.comments-section {
  margin-top: 40px;
}

.comment-form {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--accent-light);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.comment-input-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.comment-input {
  width: 100%;
  padding: 10px 14px;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-size: 0.875rem;
  resize: vertical;
  min-height: 80px;
}

.comment-input:focus {
  outline: none;
  border-color: var(--accent);
}

.comment-input::placeholder {
  color: var(--text-muted);
}

.comment-login-prompt {
  padding: 16px;
  background: var(--bg-card);
  border-radius: var(--radius);
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 24px;
}

.empty-comments {
  padding: 32px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--bg-card);
  border-radius: var(--radius);
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.comment-username {
  font-weight: 600;
  font-size: 0.875rem;
}

.comment-date {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.comment-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
