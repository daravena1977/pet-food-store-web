<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useProductsStore } from '@/stores/productsStore'
import { useCartStore } from '@/stores/cartStore'
import ProductCard from '@/components/ProductCard.vue'

const router = useRouter()
const wishlist = useWishlistStore()
const productsStore = useProductsStore()
const cartStore = useCartStore()

const favoriteProducts = computed(() =>
  productsStore.products.filter(p => wishlist.isFavorite(p.id))
)

function addAllToCart() {
  favoriteProducts.value
    .filter(p => p.inStock)
    .forEach(p => cartStore.addToCart(p))
}
</script>

<template>
  <v-container class="py-6" style="max-width:1100px">

    <!-- Header -->
    <div class="d-flex align-center flex-wrap ga-3 mb-6">
      <div>
        <h1 class="text-h5 font-weight-black d-flex align-center ga-2">
          <v-icon icon="mdi-heart" color="red" />
          Mis Favoritos
        </h1>
        <p class="text-body-2 text-grey mb-0 mt-1">
          {{ favoriteProducts.length }} producto{{ favoriteProducts.length !== 1 ? 's' : '' }} guardado{{ favoriteProducts.length !== 1 ? 's' : '' }}
        </p>
      </div>

      <v-spacer />

      <v-btn
        v-if="favoriteProducts.length > 0"
        color="primary"
        variant="tonal"
        rounded="pill"
        prepend-icon="mdi-cart-arrow-down"
        @click="addAllToCart"
      >
        Agregar todo al carrito
      </v-btn>
    </div>

    <!-- Loading -->
    <v-row v-if="productsStore.loading">
      <v-col v-for="n in 4" :key="n" cols="12" sm="6" md="4" lg="3">
        <v-card><v-skeleton-loader type="image, article, button" /></v-card>
      </v-col>
    </v-row>

    <!-- Empty state -->
    <div v-else-if="favoriteProducts.length === 0" class="text-center py-16">
      <div class="empty-heart-wrap mx-auto mb-6">
        <v-icon icon="mdi-heart-outline" size="100" color="red-lighten-3" />
      </div>
      <h2 class="text-h6 font-weight-bold mb-2">Aún no tienes favoritos</h2>
      <p class="text-body-2 text-grey mb-6 mx-auto" style="max-width:320px">
        Presiona el corazón en cualquier producto para guardarlo aquí y encontrarlo fácilmente.
      </p>
      <v-btn
        color="primary"
        rounded="pill"
        size="large"
        prepend-icon="mdi-shopping"
        @click="router.push('/')"
      >
        Explorar productos
      </v-btn>
    </div>

    <!-- Products grid -->
    <template v-else>
      <v-row>
        <v-col
          v-for="product in favoriteProducts"
          :key="product.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <ProductCard :product="product" />
        </v-col>
      </v-row>

      <!-- Clear all -->
      <div class="text-center mt-8">
        <v-btn
          variant="text"
          color="grey"
          size="small"
          prepend-icon="mdi-heart-off"
          @click="favoriteProducts.forEach(p => wishlist.toggle(p.id))"
        >
          Limpiar todos los favoritos
        </v-btn>
      </div>
    </template>

  </v-container>
</template>

<style scoped>
.empty-heart-wrap {
  width: 140px;
  height: 140px;
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
}
</style>
