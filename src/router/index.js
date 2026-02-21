import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/catalog',
    name: 'catalog',
    component: () => import('../views/CatalogView.vue')
  },
  {
    path: '/manga/:id',
    name: 'manga-detail',
    component: () => import('../views/MangaDetailView.vue')
  },
  {
    path: '/manga/:id/chapter/:chapterId',
    name: 'reader',
    component: () => import('../views/ReaderView.vue')
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/oauth2/callback',
    name: 'oauth2-callback',
    component: () => import('../views/OAuth2CallbackView.vue')
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue')
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('../views/SearchResultsView.vue')
  },
  {
    path: '/publisher',
    name: 'publisher',
    component: () => import('../views/PublisherView.vue'),
    meta: { requiresAuth: true, role: 'PUBLISHER' }
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminView.vue'),
    meta: { requiresAuth: true, role: 'ADMIN' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (to.meta.requiresAuth && !token) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }
  if (to.meta.role && user?.role !== to.meta.role) {
    return next({ name: 'home' })
  }
  next()
})

export default router
