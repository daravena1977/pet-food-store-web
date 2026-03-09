<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useProductsStore } from '@/stores/productsStore'
import { useThemeStore } from '@/stores/themeStore'
import { useWishlistStore } from '@/stores/wishlistStore'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const productsStore = useProductsStore()
const themeStore = useThemeStore()
const wishlist = useWishlistStore()

const drawer = ref(false)
const scrolled = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const megaMenu = ref(false)

const isHome = computed(() => route.path === '/')
const transparent = computed(() => isHome.value && !scrolled.value && !searchOpen.value && !megaMenu.value)

// Estructura del mega menú
const menuGroups = [
  {
    label: 'Por mascota',
    items: [
      { label: 'Perros', icon: 'mdi-dog', cat: 'perro', desc: 'Alimentos y accesorios' },
      { label: 'Gatos', icon: 'mdi-cat', cat: 'gato', desc: 'Alimentos y accesorios' },
      { label: 'Aves', icon: 'mdi-bird', cat: 'aves', desc: 'Semillas y más' },
      { label: 'Peces', icon: 'mdi-fish', cat: 'peces', desc: 'Alimento y acuarios' },
      { label: 'Pequeños animales', icon: 'mdi-rabbit', cat: 'pequeños', desc: 'Hámster, conejos, cobayos' },
    ],
  },
  {
    label: 'Por tipo',
    items: [
      { label: 'Alimentos', icon: 'mdi-food-drumstick', cat: 'alimentos', desc: 'Croquetas, húmedos, snacks' },
      { label: 'Accesorios', icon: 'mdi-collar', cat: 'accesorios', desc: 'Correas, collares, camas' },
      { label: 'Higiene', icon: 'mdi-shower-head', cat: 'higiene', desc: 'Shampoos, cepillos, cortauñas' },
      { label: 'Salud', icon: 'mdi-medical-bag', cat: 'salud', desc: 'Vitaminas, antiparasitarios' },
      { label: 'Juguetes', icon: 'mdi-emoticon-happy', cat: 'juguetes', desc: 'Pelotas, cuerdas, rascadores' },
    ],
  },
]

function onScroll() {
  scrolled.value = window.scrollY > 60
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

watch(() => route.path, () => {
  searchOpen.value = false
  searchQuery.value = ''
  megaMenu.value = false
})

function goCategory(cat) {
  productsStore.setCategory(cat)
  router.push('/')
  drawer.value = false
  megaMenu.value = false
}

function goFeatured() {
  productsStore.setCategory('todos')
  router.push({ path: '/', hash: '#featured' })
  drawer.value = false
  megaMenu.value = false
}

function submitSearch() {
  const q = searchQuery.value.trim()
  if (!q) return
  router.push({ path: '/', query: { q } })
  drawer.value = false
}

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (!searchOpen.value) searchQuery.value = ''
  megaMenu.value = false
}
</script>

