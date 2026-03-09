<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProductsStore } from '@/stores/productsStore'
import ProductCard from '@/components/ProductCard.vue'

const productsStore = useProductsStore()
const router = useRouter()
const route = useRoute()

// Búsqueda y ordenamiento
const searchQuery = ref(route.query.q ?? '')
const searchInput = ref('')  // texto libre del autocomplete

// Sugerencias de autocompletado
const searchSuggestions = computed(() => {
  if (!searchInput.value.trim()) return []
  const q = searchInput.value.toLowerCase()
  return productsStore.products
    .filter(p => p.name.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q))
    .slice(0, 6)
    .map(p => ({ title: p.name, subtitle: p.category, value: p.name, image: p.imageUrl }))
})

function scrollToProducts() {
  setTimeout(() => {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 80)
}

function onSearchSelect(val) {
  if (val) scrollToProducts()
}

function onSearchClear() {
  searchQuery.value = ''
  searchInput.value = ''
}

// Sync searchQuery cuando llega desde el navbar con ?q=
watch(() => route.query.q, (q) => {
  searchQuery.value = q ?? ''
  searchInput.value = q ?? ''
  if (q) scrollToProducts()
})

// Scroll a sección destacados cuando llega con hash #featured
watch(() => route.hash, (hash) => {
  if (hash === '#featured') {
    setTimeout(() => {
      document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)
  }
})

// Scroll al filtrar por categoría (solo si es distinto de 'todos')
watch(() => productsStore.selectedCategory, (val) => {
  if (val !== 'todos') scrollToProducts()
})

const sortBy = ref('default')

const sortOptions = [
  { value: 'default', label: 'Relevancia' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre A-Z' },
  { value: 'sale', label: 'Ofertas primero' },
]

const featuredProducts = computed(() =>
  productsStore.products.filter(p => p.isFeatured).slice(0, 8)
)

const onSaleProducts = computed(() =>
  productsStore.products.filter(p => p.isOnSale).slice(0, 8)
)

// Filtro de precio
const priceRange = ref([0, 100000])
const priceFilterActive = ref(false)

// Cualquier filtro activo oculta las secciones de destacados/ofertas
const isFiltering = computed(() =>
  !!(searchQuery.value || searchInput.value.trim()) ||
  priceFilterActive.value ||
  productsStore.selectedCategory !== 'todos'
)

watch(priceFilterActive, (val) => {
  if (val) scrollToProducts()
})

// Al quitar todos los filtros, volver al tope (ignorar el primer disparo al montar)
watch(isFiltering, (val, oldVal) => {
  if (oldVal === true && val === false) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
})

const maxPrice = computed(() => {
  const prices = productsStore.products.map(p => p.salePrice ?? p.price)
  return prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 100000
})

watch(maxPrice, (val) => {
  priceRange.value = [0, val]
})

function resetPriceFilter() {
  priceRange.value = [0, maxPrice.value]
  priceFilterActive.value = false
}

function formatPriceLabel(v) {
  return v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
}

const displayedProducts = computed(() => {
  let list = productsStore.filteredProducts
  const q = (searchQuery.value || searchInput.value).trim().toLowerCase()
  if (q) {
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
  }
  if (priceFilterActive.value) {
    const [min, max] = priceRange.value
    list = list.filter(p => {
      const price = p.salePrice ?? p.price
      return price >= min && price <= max
    })
  }
  if (sortBy.value === 'price_asc') return [...list].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price))
  if (sortBy.value === 'price_desc') return [...list].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price))
  if (sortBy.value === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
  if (sortBy.value === 'sale') return [...list].sort((a, b) => (b.isOnSale ? 1 : 0) - (a.isOnSale ? 1 : 0))
  return list
})

const categories = [
  { value: 'todos', label: 'Todos', icon: 'mdi-apps' },
  { value: 'perro', label: 'Perros', icon: 'mdi-dog' },
  { value: 'gato', label: 'Gatos', icon: 'mdi-cat' },
  { value: 'aves', label: 'Aves', icon: 'mdi-bird' },
  { value: 'peces', label: 'Peces', icon: 'mdi-fish' },
  { value: 'pequeños', label: 'Pequeños', icon: 'mdi-rabbit' },
  { value: 'alimentos', label: 'Alimentos', icon: 'mdi-food-drumstick' },
  { value: 'accesorios', label: 'Accesorios', icon: 'mdi-collar' },
  { value: 'higiene', label: 'Higiene', icon: 'mdi-shower-head' },
  { value: 'salud', label: 'Salud', icon: 'mdi-medical-bag' },
  { value: 'juguetes', label: 'Juguetes', icon: 'mdi-emoticon-happy' },
]

