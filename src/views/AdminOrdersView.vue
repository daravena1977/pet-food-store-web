<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrdersStore, ORDER_STATUSES } from '@/stores/ordersStore'
import { formatCLP } from '@/utils/currency'

const router = useRouter()
const ordersStore = useOrdersStore()

const selectedStatus = ref('all')
const updatingId = ref(null)

const statusFilters = [{ value: 'all', label: 'Todos' }, ...ORDER_STATUSES]

const filteredOrders = computed(() => {
  if (selectedStatus.value === 'all') return ordersStore.orders
  return ordersStore.orders.filter((o) => o.status === selectedStatus.value)
})

async function updateStatus(order, status) {
  updatingId.value = order.id
  await ordersStore.updateOrderStatus(order.id, status)
  updatingId.value = null
}

onMounted(() => {
  ordersStore.fetchOrders()
})
</script>

<template>
  <v-container fluid class="pa-4">
    <!-- Header -->
    <div class="d-flex justify-space-between align-center mb-4 flex-wrap ga-2">
      <div>
        <h1 class="text-h5 font-weight-bold">Gestión de Pedidos</h1>
        <p class="text-caption text-grey">{{ ordersStore.orders.length }} pedidos en total</p>
      </div>
      <v-btn
        variant="outlined"
        color="primary"
        @click="router.push('/admin/dashboard')"
        prepend-icon="mdi-arrow-left"
      >
        Dashboard
      </v-btn>
    </div>

    <!-- Status filter -->
    <div class="d-flex flex-wrap ga-2 mb-4">
      <v-chip
        v-for="f in statusFilters"
        :key="f.value"
        :color="selectedStatus === f.value ? (f.color ?? 'primary') : 'default'"
        :variant="selectedStatus === f.value ? 'elevated' : 'tonal'"
        class="cursor-pointer"
        @click="selectedStatus = f.value"
      >
        {{ f.label }}
        <v-badge
          v-if="f.value !== 'all'"
          :content="ordersStore.orders.filter(o => o.status === f.value).length"
          inline
          color="white"
          text-color="primary"
        />
      </v-chip>
    </div>

    <!-- Loading -->
    <div v-if="ordersStore.loading" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- Empty -->
    <div v-else-if="filteredOrders.length === 0" class="text-center py-12">
      <v-icon icon="mdi-clipboard-list" size="72" color="grey" />
      <p class="text-h6 text-grey mt-3">No hay pedidos</p>
    </div>

    <!-- Orders table (desktop) -->
    <v-card v-else class="d-none d-md-block">
      <v-table>
        <thead>
          <tr>
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Teléfono</th>
            <th>Dirección</th>
            <th>Total</th>
            <th>Fecha</th>
            <th>Estado</th>
            <th>Cambiar estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in filteredOrders" :key="order.id">
            <td>
              <span class="font-weight-bold text-primary">#{{ order.id.slice(0, 8).toUpperCase() }}</span>
              <br />
              <span class="text-caption text-grey">{{ order.items?.length ?? 0 }} producto(s)</span>
            </td>
            <td>{{ order.customerName }}</td>
            <td>{{ order.customerPhone }}</td>
            <td style="max-width:200px;white-space:normal" class="text-caption">{{ order.deliveryAddress }}</td>
            <td class="font-weight-bold text-primary">{{ formatCLP(order.totalAmount) }}</td>
            <td class="text-caption">
              {{ new Date(order.orderDate).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: '2-digit' }) }}
            </td>
            <td>
              <v-chip :color="ordersStore.statusColor(order.status)" size="small">
                {{ ordersStore.statusLabel(order.status) }}
              </v-chip>
            </td>
            <td>
              <v-select
                :model-value="order.status"
                :items="ORDER_STATUSES"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                style="min-width:160px"
                :loading="updatingId === order.id"
                :disabled="updatingId === order.id"
                @update:model-value="(val) => updateStatus(order, val)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Orders cards (mobile) -->
    <div class="d-md-none">
      <v-card
        v-for="order in filteredOrders"
        :key="order.id"
        class="mb-3"
        elevation="2"
      >
        <v-card-title class="d-flex justify-space-between align-center flex-wrap ga-2 pb-1">
          <span class="text-body-1 font-weight-bold text-primary">
            #{{ order.id.slice(0, 8).toUpperCase() }}
          </span>
          <v-chip :color="ordersStore.statusColor(order.status)" size="small">
            {{ ordersStore.statusLabel(order.status) }}
          </v-chip>
        </v-card-title>

        <v-card-text class="pb-2">
          <p class="text-body-2 mb-1"><v-icon icon="mdi-account" size="small" class="mr-1" />{{ order.customerName }}</p>
          <p class="text-body-2 mb-1"><v-icon icon="mdi-phone" size="small" class="mr-1" />{{ order.customerPhone }}</p>
          <p class="text-body-2 mb-1"><v-icon icon="mdi-map-marker" size="small" class="mr-1" />{{ order.deliveryAddress }}</p>
          <p class="text-body-2 mb-1">
            <v-icon icon="mdi-cash" size="small" class="mr-1" />
            <span class="font-weight-bold text-primary">{{ formatCLP(order.totalAmount) }}</span>
            — {{ order.items?.length ?? 0 }} producto(s)
          </p>
          <p class="text-caption text-grey">{{ new Date(order.orderDate).toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' }) }}</p>

          <v-select
            :model-value="order.status"
            :items="ORDER_STATUSES"
            item-title="label"
            item-value="value"
            label="Cambiar estado"
            variant="outlined"
            density="compact"
            hide-details
            class="mt-3"
            :loading="updatingId === order.id"
            :disabled="updatingId === order.id"
            @update:model-value="(val) => updateStatus(order, val)"
          />
        </v-card-text>
      </v-card>
    </div>
  </v-container>
</template>
