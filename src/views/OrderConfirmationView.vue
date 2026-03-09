<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrdersStore } from '@/stores/ordersStore'
import { formatCLP } from '@/utils/currency'

const route = useRoute()
const router = useRouter()
const ordersStore = useOrdersStore()

const order = ref(null)
const loading = ref(true)

onMounted(async () => {
  order.value = await ordersStore.fetchOrder(route.params.id)
  loading.value = false
})
</script>

<template>
  <v-container class="py-6" style="max-width:700px">
    <div v-if="loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="64" />
    </div>

    <div v-else-if="!order" class="text-center py-12">
      <v-icon icon="mdi-alert-circle" size="80" color="error" />
      <p class="text-h6 mt-4">Pedido no encontrado</p>
      <v-btn color="primary" class="mt-4" @click="router.push('/')">Ir al inicio</v-btn>
    </div>

    <div v-else>
      <!-- Success header -->
      <div class="text-center mb-6">
        <v-icon icon="mdi-check-circle" size="80" color="success" />
        <h1 class="text-h5 font-weight-bold mt-3 mb-2">¡Pedido confirmado!</h1>
        <p class="text-body-1 text-grey">Tu pedido ha sido recibido con éxito.</p>
      </div>

      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-3">Detalles del pedido</p>
        <v-row dense>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Número de pedido</p>
            <p class="font-weight-bold text-primary">#{{ order.id.slice(0, 8).toUpperCase() }}</p>
          </v-col>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Fecha</p>
            <p class="font-weight-medium">{{ new Date(order.orderDate).toLocaleDateString('es-CL', { day:'2-digit', month:'long', year:'numeric' }) }}</p>
          </v-col>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Cliente</p>
            <p class="font-weight-medium">{{ order.customerName }}</p>
          </v-col>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Teléfono</p>
            <p class="font-weight-medium">{{ order.customerPhone }}</p>
          </v-col>
          <v-col cols="12">
            <p class="text-caption text-grey">Dirección de entrega</p>
            <p class="font-weight-medium">{{ order.deliveryAddress }}</p>
          </v-col>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Método de pago</p>
            <p class="font-weight-medium">{{ order.paymentMethod }}</p>
          </v-col>
          <v-col cols="12" sm="6">
            <p class="text-caption text-grey">Estado</p>
            <v-chip color="orange" size="small">Pendiente</v-chip>
          </v-col>
        </v-row>
      </v-card>

      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-3">Productos</p>
        <v-list density="compact" class="pa-0">
          <v-list-item
            v-for="item in order.items"
            :key="item.productId"
            class="px-0"
          >
            <template #prepend>
              <v-avatar size="48" rounded class="mr-2">
                <v-img :src="item.productImage" cover>
                  <template #error><v-icon icon="mdi-image-off" /></template>
                </v-img>
              </v-avatar>
            </template>
            <v-list-item-title class="text-body-2 text-wrap">{{ item.productName }}</v-list-item-title>
            <v-list-item-subtitle>x{{ item.quantity }} — {{ formatCLP(item.price) }} c/u</v-list-item-subtitle>
            <template #append>
              <span class="font-weight-bold">{{ formatCLP(item.price * item.quantity) }}</span>
            </template>
          </v-list-item>
        </v-list>
        <v-divider class="my-3" />
        <div class="d-flex justify-space-between">
          <span class="font-weight-bold text-h6">Total pagado</span>
          <span class="font-weight-bold text-h6 text-primary">{{ formatCLP(order.totalAmount) }}</span>
        </div>
      </v-card>

      <v-card class="pa-4 mb-6 bg-primary-lighten-5" variant="tonal" color="primary">
        <p class="font-weight-bold mb-2">
          <v-icon icon="mdi-information" class="mr-1" />
          Seguimiento de tu pedido
        </p>
        <p class="text-body-2">
          Puedes consultar el estado de tu pedido en cualquier momento usando tu número de teléfono o RUT en la sección de
          <strong>Seguimiento de pedidos</strong>.
        </p>
        <v-btn variant="tonal" color="primary" class="mt-3" @click="router.push('/tracking')" prepend-icon="mdi-map-marker-path">
          Seguir mi pedido
        </v-btn>
      </v-card>

      <v-btn color="primary" block size="large" @click="router.push('/')" prepend-icon="mdi-store">
        Seguir comprando
      </v-btn>
    </div>
  </v-container>
</template>