const heroSlides = [
  {
    title: 'Lo mejor para tu mascota',
    subtitle: 'Alimentos premium para perros, gatos y aves. Nutrición que se nota.',
    bg: 'linear-gradient(135deg, #4527A0 0%, #7B1FA2 60%, #AD1457 100%)',
    icon: 'mdi-dog',
    badge: '🐾 Envío a domicilio',
  },
  {
    title: 'Productos destacados',
    subtitle: 'Seleccionados por nutricionistas veterinarios para el bienestar de tu mascota.',
    bg: 'linear-gradient(135deg, #1565C0 0%, #00838F 100%)',
    icon: 'mdi-cat',
    badge: '⭐ Recomendados',
  },
  {
    title: 'Ofertas especiales',
    subtitle: 'Aprovecha nuestros precios especiales en alimentos de primera calidad.',
    bg: 'linear-gradient(135deg, #B71C1C 0%, #E65100 100%)',
    icon: 'mdi-tag-multiple',
    badge: '🔥 Hasta 30% off',
  },
]

const currentSlide = ref(0)
let slideInterval = null

function startSlider() {
  slideInterval = setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % heroSlides.length
  }, 4500)
}

function goToSlide(i) {
  currentSlide.value = i
  clearInterval(slideInterval)
  startSlider()
}

onMounted(() => {
  if (productsStore.products.length === 0) {
    productsStore.fetchProducts()
  }
  startSlider()
})
</script>

