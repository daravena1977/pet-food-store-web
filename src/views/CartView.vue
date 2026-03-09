<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { formatCLP } from '@/utils/currency'

const router = useRouter()
const cartStore = useCartStore()
const clearing = ref(false)

function itemPrice(item) {
  return item.salePrice != null ? item.salePrice : item.price
}

function confirmClear() {
  clearing.value = true
}
</script>

<template>
  <v-container class="py-6" style="max-width:900px">

    <!-- Empty state -->
    <div v-if="cartStore.items.length === 0" class="text-center py-16">
      <v-icon icon="mdi-cart-off" size="110" color="grey-lighten-1" />
      <h2 class="text-h5 font-weight-bold text-grey mt-5 mb-2">Tu carrito está vacío</h2>
      <p class="text-body-1 text-grey mb-6">¡Agrega productos para comenzar tu compra!</p>
      <v-btn color="primary" size="large" rounded="pill" prepend-icon="mdi-store" @click="router.push('/')">
        Ir a la tienda
      </v-btn>
    </div>

    <v-row v-else>
      <!-- Left: items list -->
      <v-col cols="12" md="8">
        <div class="d-flex align-center justify-space-between mb-4">
          <h1 class="text-h6 font-weight-bold">
            <v-icon icon="mdi-cart" class="mr-2" color="primary" />
            Mi carrito
            <v-chip size="small" color="primary" variant="tonal" class="ml-2">
              {{ cartStore.totalItems }}
            </v-chip>
          </h1>
          <!-- Clear cart button -->
          <v-btn
            v-if="!clearing"
            variant="text"
            color="red"
            size="small"
            prepend-icon="mdi-delete-sweep"
            @click="confirmClear"
          >
            Vaciar
          </v-btn>
          <div v-else class="d-flex align-center ga-2">
            <span class="text-caption text-grey">¿Vaciar todo?</span>
            <v-btn size="x-small" color="red" variant="flat" @click="cartStore.clearCart(); clearing = false">
              Sí
            </v-btn>
            <v-btn size="x-small" variant="text" @click="clearing = false">No</v-btn>
          </div>
        </div>

        <v-card elevation="1" rounded="lg">
          <template v-for="(item, index) in cartStore.items" :key="item.productId">
            <div class="cart-item pa-4">
              <!-- Image -->
              <v-avatar size="88" rounded="lg" class="flex-shrink-0 mr-4" style="cursor:pointer"
                @click="router.push(`/product/${item.productId}`)">
                <v-img :src="item.productImage" cover>
                  <template #error>
                    <v-icon icon="mdi-image-off" color="grey" />
                  </template>
                </v-img>
              </v-avatar>

              <!-- Info -->
              <div class="flex-grow-1 min-width-0">
                <div class="font-weight-bold text-body-1 text-truncate mb-1"
                  style="cursor:pointer" @click="router.push(`/product/${item.productId}`)">
                  {{ item.productName }}
                </div>
                <div class="mb-2">
                  <span v-if="item.salePrice" class="text-red font-weight-bold">
                    {{ formatCLP(item.salePrice) }}
                  </span>
                  <span v-else class="text-primary font-weight-bold">
                    {{ formatCLP(item.price) }}
                  </span>
                  <span class="text-grey text-caption ml-1">c/u</span>
                </div>

                <div class="d-flex align-center justify-space-between flex-wrap ga-2">
                  <!-- Quantity control -->
                  <div class="qty-control">
                    <v-btn
                      icon="mdi-minus"
                      variant="text"
                      size="x-small"
                      density="compact"
                      @click="cartStore.updateQuantity(item.productId, item.quantity - 1)"
                    />
                    <span class="qty-num font-weight-bold">{{ item.quantity }}</span>
                    <v-btn
                      icon="mdi-plus"
                      variant="text"
                      size="x-small"
                      density="compact"
                      @click="cartStore.updateQuantity(item.productId, item.quantity + 1)"
                    />
                  </div>

                  <!-- Subtotal -->
                  <span class="text-body-1 font-weight-bold text-primary">
                    {{ formatCLP(itemPrice(item) * item.quantity) }}
                  </span>
                </div>
              </div>

              <!-- Delete -->
              <v-btn
                icon="mdi-close"
                variant="text"
                color="grey"
                size="small"
                class="ml-2 flex-shrink-0"
                @click="cartStore.removeFromCart(item.productId)"
              />
            </div>
            <v-divider v-if="index < cartStore.items.length - 1" />
          </template>
        </v-card>

        <v-btn
          variant="text"
          prepend-icon="mdi-arrow-left"
          class="mt-4"
          @click="router.push('/')"
        >
          Seguir comprando
        </v-btn>
      </v-col>

      <!-- Right: summary -->
      <v-col cols="12" md="4">
        <v-card elevation="2" rounded="lg" class="pa-5 summary-card">
          <h2 class="text-h6 font-weight-bold mb-5">Resumen del pedido</h2>

          <!-- Items breakdown -->
          <div
            v-for="item in cartStore.items"
            :key="item.productId"
            class="d-flex justify-space-between align-center mb-2"
          >
            <span class="text-body-2 text-grey-darken-1 text-truncate mr-2" style="max-width:180px">
              {{ item.productName }}
              <span class="text-grey"> x{{ item.quantity }}</span>
            </span>
            <span class="text-body-2 font-weight-medium flex-shrink-0">
              {{ formatCLP(itemPrice(item) * item.quantity) }}
            </span>
          </div>

          <v-divider class="my-4" />

          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-body-1">Subtotal</span>
            <span class="font-weight-bold">{{ formatCLP(cartStore.totalAmount) }}</span>
          </div>
          <div class="d-flex justify-space-between align-center mb-4">
            <span class="text-body-1">Despacho</span>
            <v-chip color="green" size="small" variant="tonal">A convenir</v-chip>
          </div>

          <v-divider class="mb-4" />

          <div class="d-flex justify-space-between align-center mb-6">
            <span class="text-h6 font-weight-bold">Total</span>
            <span class="text-h5 font-weight-black text-primary">{{ formatCLP(cartStore.totalAmount) }}</span>
          </div>

          <v-btn
            color="primary"
            size="large"
            block
            rounded="lg"
            append-icon="mdi-arrow-right"
            elevation="2"
            @click="router.push('/checkout')"
          >
            Ir a pagar
          </v-btn>

          <!-- Security badges -->
          <div class="d-flex justify-center ga-3 mt-4">
            <div class="text-center">
              <v-icon icon="mdi-lock" size="16" color="grey" />
              <p class="text-caption text-grey mb-0">Pago seguro</p>
            </div>
            <div class="text-center">
              <v-icon icon="mdi-shield-check" size="16" color="grey" />
              <p class="text-caption text-grey mb-0">Datos protegidos</p>
            </div>
            <div class="text-center">
              <v-icon icon="mdi-truck-fast" size="16" color="grey" />
              <p class="text-caption text-grey mb-0">Envío rápido</p>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.cart-item {
  display: flex;
  align-items: center;
}

.qty-control {
  display: flex;
  align-items: center;
  border: 1px solid rgba(0,0,0,0.12);
  border-radius: 8px;
  overflow: hidden;
}

.qty-num {
  min-width: 36px;
  text-align: center;
  font-size: 15px;
}

.summary-card {
  position: sticky;
  top: 80px;
}

@media (max-width: 960px) {
  .summary-card {
    position: static;
  }
}
</style>
