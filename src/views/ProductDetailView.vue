<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/productsStore'
import { useCartStore } from '@/stores/cartStore'
import { formatCLP } from '@/utils/currency'
import { FEATURES } from '@/constants/features'
import ProductCard from '@/components/ProductCard.vue'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const cartStore = useCartStore()

const product = ref(null)
const loading = ref(true)
const quantity = ref(1)
const added = ref(false)
const lightbox = ref(false)

onMounted(async () => {
  if (productsStore.products.length === 0) await productsStore.fetchProducts()
  product.value = await productsStore.fetchProduct(route.params.id)
  loading.value = false
})

const relatedProducts = computed(() => {
  if (!product.value) return []
  return productsStore.products
    .filter(p => p.category === product.value.category && p.id !== product.value.id)
    .slice(0, 4)
})

const discountPercent = computed(() => {
  if (!product.value?.isOnSale || !product.value?.salePrice) return 0
  return Math.round((1 - product.value.salePrice / product.value.price) * 100)
})

const inCart = computed(() => cartStore.items.find(i => i.productId === product.value?.id))

const categoryMap = { perro: { label: 'Perros', icon: 'mdi-dog' }, gato: { label: 'Gatos', icon: 'mdi-cat' }, aves: { label: 'Aves', icon: 'mdi-bird' } }

function addToCart() {
  if (!product.value) return
  for (let i = 0; i < quantity.value; i++) cartStore.addToCart(product.value)
  added.value = true
  setTimeout(() => { added.value = false }, 2000)
}
</script>

