<script setup>
import { ref } from 'vue'
import { useOrdersStore, ORDER_STATUSES } from '@/stores/ordersStore'
import { formatCLP } from '@/utils/currency'

const ordersStore = useOrdersStore()

const searchType = ref('phone')
const searchValue = ref('')
const results = ref([])
const searched = ref(false)
const loading = ref(false)
const error = ref(null)

async function search() {
  if (!searchValue.value.trim()) return
  loading.value = true
  error.value = null
  searched.value = true
  try {
    const field = searchType.value === 'phone' ? 'customerPhone' : 'customerRut'
    results.value = await ordersStore.searchOrders(field, searchValue.value.trim())
    results.value.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function statusIndex(status) {
  return ORDER_STATUSES.findIndex((s) => s.value === status)
}

const timeline = [
  { status: 'OrderStatus.pending', label: 'Pedido recibido', icon: 'mdi-clock' },
  { status: 'OrderStatus.processing', label: 'En preparación', icon: 'mdi-package-variant' },
  { status: 'OrderStatus.shipped', label: 'En camino', icon: 'mdi-truck' },
  { status: 'OrderStatus.delivered', label: 'Entregado', icon: 'mdi-check-circle' },
]
</script>

<template>
  <v-container class="py-6" style="max-width:800px">
    <h1 class="text-h5 font-weight-bold mb-2">
      <v-icon icon="mdi-map-marker-path" class="mr-2" />
      Seguimiento de pedidos
    </h1>
    <p class="text-body-2 text-grey mb-6">Ingresa tu teléfono o RUT para consultar el estado de tus pedidos.</p>

    <v-card class="pa-4 mb-6">
      <v-radio-group v-model="searchType" inline class="mb-3">
        <v-radio label="Buscar por teléfono" value="phone" />
        <v-radio label="Buscar por RUT" value="rut" />
      </v-radio-group>

      <div class="d-flex ga-2">
        <v-text-field
          v-model="searchValue"
          :label="searchType === 'phone' ? 'Número de teléfono (+56XXXXXXXXX)' : 'RUT (XX.XXX.XXX-X)'"
          :prepend-inner-icon="searchType === 'phone' ? 'mdi-phone' : 'mdi-card-account-details'"
          variant="outlined"
          density="comfortable"
          class="flex-grow-1"
          @keyup.enter="search"
          hide-details
        />
        <v-btn
          color="primary"
          size="large"
          :loading="loading"
          @click="search"
          icon="mdi-magnify"
        />
      </div>
    </v-card>

    <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>

    <div v-if="loading" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <div v-else-if="searched && results.length === 0" class="text-center py-8">
      <v-icon icon="mdi-magnify-close" size="72" color="grey" />
      <p class="text-h6 text-grey mt-3">No se encontraron pedidos</p>
    </div>

    <div v-else-if="results.length > 0">
      <p class="text-subtitle-1 font-weight-bold mb-3">{{ results.length }} pedido(s) encontrado(s)</p>

      <v-card
        v-for="order in results"
        :key="order.id"
        class="mb-4"
        elevation="2"
      >
        <v-card-title class="d-flex justify-space-between align-center flex-wrap ga-2">
          <span class="text-body-1 font-weight-bold">
            Pedido #{{ order.id.slice(0, 8).toUpperCase() }}
          </span>
          <v-chip :color="ordersStore.statusColor(order.status)" size="small">
            {{ ordersStore.statusLabel(order.status) }}
          </v-chip>
        </v-card-title>

        <v-card-subtitle>
          {{ new Date(order.orderDate).toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' }) }}
          — {{ formatCLP(order.totalAmount) }}
        </v-card-subtitle>

        <v-card-text>
          <!-- Timeline -->
          <div v-if="order.status !== 'OrderStatus.cancelled'" class="mb-4">
            <v-timeline density="compact" side="end" align="start">
              <v-timeline-item
                v-for="step in timeline"
                :key="step.status"
                :dot-color="statusIndex(order.status) >= statusIndex(step.status) ? 'primary' : 'grey-lighten-2'"
                size="small"
              >
                <template #icon>
                  <v-icon :icon="step.icon" size="small" :color="statusIndex(order.status) >= statusIndex(step.status) ? 'white' : 'grey'" />
                </template>
                <span
                  :class="statusIndex(order.status) >= statusIndex(step.status) ? 'font-weight-bold text-primary' : 'text-grey'"
                  class="text-body-2"
                >
                  {{ step.label }}
                </span>
              </v-timeline-item>
            </v-timeline>
          </div>

          <v-alert v-else type="error" variant="tonal" density="compact">
            Este pedido fue cancelado.
          </v-alert>

          <!-- Items -->
          <v-expansion-panels variant="accordion">
            <v-expansion-panel>
              <v-expansion-panel-title class="text-body-2 font-weight-medium">
                Ver productos ({{ order.items?.length ?? 0 }})
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-list density="compact" class="pa-0">
                  <v-list-item
                    v-for="item in order.items"
                    :key="item.productId"
                    class="px-0"
                  >
                    <template #prepend>
                      <v-avatar size="40" rounded class="mr-2">
                        <v-img :src="item.productImage" cover>
                          <template #error><v-icon icon="mdi-image-off" /></template>
                        </v-img>
                      </v-avatar>
                    </template>
                    <v-list-item-title class="text-body-2 text-wrap">{{ item.productName ?? item.name ?? 'Producto' }}</v-list-item-title>
                    <v-list-item-subtitle>x{{ item.quantity ?? 1 }}</v-list-item-subtitle>
                    <template #append>
                      <span v-if="(item.price ?? item.unitPrice ?? item.salePrice)" class="text-body-2 font-weight-bold">
                        {{ formatCLP((item.price ?? item.unitPrice ?? item.salePrice) * (item.quantity ?? 1)) }}
                      </span>
                    </template>
                  </v-list-item>
                </v-list>
                <v-divider class="mt-2 mb-2" />
                <div class="d-flex justify-space-between">
                  <span class="font-weight-bold">Total</span>
                  <span class="font-weight-bold text-primary">
                    {{ order.totalAmount ? formatCLP(order.totalAmount) : '—' }}
                  </span>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>
      </v-card>
    </div>
  </v-container>
</template>