<template>
  <div>
    <v-app-bar
      color="primary"
      :elevation="transparent ? 0 : 2"
      :class="{ 'navbar-transparent': transparent }"
      style="transition: box-shadow 0.35s ease"
    >
      <v-app-bar-nav-icon class="d-flex d-sm-none" @click="drawer = !drawer" />

      <v-app-bar-title class="cursor-pointer flex-shrink-0" @click="router.push('/')">
        <span class="font-weight-bold text-white">
          <v-icon icon="mdi-paw" class="mr-1" />
          Pet Food Store
        </span>
      </v-app-bar-title>

      <!-- Desktop nav -->
      <div v-if="!searchOpen" class="d-none d-sm-flex align-center ga-1 mr-1">
        <v-btn variant="text" color="white" size="small" @click="goCategory('todos')">Todos</v-btn>

        <!-- Mega menu trigger -->
        <v-btn
          variant="text"
          color="white"
          size="small"
          :class="{ 'mega-active': megaMenu }"
          @click="megaMenu = !megaMenu"
          append-icon="mdi-chevron-down"
        >
          Categorías
        </v-btn>

        <v-btn variant="text" color="white" size="small" @click="goFeatured">
          <v-icon start>mdi-star</v-icon>Destacados
        </v-btn>
        <v-btn variant="text" color="white" size="small" @click="router.push('/tracking')">
          <v-icon start>mdi-map-marker-path</v-icon>Seguimiento
        </v-btn>
      </div>

      <!-- Desktop inline search bar -->
      <div v-if="searchOpen" class="d-none d-sm-flex flex-grow-1 mx-3">
        <v-text-field
          v-model="searchQuery"
          placeholder="Buscar productos..."
          prepend-inner-icon="mdi-magnify"
          variant="solo"
          density="compact"
          hide-details
          rounded="pill"
          autofocus
          clearable
          class="navbar-search"
          @keyup.enter="submitSearch"
          @keyup.esc="toggleSearch"
        />
      </div>

      <!-- Search toggle -->
      <v-btn icon color="white" class="d-none d-sm-flex" @click="toggleSearch">
        <v-icon>{{ searchOpen ? 'mdi-close' : 'mdi-magnify' }}</v-icon>
      </v-btn>

      <!-- Wishlist -->
      <v-btn icon color="white" @click="router.push('/wishlist')" title="Mis favoritos">
        <v-badge :content="wishlist.count" :model-value="wishlist.count > 0" color="red">
          <v-icon>mdi-heart</v-icon>
        </v-badge>
      </v-btn>

      <!-- Dark mode -->
      <v-btn icon color="white" @click="themeStore.toggle" :title="themeStore.label">
        <v-icon>{{ themeStore.icon }}</v-icon>
      </v-btn>

      <!-- Cart -->
      <v-btn icon color="white" @click="router.push('/cart')">
        <v-badge :content="cartStore.totalItems" :model-value="cartStore.totalItems > 0" color="accent">
          <v-icon>mdi-cart</v-icon>
        </v-badge>
      </v-btn>
    </v-app-bar>

    <!-- Mega Menu Panel -->
    <Transition name="mega">
      <div v-if="megaMenu" class="mega-menu d-none d-sm-block" @mouseleave="megaMenu = false">
        <v-container>
          <v-row>
            <v-col
              v-for="group in menuGroups"
              :key="group.label"
              cols="12"
              sm="6"
            >
              <p class="text-caption font-weight-bold text-uppercase text-grey mb-3 px-2">
                {{ group.label }}
              </p>
              <div
                v-for="item in group.items"
                :key="item.cat"
                class="mega-item"
                @click="goCategory(item.cat)"
              >
                <v-icon :icon="item.icon" color="primary" size="22" class="mr-3 flex-shrink-0" />
                <div>
                  <p class="text-body-2 font-weight-bold mb-0">{{ item.label }}</p>
                  <p class="text-caption text-grey mb-0">{{ item.desc }}</p>
                </div>
              </div>
            </v-col>

            <!-- Quick links column -->
            <v-col cols="12" sm="12" class="pt-0">
              <v-divider class="mb-3" />
              <div class="d-flex flex-wrap ga-2">
                <v-chip
                  size="small"
                  color="amber"
                  prepend-icon="mdi-star"
                  class="cursor-pointer"
                  @click="goFeatured"
                >
                  Destacados
                </v-chip>
                <v-chip
                  size="small"
                  color="red"
                  prepend-icon="mdi-tag"
                  class="cursor-pointer"
                  @click="goCategory('todos'); megaMenu = false"
                >
                  Ofertas
                </v-chip>
                <v-chip
                  size="small"
                  color="primary"
                  prepend-icon="mdi-apps"
                  class="cursor-pointer"
                  @click="goCategory('todos')"
                >
                  Ver todo
                </v-chip>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>
    </Transition>

    <!-- Overlay to close mega menu -->
    <div v-if="megaMenu" class="mega-overlay" @click="megaMenu = false" />
  </div>

  <!-- Mobile drawer -->
  <v-navigation-drawer v-model="drawer" temporary>
    <div class="pa-3">
      <v-text-field
        v-model="searchQuery"
        placeholder="Buscar productos..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        hide-details
        rounded="lg"
        clearable
        @keyup.enter="submitSearch"
      >
        <template #append-inner>
          <v-btn icon="mdi-arrow-right" size="x-small" variant="text" color="primary" @click="submitSearch" />
        </template>
      </v-text-field>
    </div>

    <v-divider />

    <v-list>
      <v-list-item prepend-icon="mdi-home" title="Todos los productos" @click="goCategory('todos')" />
      <v-divider />

      <!-- Categorías por mascota -->
      <v-list-group value="mascotas">
        <template #activator="{ props }">
          <v-list-item v-bind="props" prepend-icon="mdi-paw" title="Por mascota" />
        </template>
        <v-list-item v-for="item in menuGroups[0].items" :key="item.cat"
          :prepend-icon="item.icon" :title="item.label" :subtitle="item.desc"
          @click="goCategory(item.cat)" class="pl-6"
        />
      </v-list-group>

      <!-- Categorías por tipo -->
      <v-list-group value="tipos">
        <template #activator="{ props }">
          <v-list-item v-bind="props" prepend-icon="mdi-tag-multiple" title="Por tipo" />
        </template>
        <v-list-item v-for="item in menuGroups[1].items" :key="item.cat"
          :prepend-icon="item.icon" :title="item.label" :subtitle="item.desc"
          @click="goCategory(item.cat)" class="pl-6"
        />
      </v-list-group>

      <v-divider />
      <v-list-item prepend-icon="mdi-star" title="Destacados" @click="goFeatured" />
      <v-list-item prepend-icon="mdi-map-marker-path" title="Seguimiento de pedido" @click="router.push('/tracking'); drawer = false" />
      <v-list-item prepend-icon="mdi-cart" title="Carrito" @click="router.push('/cart'); drawer = false">
        <template #append>
          <v-chip v-if="cartStore.totalItems > 0" color="primary" size="small">{{ cartStore.totalItems }}</v-chip>
        </template>
      </v-list-item>
      <v-list-item prepend-icon="mdi-heart" title="Mis favoritos" @click="router.push('/wishlist'); drawer = false">
        <template #append>
          <v-chip v-if="wishlist.count > 0" color="red" size="small">{{ wishlist.count }}</v-chip>
        </template>
      </v-list-item>
      <v-divider />
      <v-list-item
        :prepend-icon="themeStore.icon"
        :title="themeStore.label"
        @click="themeStore.toggle(); drawer = false"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<style scoped>
.navbar-transparent :deep(.v-toolbar__content),
.navbar-transparent :deep(.v-toolbar) {
  background: transparent !important;
  box-shadow: none !important;
}

.navbar-search :deep(.v-field) {
  background: rgba(255, 255, 255, 0.97) !important;
}

/* Mega menu */
.mega-menu {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  z-index: 999;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  padding: 20px 0 16px;
}

.mega-overlay {
  position: fixed;
  inset: 0;
  top: 64px;
  z-index: 998;
  background: rgba(0,0,0,0.2);
}

.mega-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s ease;
  margin-bottom: 2px;
}

.mega-item:hover {
  background: rgba(var(--v-theme-primary), 0.08);
}

.mega-active :deep(.v-icon.v-icon--end) {
  transform: rotate(180deg);
  transition: transform 0.2s ease;
}

/* Mega menu transition */
.mega-enter-active,
.mega-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.mega-enter-from,
.mega-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