<template>
  <div>
    <!-- Hero Banner -->
    <div class="hero-banner" :style="{ background: heroSlides[currentSlide].bg }">
      <!-- Decorative circles -->
      <div class="hero-circle hero-circle-1" />
      <div class="hero-circle hero-circle-2" />

      <v-container class="hero-content py-0">
        <v-row align="center" justify="center" style="min-height:380px">
          <v-col cols="12" md="7" class="text-center text-md-left">
            <!-- Badge -->
            <div class="mb-4">
              <v-chip
                color="white"
                variant="tonal"
                size="small"
                class="hero-badge font-weight-medium"
              >
                {{ heroSlides[currentSlide].badge }}
              </v-chip>
            </div>

            <!-- Title -->
            <h1 class="text-h4 text-sm-h3 text-md-h2 font-weight-black text-white mb-4 hero-title">
              {{ heroSlides[currentSlide].title }}
            </h1>

            <!-- Subtitle -->
            <p class="text-body-1 text-sm-h6 font-weight-regular mb-8 hero-subtitle">
              {{ heroSlides[currentSlide].subtitle }}
            </p>

            <!-- Buttons -->
            <div class="d-flex flex-wrap ga-3 justify-center justify-md-start">
              <v-btn
                color="white"
                size="large"
                rounded="pill"
                class="text-primary font-weight-bold px-8"
                elevation="4"
                @click="scrollToProducts"
                prepend-icon="mdi-shopping"
              >
                Ver productos
              </v-btn>
              <v-btn
                variant="outlined"
                color="white"
                size="large"
                rounded="pill"
                class="font-weight-bold px-8"
                @click="router.push('/tracking')"
                prepend-icon="mdi-map-marker-path"
              >
                Seguir pedido
              </v-btn>
            </div>
          </v-col>

          <!-- Icon side -->
          <v-col cols="12" md="5" class="d-none d-md-flex justify-center align-center">
            <div class="hero-icon-wrap">
              <v-icon
                :icon="heroSlides[currentSlide].icon"
                size="180"
                color="white"
                style="opacity:0.15"
                class="hero-icon-bg"
              />
              <v-icon
                :icon="heroSlides[currentSlide].icon"
                size="120"
                color="white"
                style="opacity:0.9"
                class="hero-icon-fg"
              />
            </div>
          </v-col>
        </v-row>
      </v-container>

      <!-- Slide indicators -->
      <div class="hero-dots">
        <button
          v-for="(_, i) in heroSlides"
          :key="i"
          class="hero-dot"
          :class="{ active: currentSlide === i }"
          @click="goToSlide(i)"
        />
      </div>
    </div>

    <!-- Features strip -->
    <v-sheet v-if="!isFiltering" class="py-4">
      <v-container>
        <v-row justify="center">
          <v-col
            v-for="feat in [
              { icon: 'mdi-truck-fast', text: 'Envío rápido' },
              { icon: 'mdi-shield-check', text: 'Calidad garantizada' },
              { icon: 'mdi-leaf', text: 'Ingredientes naturales' },
              { icon: 'mdi-headset', text: 'Atención personalizada' },
            ]"
            :key="feat.text"
            cols="6"
            sm="3"
            class="text-center"
          >
            <v-icon :icon="feat.icon" color="primary" size="28" />
            <p class="text-caption font-weight-medium mt-1 mb-0">{{ feat.text }}</p>
          </v-col>
        </v-row>
      </v-container>
    </v-sheet>

    <!-- Featured Section -->
    <v-container v-if="!productsStore.loading && featuredProducts.length > 0 && !isFiltering" id="featured" class="pt-8 pb-2">
      <div class="d-flex align-center mb-4">
        <v-icon icon="mdi-star" color="amber" class="mr-2" size="24" />
        <h2 class="text-h6 font-weight-bold">Productos Destacados</h2>
      </div>
      <div class="horizontal-scroll">
        <div class="horizontal-scroll-inner">
          <div v-for="product in featuredProducts" :key="product.id" class="scroll-card">
            <ProductCard :product="product" />
          </div>
        </div>
      </div>
    </v-container>

    <!-- On Sale Section -->
    <v-container v-if="!productsStore.loading && onSaleProducts.length > 0 && !isFiltering" class="pt-6 pb-2">
      <v-sheet color="red-lighten-5" rounded="lg" class="pa-4">
        <div class="d-flex align-center mb-4">
          <v-icon icon="mdi-tag-multiple" color="red" class="mr-2" size="24" />
          <h2 class="text-h6 font-weight-bold text-red-darken-2">Ofertas Especiales</h2>
          <v-chip color="red" size="small" class="ml-3 font-weight-bold">HOT</v-chip>
        </div>
        <div class="horizontal-scroll">
          <div class="horizontal-scroll-inner">
            <div v-for="product in onSaleProducts" :key="product.id" class="scroll-card">
              <ProductCard :product="product" />
            </div>
          </div>
        </div>
      </v-sheet>
    </v-container>

    <!-- Products Section -->
    <v-container id="products-section" class="py-6">

      <!-- Filtros activos: banner informativo -->
      <v-slide-y-transition>
        <div v-if="isFiltering" class="d-flex align-center flex-wrap ga-2 mb-5">
          <v-icon icon="mdi-filter" color="primary" size="18" />
          <span class="text-body-2 font-weight-medium">Filtrando por:</span>
          <v-chip
            v-if="searchQuery || searchInput"
            size="small"
            color="primary"
            closable
            @click:close="onSearchClear"
          >
            "{{ searchQuery || searchInput }}"
          </v-chip>
          <v-chip
            v-if="productsStore.selectedCategory !== 'todos'"
            size="small"
            color="primary"
            closable
            @click:close="productsStore.setCategory('todos')"
          >
            {{ categories.find(c => c.value === productsStore.selectedCategory)?.label }}
          </v-chip>
          <v-chip
            v-if="priceFilterActive"
            size="small"
            color="primary"
            closable
            @click:close="resetPriceFilter"
          >
            {{ formatPriceLabel(priceRange[0]) }} — {{ formatPriceLabel(priceRange[1]) }}
          </v-chip>
          <v-btn
            v-if="isFiltering"
            size="x-small"
            variant="text"
            color="grey"
            class="ml-1"
            @click="onSearchClear(); productsStore.setCategory('todos'); resetPriceFilter()"
          >
            Limpiar todo
          </v-btn>
        </div>
      </v-slide-y-transition>

      <!-- Category Filter -->
      <div class="d-flex flex-wrap ga-2 mb-5 justify-center">
        <v-chip
          v-for="cat in categories"
          :key="cat.value"
          :color="productsStore.selectedCategory === cat.value ? 'primary' : 'default'"
          :variant="productsStore.selectedCategory === cat.value ? 'elevated' : 'tonal'"
          size="large"
          class="cursor-pointer"
          @click="productsStore.setCategory(cat.value)"
        >
          <v-icon start>{{ cat.icon }}</v-icon>
          {{ cat.label }}
        </v-chip>
      </div>

      <!-- Search + Sort bar -->
      <v-row class="mb-3" align="center">
        <v-col cols="12" sm="7" md="8">
          <v-autocomplete
            v-model="searchQuery"
            v-model:search="searchInput"
            :items="searchSuggestions"
            item-title="title"
            item-value="value"
            placeholder="Buscar productos..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            rounded="lg"
            no-filter
            auto-select-first
            :menu-props="{ maxHeight: 320 }"
            @update:model-value="onSearchSelect"
            @click:clear="onSearchClear"
          >
            <template #item="{ item, props: itemProps }">
              <v-list-item v-bind="itemProps" :subtitle="item.raw.subtitle">
                <template #prepend>
                  <v-avatar size="36" rounded="md" class="mr-2">
                    <v-img :src="item.raw.image" cover>
                      <template #error>
                        <v-icon icon="mdi-paw" size="20" color="grey" />
                      </template>
                    </v-img>
                  </v-avatar>
                </template>
              </v-list-item>
            </template>
            <template #no-data>
              <v-list-item>
                <v-list-item-title class="text-caption text-grey">
                  {{ searchInput ? 'Sin resultados para "' + searchInput + '"' : 'Escribe para buscar...' }}
                </v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
        </v-col>
        <v-col cols="12" sm="5" md="4">
          <v-select
            v-model="sortBy"
            :items="sortOptions"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="compact"
            hide-details
            prepend-inner-icon="mdi-sort"
            rounded="lg"
          />
        </v-col>
      </v-row>

      <!-- Price Range Filter -->
      <v-expand-transition>
        <v-sheet rounded="lg" border class="px-5 pt-4 pb-2 mb-5">
          <div class="d-flex align-center mb-1">
            <v-icon icon="mdi-currency-usd" color="primary" size="18" class="mr-1" />
            <span class="text-body-2 font-weight-medium">Rango de precio</span>
            <v-spacer />
            <span class="text-caption text-grey mr-3">
              {{ formatPriceLabel(priceRange[0]) }} — {{ formatPriceLabel(priceRange[1]) }}
            </span>
            <v-btn
              v-if="priceFilterActive"
              size="x-small"
              variant="text"
              color="primary"
              @click="resetPriceFilter"
              prepend-icon="mdi-close"
            >
              Limpiar
            </v-btn>
            <v-switch
              v-model="priceFilterActive"
              density="compact"
              hide-details
              color="primary"
              class="ml-2 flex-grow-0"
            />
          </div>
          <v-range-slider
            v-model="priceRange"
            :min="0"
            :max="maxPrice"
            :step="1000"
            :disabled="!priceFilterActive"
            color="primary"
            track-color="grey-lighten-2"
            hide-details
            thumb-size="16"
          />
        </v-sheet>
      </v-expand-transition>

      <!-- Skeleton loaders -->
      <v-row v-if="productsStore.loading">
        <v-col v-for="n in 8" :key="n" cols="12" sm="6" md="4" lg="3">
          <v-card>
            <v-skeleton-loader type="image, article, button" />
          </v-card>
        </v-col>
      </v-row>

      <!-- Error -->
      <v-alert v-else-if="productsStore.error" type="error" class="mb-4">
        {{ productsStore.error }}
      </v-alert>

      <!-- Empty -->
      <div v-else-if="displayedProducts.length === 0" class="text-center py-12">
        <v-icon icon="mdi-package-variant-closed" size="80" color="grey" />
        <p class="text-h6 text-grey mt-4">
          {{ (searchQuery || searchInput) ? 'No se encontraron productos con ese nombre' : 'No hay productos en esta categoría' }}
        </p>
        <v-btn v-if="searchQuery || searchInput" variant="text" color="primary" @click="onSearchClear">
          Limpiar búsqueda
        </v-btn>
      </div>

      <!-- Products Grid -->
      <template v-else>
        <p class="text-caption text-grey mb-4">{{ displayedProducts.length }} producto(s) encontrado(s)</p>
        <v-row>
          <v-col
            v-for="product in displayedProducts"
            :key="product.id"
            cols="12"
            sm="6"
            md="4"
            lg="3"
          >
            <ProductCard :product="product" />
          </v-col>
        </v-row>
      </template>
    </v-container>
  </div>
