<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'

const router = useRouter()
const auth = useAuthStore()
const themeStore = useThemeStore()
const searchQuery = ref('')
const mobileMenuOpen = ref(false)

function handleSearch() {
  const q = searchQuery.value.trim()
  if (q) {
    router.push({ name: 'search', query: { keyword: q } })
    searchQuery.value = ''
    mobileMenuOpen.value = false
  }
}

function logout() {
  auth.logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <nav class="navbar">
    <div class="navbar-inner container">
      <router-link to="/" class="navbar-logo">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
        </svg>
        <span class="logo-text">MangaOVH</span>
      </router-link>

      <div class="navbar-links" :class="{ open: mobileMenuOpen }">
        <router-link to="/" class="nav-link" @click="mobileMenuOpen = false">Главная</router-link>
        <router-link to="/catalog" class="nav-link" @click="mobileMenuOpen = false">Каталог</router-link>
        <router-link v-if="auth.user?.role === 'PUBLISHER'" to="/publisher" class="nav-link" @click="mobileMenuOpen = false">Панель издателя</router-link>
        <router-link v-if="auth.user?.role === 'ADMIN'" to="/admin" class="nav-link" @click="mobileMenuOpen = false">Панель админа</router-link>
      </div>

      <div class="navbar-search">
        <form @submit.prevent="handleSearch" class="search-form">
          <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Поиск манги..."
            class="search-input"
          />
        </form>
      </div>

      <button class="theme-toggle" @click="themeStore.toggle()" :title="themeStore.isDark ? 'Светлая тема' : 'Тёмная тема'">
        <svg v-if="themeStore.isDark" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </button>

      <div class="navbar-actions">
        <template v-if="auth.isLoggedIn">
          <router-link to="/profile" class="nav-link user-link">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>{{ auth.username }}</span>
          </router-link>
          <button class="btn btn-ghost btn-sm" @click="logout">Выход</button>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn-ghost btn-sm">Вход</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm">Регистрация</router-link>
        </template>
      </div>

      <button class="mobile-toggle" @click="mobileMenuOpen = !mobileMenuOpen" aria-label="Меню">
        <svg v-if="!mobileMenuOpen" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
        <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <!-- Mobile menu overlay -->
    <div v-if="mobileMenuOpen" class="mobile-overlay" @click="mobileMenuOpen = false">
      <div class="mobile-menu" @click.stop>
        <form @submit.prevent="handleSearch" class="mobile-search">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Поиск манги..."
            class="form-input"
          />
          <button type="submit" class="btn btn-primary btn-sm">Найти</button>
        </form>
        <router-link to="/" class="mobile-link" @click="mobileMenuOpen = false">Главная</router-link>
        <router-link to="/catalog" class="mobile-link" @click="mobileMenuOpen = false">Каталог</router-link>
        <router-link v-if="auth.user?.role === 'PUBLISHER'" to="/publisher" class="mobile-link" @click="mobileMenuOpen = false">Панель издателя</router-link>
        <router-link v-if="auth.user?.role === 'ADMIN'" to="/admin" class="mobile-link" @click="mobileMenuOpen = false">Панель админа</router-link>
        <button class="mobile-link theme-mobile-link" @click="themeStore.toggle()">
          <svg v-if="themeStore.isDark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
          {{ themeStore.isDark ? 'Светлая тема' : 'Тёмная тема' }}
        </button>
        <template v-if="auth.isLoggedIn">
          <router-link to="/profile" class="mobile-link" @click="mobileMenuOpen = false">Профиль</router-link>
          <button class="mobile-link" @click="logout(); mobileMenuOpen = false">Выход</button>
        </template>
        <template v-else>
          <router-link to="/login" class="mobile-link" @click="mobileMenuOpen = false">Вход</router-link>
          <router-link to="/register" class="mobile-link" @click="mobileMenuOpen = false">Регистрация</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--nav-bg);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  height: var(--nav-height);
}

.navbar-inner {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 24px;
}

.navbar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-primary);
  flex-shrink: 0;
}

.navbar-logo svg {
  color: var(--accent);
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.navbar-links {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-link {
  padding: 8px 14px;
  border-radius: var(--radius);
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
  transition: all var(--transition);
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--text-primary);
  background: var(--bg-card);
}

.navbar-search {
  flex: 1;
  max-width: 400px;
}

.search-form {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 8px 14px 8px 38px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-size: 0.875rem;
  transition: border-color var(--transition);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent);
}

.search-input::placeholder {
  color: var(--text-muted);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.user-link {
  display: flex;
  align-items: center;
  gap: 6px;
}

.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius);
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  transition: all var(--transition);
  flex-shrink: 0;
}

.theme-toggle:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.theme-mobile-link {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mobile-toggle {
  display: none;
  background: none;
  color: var(--text-primary);
  padding: 4px;
}

/* Mobile overlay */
.mobile-overlay {
  display: none;
}

@media (max-width: 768px) {
  .navbar-links,
  .navbar-search,
  .navbar-actions,
  .theme-toggle {
    display: none;
  }

  .mobile-toggle {
    display: block;
    margin-left: auto;
  }

  .mobile-overlay {
    display: block;
    position: fixed;
    inset: var(--nav-height) 0 0 0;
    background: rgba(0, 0, 0, 0.6);
    z-index: 99;
  }

  .mobile-menu {
    background: var(--bg-secondary);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    border-bottom: 1px solid var(--border);
  }

  .mobile-search {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .mobile-search .form-input {
    flex: 1;
  }

  .mobile-link {
    display: block;
    padding: 12px 16px;
    color: var(--text-secondary);
    font-size: 0.9375rem;
    font-weight: 500;
    border-radius: var(--radius);
    transition: all var(--transition);
    background: none;
    text-align: left;
    width: 100%;
  }

  .mobile-link:hover {
    color: var(--text-primary);
    background: var(--bg-card);
  }
}
</style>
