<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  age: '',
  role: 'USER',
  publisherName: '',
  publisherCountry: '',
  publisherWebsite: ''
})
const error = ref('')
const loading = ref(false)
const success = ref(false)

const isPublisher = computed(() => form.value.role === 'PUBLISHER')

async function handleRegister() {
  error.value = ''

  if (!form.value.username.trim() || !form.value.email.trim() || !form.value.password || !form.value.age) {
    error.value = 'Заполните все обязательные поля'
    return
  }

  if (form.value.password !== form.value.confirmPassword) {
    error.value = 'Пароли не совпадают'
    return
  }

  if (form.value.password.length < 6) {
    error.value = 'Пароль должен быть не менее 6 символов'
    return
  }

  const ageNum = parseInt(form.value.age)
  if (isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
    error.value = 'Укажите корректный возраст (от 13 лет)'
    return
  }

  if (isPublisher.value) {
    if (!form.value.publisherName.trim() || !form.value.publisherCountry.trim() || !form.value.publisherWebsite.trim()) {
      error.value = 'Заполните все поля издательства'
      return
    }
  }

  loading.value = true

  const payload = {
    username: form.value.username.trim(),
    email: form.value.email.trim(),
    password: form.value.password,
    age: ageNum,
    role: form.value.role
  }

  if (isPublisher.value) {
    payload.publisherName = form.value.publisherName.trim()
    payload.publisherCountry = form.value.publisherCountry.trim()
    payload.publisherWebsite = form.value.publisherWebsite.trim()
  }

  try {
    await auth.register(payload)
    success.value = true
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (e) {
    const msg = e.response?.data?.message
    error.value = msg || 'Ошибка при регистрации. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <line x1="19" y1="8" x2="19" y2="14"/>
          <line x1="22" y1="11" x2="16" y2="11"/>
        </svg>
        <h1>Регистрация</h1>
        <p>Создайте аккаунт на MangaOVH</p>
      </div>

      <div v-if="success" class="success-message">
        Регистрация прошла успешно! Перенаправляем на страницу входа...
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>

      <form v-if="!success" @submit.prevent="handleRegister" class="auth-form">
        <div class="form-group">
          <label class="form-label">Имя пользователя *</label>
          <input
            v-model="form.username"
            type="text"
            class="form-input"
            placeholder="username"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Email *</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="email@example.com"
            autocomplete="email"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Пароль *</label>
            <input
              v-model="form.password"
              type="password"
              class="form-input"
              placeholder="Не менее 6 символов"
              autocomplete="new-password"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Подтвердите пароль *</label>
            <input
              v-model="form.confirmPassword"
              type="password"
              class="form-input"
              placeholder="Повторите пароль"
              autocomplete="new-password"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Возраст *</label>
            <input
              v-model="form.age"
              type="number"
              class="form-input"
              placeholder="18"
              min="13"
              max="120"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Роль</label>
            <select v-model="form.role" class="form-select">
              <option value="USER">Пользователь</option>
              <option value="PUBLISHER">Издатель</option>
              <option value="ADMIN">Администратор</option>
            </select>
          </div>
        </div>

        <!-- Publisher fields -->
        <template v-if="isPublisher">
          <div class="publisher-fields">
            <h4 class="publisher-fields-title">Данные издательства</h4>
            <div class="form-group">
              <label class="form-label">Название издательства *</label>
              <input
                v-model="form.publisherName"
                type="text"
                class="form-input"
                placeholder="Название издательства"
                required
              />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Страна издательства *</label>
                <input
                  v-model="form.publisherCountry"
                  type="text"
                  class="form-input"
                  placeholder="Страна издательства"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">Сайт издательства *</label>
                <input
                  v-model="form.publisherWebsite"
                  type="url"
                  class="form-input"
                  placeholder="https://example.com"
                  required
                />
              </div>
            </div>
          </div>
        </template>

        <button type="submit" class="btn btn-primary btn-lg auth-submit" :disabled="loading">
          {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
        </button>
      </form>

      <div class="auth-footer">
        Уже есть аккаунт? <router-link to="/login">Войти</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: calc(100vh - var(--nav-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
}

.auth-card {
  width: 100%;
  max-width: 480px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 40px 32px;
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-header svg {
  margin-bottom: 12px;
}

.auth-header h1 {
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.auth-header p {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-row {
  display: flex;
  gap: 12px;
}

.form-row .form-group {
  flex: 1;
}

.auth-submit {
  width: 100%;
  margin-top: 8px;
}

.auth-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.success-message {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: var(--success);
  padding: 12px 16px;
  border-radius: var(--radius);
  font-size: 0.875rem;
  margin-bottom: 16px;
  text-align: center;
}

.publisher-fields {
  margin-top: 8px;
  padding: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.publisher-fields-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--accent);
  margin-bottom: 12px;
}

@media (max-width: 480px) {
  .form-row {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