<template>
  <div>
    <!-- Loading skeleton -->
    <v-container v-if="loading" class="py-6">
      <v-row>
        <v-col cols="12" md="5">
          <v-skeleton-loader type="image" height="400" />
        </v-col>
        <v-col cols="12" md="7">
          <v-skeleton-loader type="article, button" />
        </v-col>
      </v-row>
    </v-container>

    <!-- Error -->
    <v-container v-else-if="!product" class="py-6">
      <v-alert type="error" rounded="lg">Producto no encontrado</v-alert>
      <v-btn class="mt-4" prepend-icon="mdi-arrow-left" @click="router.push('/')">Volver a la tienda</v-btn>
    </v-container>

    <template v-else>
      <v-container class="py-6">
        <!-- Breadcrumb -->
        <v-breadcrumbs
          :items="[
            { title: 'Inicio', to: '/' },
            { title: categoryMap[product.category]?.label ?? product.category, to: '/' },
            { title: product.name },
          ]"
          class="px-0 mb-2"
          density="compact"
        />

        <v-row>
          <!-- Image column -->
          <v-col cols="12" md="5">
            <div class="img-wrapper" @click="lightbox = true">
              <v-img
                :src="product.imageUrl"
                aspect-ratio="1"
                cover
                rounded="lg"
                class="bg-grey-lighten-3 product-img"
              >
                <template #error>
                  <div class="d-flex align-center justify-center fill-height">
                    <v-icon icon="mdi-image-off" size="120" color="grey" />
                  </div>
                </template>

                <!-- Badges -->
                <div class="img-badges">
                  <v-chip v-if="product.isOnSale" color="red" size="small" class="font-weight-bold">
                    -{{ discountPercent }}%
                  </v-chip>
                  <v-chip v-if="product.isFeatured" color="amber-darken-2" size="small" prepend-icon="mdi-star" class="font-weight-bold">
                    Destacado
                  </v-chip>
                </div>

                <!-- Zoom hint -->
                <div class="zoom-hint">
                  <v-icon icon="mdi-magnify-plus" color="white" size="20" />
                </div>
              </v-img>
            </div>
          </v-col>

          <!-- Details column -->
          <v-col cols="12" md="7">
            <!-- Status chips -->
            <div class="d-flex flex-wrap ga-2 mb-3">
              <v-chip
                :color="product.inStock ? 'green' : 'red'"
                :prepend-icon="product.inStock ? 'mdi-check-circle' : 'mdi-close-circle'"
                size="small"
                variant="tonal"
              >
                {{ product.inStock ? 'En stock' : 'Sin stock' }}
              </v-chip>
              <v-chip
                :prepend-icon="categoryMap[product.category]?.icon ?? 'mdi-paw'"
                color="primary"
                variant="tonal"
                size="small"
              >
                {{ categoryMap[product.category]?.label ?? product.category }}
              </v-chip>
            </div>

            <h1 class="text-h4 font-weight-black mb-4" style="line-height:1.2">{{ product.name }}</h1>

            <!-- Price -->
            <div class="price-block mb-5">
              <template v-if="product.isOnSale && product.salePrice">
                <span class="text-h3 font-weight-black text-red">{{ formatCLP(product.salePrice) }}</span>
                <span class="text-h6 text-decoration-line-through text-grey ml-3">{{ formatCLP(product.price) }}</span>
                <v-chip color="red" variant="flat" size="small" class="ml-2 font-weight-bold text-white">
                  Ahorrás {{ formatCLP(product.price - product.salePrice) }}
                </v-chip>
              </template>
              <span v-else class="text-h3 font-weight-black text-primary">{{ formatCLP(product.price) }}</span>
            </div>

            <p class="text-body-1 text-grey-darken-1 mb-5" style="line-height:1.7">{{ product.description }}</p>

            <!-- Info pills -->
            <div class="d-flex flex-wrap ga-2 mb-5">
              <v-chip prepend-icon="mdi-weight" variant="tonal" color="grey">
                {{ product.weight }} kg
              </v-chip>
              <v-chip
                :prepend-icon="product.stock > 10 ? 'mdi-package-variant-closed' : 'mdi-alert'"
                :color="product.stock > 10 ? 'grey' : 'orange'"
                variant="tonal"
              >
                {{ product.stock }} en stock
              </v-chip>
            </div>

            <!-- Features -->
            <div v-if="product.features?.length > 0" class="mb-5">
              <p class="text-body-2 font-weight-bold text-grey-darken-2 mb-3 text-uppercase" style="letter-spacing:.08em">
                Características
              </p>
              <div class="d-flex flex-wrap ga-2">
                <v-chip
                  v-for="key in product.features"
                  :key="key"
                  :prepend-icon="FEATURES[key]?.icon ?? 'mdi-check-circle'"
                  color="primary"
                  variant="tonal"
                  size="small"
                >
                  {{ FEATURES[key]?.label ?? key }}
                </v-chip>
              </div>
            </div>

            <v-divider class="mb-5" />

            <!-- Quantity + Add to cart -->
            <div class="d-flex align-center ga-3 flex-wrap mb-4">
              <div class="qty-control">
                <v-btn icon="mdi-minus" variant="text" :disabled="quantity <= 1" @click="quantity--" />
                <span class="qty-num font-weight-bold">{{ quantity }}</span>
                <v-btn icon="mdi-plus" variant="text" @click="quantity++" />
              </div>
              <v-btn
                color="primary"
                size="large"
                :variant="added ? 'flat' : 'elevated'"
                :disabled="!product.inStock"
                @click="addToCart"
                :prepend-icon="added ? 'mdi-check' : 'mdi-cart-plus'"
                rounded="lg"
                class="flex-grow-1"
                elevation="2"
              >
                {{ added ? '¡Agregado al carrito!' : 'Agregar al carrito' }}
              </v-btn>
            </div>

            <!-- Already in cart notice -->
            <v-alert
              v-if="inCart"
              type="info"
              density="compact"
              variant="tonal"
              rounded="lg"
              :text="`Ya tienes ${inCart.quantity} en el carrito`"
            >
              <template #append>
                <v-btn size="x-small" variant="text" @click="router.push('/cart')">Ver carrito</v-btn>
              </template>
            </v-alert>
          </v-col>
        </v-row>
      </v-container>

      <!-- Related products -->
      <v-sheet v-if="relatedProducts.length > 0" color="grey-lighten-5" class="py-8">
        <v-container>
          <div class="d-flex align-center mb-5">
            <v-icon icon="mdi-tag-multiple" color="primary" class="mr-2" />
            <h2 class="text-h6 font-weight-bold">Productos relacionados</h2>
          </div>
          <v-row>
            <v-col
              v-for="p in relatedProducts"
              :key="p.id"
              cols="12"
              sm="6"
              md="3"
            >
              <ProductCard :product="p" />
            </v-col>
          </v-row>
        </v-container>
      </v-sheet>
    </template>

    <!-- Lightbox dialog -->
    <v-dialog v-model="lightbox" max-width="800">
      <v-card>
        <v-card-actions class="pa-2 justify-end">
          <v-btn icon="mdi-close" variant="text" @click="lightbox = false" />
        </v-card-actions>
        <v-img
          v-if="product"
          :src="product.imageUrl"
          max-height="700"
          contain
          class="bg-grey-lighten-3"
        />
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.img-wrapper {
  position: relative;
  cursor: zoom-in;
  border-radius: 12px;
  overflow: hidden;
}

.product-img {
  transition: transform 0.3s ease;
}
.img-wrapper:hover .product-img {
  transform: scale(1.03);
}

.img-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.zoom-hint {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(0,0,0,0.4);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}
.img-wrapper:hover .zoom-hint {
  opacity: 1;
}

.price-block {
  padding: 16px;
  background: rgba(103, 58, 183, 0.04);
  border-radius: 12px;
  border-left: 4px solid rgb(103, 58, 183);
}

.qty-control {
  display: flex;
  align-items: center;
  border: 2px solid rgba(0,0,0,0.12);
  border-radius: 10px;
  overflow: hidden;
}

.qty-num {
  min-width: 48px;
  text-align: center;
  font-size: 18px;
}
</style>
