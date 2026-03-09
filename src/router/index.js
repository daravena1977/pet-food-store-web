import { createRouter, createWebHistory } from 'vue-router'
import { useAdminStore } from '@/stores/adminStore'

const routes = [
  {
    path: '/',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/product/:id',
    component: () => import('@/views/ProductDetailView.vue'),
  },
  {
    path: '/cart',
    component: () => import('@/views/CartView.vue'),
  },
  {
    path: '/checkout',
    component: () => import('@/views/CheckoutView.vue'),
  },
  {
    path: '/order-confirmation/:id',
    component: () => import('@/views/OrderConfirmationView.vue'),
  },
  {
    path: '/wishlist',
    component: () => import('@/views/WishlistView.vue'),
  },
  {
    path: '/tracking',
    component: () => import('@/views/OrderTrackingView.vue'),
  },
  {
    path: '/admin',
    component: () => import('@/views/AdminView.vue'),
  },
  {
    path: '/admin/dashboard',
    component: () => import('@/views/AdminDashboardView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/products/new',
    component: () => import('@/views/AdminProductFormView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/products/:id/edit',
    component: () => import('@/views/AdminProductFormView.vue'),
    meta: { requiresAdmin: true },
  },
  {
    path: '/admin/orders',
    component: () => import('@/views/AdminOrdersView.vue'),
    meta: { requiresAdmin: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const adminStore = useAdminStore()
    if (!adminStore.isAuthenticated) {
      return { path: '/admin' }
    }
  }
})

export default router
