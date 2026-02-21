<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const error = ref('')

onMounted(async () => {
  const token = route.query.token
  if (token) {
    try {
      await auth.setToken(token)
      router.push('/')
    } catch (e) {
      error.value = 'Не удалось выполнить вход. Попробуйте снова.'
    }
  } else {
    router.push('/login')
  }
})
</script>

<template>
  <div class="callback-page">
    <div v-if="error" class="callback-error">
      <p>{{ error }}</p>
      <router-link to="/login" class="btn btn-primary">Вернуться к входу</router-link>
    </div>
    <div v-else class="callback-loading">
      <div class="spinner"></div>
      <p>Выполняется вход...</p>
    </div>
  </div>
</template>

<style scoped>
.callback-page {
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
}

.callback-loading,
.callback-error {
  text-align: center;
  color: var(--text-secondary);
}

.callback-error p {
  margin-bottom: 16px;
  color: var(--error, #e53e3e);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