</template>

<style scoped>
/* Hero */
.hero-banner {
  position: relative;
  overflow: hidden;
  transition: background 0.8s ease;
}

.hero-content {
  position: relative;
  z-index: 2;
  padding-top: 56px;
  padding-bottom: 72px;
}

.hero-title {
  line-height: 1.15;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
  transition: opacity 0.4s ease;
}

.hero-subtitle {
  color: rgba(255,255,255,0.88);
  max-width: 520px;
}

.hero-badge {
  background: rgba(255,255,255,0.18) !important;
  color: white !important;
  border: 1px solid rgba(255,255,255,0.35);
  backdrop-filter: blur(4px);
}

/* Decorative circles */
.hero-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,0.06);
  pointer-events: none;
}
.hero-circle-1 {
  width: 420px;
  height: 420px;
  top: -160px;
  right: -100px;
}
.hero-circle-2 {
  width: 260px;
  height: 260px;
  bottom: -100px;
  left: -60px;
}

/* Icon */
.hero-icon-wrap {
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.hero-icon-bg {
  position: absolute;
}
.hero-icon-fg {
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 4px 24px rgba(0,0,0,0.3));
}

/* Horizontal scroll sections */
.horizontal-scroll {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,0,0,0.15) transparent;
  padding-bottom: 8px;
}
.horizontal-scroll::-webkit-scrollbar {
  height: 4px;
}
.horizontal-scroll::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.15);
  border-radius: 2px;
}
.horizontal-scroll-inner {
  display: flex;
  gap: 16px;
  padding: 4px 2px 8px;
  width: max-content;
}
.scroll-card {
  width: 220px;
  flex-shrink: 0;
}

/* Dots */
.hero-dots {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 3;
}
.hero-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,0.4);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}
.hero-dot.active {
  background: white;
  width: 24px;
  border-radius: 4px;
}
</style>
