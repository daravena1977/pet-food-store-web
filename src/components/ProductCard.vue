<script setup>
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { formatCLP } from '@/utils/currency'
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  product: { type: Object, required: true },
})

const router = useRouter()
const cartStore = useCartStore()
const wishlist = useWishlistStore()
const added = ref(false)
const visible = ref(false)
const cardEl = ref(null)

const inCart = computed(() => cartStore.items.some(i => i.productId === props.product.id))
const isFav = computed(() => wishlist.isFavorite(props.product.id))

onMounted(() => {
  const el = cardEl.value?.$el ?? cardEl.value
  if (!el) { visible.value = true; return }
  const observer = new IntersectionObserver(
    ([entry]) => { if (entry.isIntersecting) { visible.value = true; observer.disconnect() } },
    { threshold: 0.05 }
  )
  observer.observe(el)
})

function addToCart(e) {
  e.stopPropagation()
  cartStore.addToCart(props.product)
  added.value = true
  setTimeout(() => { added.value = false }, 1500)
}

function toggleFav(e) {
  e.stopPropagation()
  wishlist.toggle(props.product.id)
}

function goDetail() {
  router.push(`/product/${props.product.id}`)
}

const discountPercent = (p) =>
  p.isOnSale && p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0

const categoryIcon = { perro: 'mdi-dog', gato: 'mdi-cat', aves: 'mdi-bird' }
</script>

<template>
  <v-card
    ref="cardEl"
    height="100%"
    :class="['product-card d-flex flex-column', visible ? 'card-visible' : 'card-hidden']"
    @click="goDetail"
    style="cursor:pointer"
  >
    <!-- Image -->
    <div class="product-img-wrap">
      <v-img :src="product.imageUrl" height="200" cover class="bg-grey-lighten-3">
        <template #error>
          <div class="d-flex align-center justify-center fill-height">
            <v-icon icon="mdi-image-off" size="64" color="grey" />
          </div>
        </template>
      </v-img>

      <!-- Badges top-left -->
      <div class="product-badges">
        <v-chip v-if="product.isOnSale" color="red" size="small" class="font-weight-bold">
          -{{ discountPercent(product) }}%
        </v-chip>
        <v-chip v-if="product.isFeatured" color="amber-darken-2" size="small" prepend-icon="mdi-star" class="font-weight-bold">
          Destacado
        </v-chip>
        <v-chip v-if="inCart" color="primary" size="small" prepend-icon="mdi-cart-check" class="font-weight-bold">
          En carrito
        </v-chip>
      </div>

      <!-- Wishlist button top-right -->
      <v-btn
        icon
        size="small"
        class="wishlist-btn"
        :color="isFav ? 'red' : 'white'"
        :variant="isFav ? 'flat' : 'flat'"
        @click="toggleFav"
      >
        <v-icon :icon="isFav ? 'mdi-heart' : 'mdi-heart-outline'" size="18" :color="isFav ? 'white' : 'grey-darken-1'" />
      </v-btn>

      <!-- Out of stock overlay -->
      <div v-if="!product.inStock" class="product-no-stock">
        <span class="text-caption font-weight-bold text-white">Sin stock</span>
      </div>

      <!-- Category chip bottom-right -->
      <v-chip
        :prepend-icon="categoryIcon[product.category] ?? 'mdi-paw'"
        size="x-small"
        color="white"
        class="product-category-chip"
        style="opacity:0.9"
      >
        {{ product.category }}
      </v-chip>
    </div>

    <!-- Content -->
    <v-card-title class="text-body-1 font-weight-bold pb-0 pt-3" style="white-space:normal;line-height:1.3">
      {{ product.name }}
    </v-card-title>

    <v-card-subtitle class="pt-1 pb-0">
      <div>
        <span v-if="product.isOnSale && product.salePrice">
          <span class="text-red font-weight-bold">{{ formatCLP(product.salePrice) }}</span>
          <span class="text-decoration-line-through text-grey ml-2 text-caption">{{ formatCLP(product.price) }}</span>
        </span>
        <span v-else class="font-weight-bold text-primary">{{ formatCLP(product.price) }}</span>
      </div>
      <div class="mt-1">
        <v-icon icon="mdi-weight" size="12" color="grey" class="mr-1" />
        <span class="text-caption text-grey">{{ product.weight }} kg</span>
      </div>
    </v-card-subtitle>

    <v-spacer />

    <v-card-actions @click.stop class="pt-2">
      <v-btn
        block
        color="primary"
        :variant="added ? 'flat' : 'tonal'"
        :disabled="!product.inStock"
        @click="addToCart"
        :prepend-icon="added ? 'mdi-check' : 'mdi-cart-plus'"
      >
        {{ added ? 'Agregado' : 'Agregar al carrito' }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.card-hidden {
  opacity: 0;
  transform: translateY(20px);
}
.card-visible {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.product-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.4s ease;
}
.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.14) !important;
}

.product-img-wrap {
  position: relative;
  overflow: hidden;
}

.product-badges {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wishlist-btn {
  position: absolute;
  top: 8px;
  right: 8px;
}

.product-no-stock {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-category-chip {
  position: absolute;
  bottom: 8px;
  right: 8px;
  text-transform: capitalize;
}
</style>
