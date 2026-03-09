<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/productsStore'
import { useAdminStore } from '@/stores/adminStore'
import { formatCLP } from '@/utils/currency'

const router = useRouter()
const productsStore = useProductsStore()
const adminStore = useAdminStore()

const selectedCategory = ref('todos')
const search = ref('')
const deleteDialog = ref(false)
const productToDelete = ref(null)
const deletingId = ref(null)
const updatingStockId = ref(null)

const categoryGroups = [
  {
    label: 'Por mascota',
    items: [
      { value: 'perro', label: 'Perros', icon: 'mdi-dog' },
      { value: 'gato', label: 'Gatos', icon: 'mdi-cat' },
      { value: 'aves', label: 'Aves', icon: 'mdi-bird' },
      { value: 'peces', label: 'Peces', icon: 'mdi-fish' },
      { value: 'pequeños', label: 'Pequeños', icon: 'mdi-rabbit' },
    ],
  },
  {
    label: 'Por tipo',
    items: [
      { value: 'alimentos', label: 'Alimentos', icon: 'mdi-food-drumstick' },
      { value: 'accesorios', label: 'Accesorios', icon: 'mdi-collar' },
      { value: 'higiene', label: 'Higiene', icon: 'mdi-shower-head' },
      { value: 'salud', label: 'Salud', icon: 'mdi-medical-bag' },
      { value: 'juguetes', label: 'Juguetes', icon: 'mdi-emoticon-happy' },
    ],
  },
]

const allCategories = [
  { value: 'todos', label: 'Todos', icon: 'mdi-apps' },
  ...categoryGroups.flatMap(g => g.items),
]

// Mapa de colores por categoría
const categoryColor = {
  perro: 'brown', gato: 'purple', aves: 'teal', peces: 'blue', pequeños: 'orange',
  alimentos: 'green', accesorios: 'indigo', higiene: 'cyan', salud: 'red', juguetes: 'pink',
}

const filteredProducts = computed(() => {
  let list = productsStore.products
  if (selectedCategory.value !== 'todos') {
    list = list.filter((p) =>
      p.category === selectedCategory.value ||
      p.subcategory === selectedCategory.value ||
      (Array.isArray(p.categories) && p.categories.includes(selectedCategory.value))
    )
  }
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    list = list.filter((p) => p.name.toLowerCase().includes(q))
  }
  return list
})

function countByCategory(cat) {
  if (cat === 'todos') return productsStore.products.length
  return productsStore.products.filter((p) =>
    p.category === cat ||
    p.subcategory === cat ||
    (Array.isArray(p.categories) && p.categories.includes(cat))
  ).length
}

function confirmDelete(product) {
  productToDelete.value = product
  deleteDialog.value = true
}

async function deleteProduct() {
  if (!productToDelete.value) return
  deletingId.value = productToDelete.value.id
  await productsStore.deleteProduct(productToDelete.value.id)
  deleteDialog.value = false
  productToDelete.value = null
  deletingId.value = null
}

async function changeStock(product, delta) {
  const newStock = Math.max(0, (product.stock ?? 0) + delta)
  updatingStockId.value = product.id
  await productsStore.updateStock(product.id, newStock)
  updatingStockId.value = null
}

function logout() {
  adminStore.logout()
  router.push('/admin')
}

onMounted(() => {
  productsStore.fetchProducts()
})
</script>

<template>
  <v-container fluid class="pa-4">
    <!-- Header -->
    <div class="d-flex justify-space-between align-center mb-5 flex-wrap ga-2">
      <div>
        <h1 class="text-h5 font-weight-bold">Panel de Administración</h1>
        <p class="text-caption text-grey">Pet Food Store — {{ productsStore.products.length }} productos en total</p>
      </div>
      <div class="d-flex ga-2 flex-wrap">
        <v-btn variant="outlined" color="primary" @click="router.push('/admin/orders')" prepend-icon="mdi-clipboard-list">
          Pedidos
        </v-btn>
        <v-btn color="primary" @click="router.push('/admin/products/new')" prepend-icon="mdi-plus">
          Nuevo producto
        </v-btn>
        <v-btn variant="outlined" color="error" @click="logout" prepend-icon="mdi-logout">
          Salir
        </v-btn>
      </div>
    </div>

    <!-- Search -->
    <v-text-field
      v-model="search"
      label="Buscar producto..."
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="compact"
      hide-details
      clearable
      rounded="lg"
      class="mb-4"
      style="max-width:400px"
    />

    <!-- Category filter: chip "Todos" -->
    <div class="mb-2">
      <v-chip
        :color="selectedCategory === 'todos' ? 'primary' : 'default'"
        :variant="selectedCategory === 'todos' ? 'elevated' : 'tonal'"
        class="cursor-pointer mr-2 mb-2"
        prepend-icon="mdi-apps"
        @click="selectedCategory = 'todos'"
      >
        Todos
        <v-badge :content="productsStore.products.length" inline color="white" text-color="primary" />
      </v-chip>
    </div>

    <!-- Category groups -->
    <div v-for="group in categoryGroups" :key="group.label" class="mb-3">
      <p class="text-caption font-weight-bold text-uppercase text-grey mb-2">{{ group.label }}</p>
      <div class="d-flex flex-wrap ga-2">
        <v-chip
          v-for="cat in group.items"
          :key="cat.value"
          :color="selectedCategory === cat.value ? 'primary' : 'default'"
          :variant="selectedCategory === cat.value ? 'elevated' : 'tonal'"
          class="cursor-pointer"
          :prepend-icon="cat.icon"
          @click="selectedCategory = cat.value"
        >
          {{ cat.label }}
          <v-badge
            v-if="countByCategory(cat.value) > 0"
            :content="countByCategory(cat.value)"
            inline
            :color="selectedCategory === cat.value ? 'white' : 'primary'"
            :text-color="selectedCategory === cat.value ? 'primary' : 'white'"
          />
        </v-chip>
      </div>
    </div>

    <!-- Result count -->
    <p class="text-caption text-grey mb-3 mt-1">
      Mostrando {{ filteredProducts.length }} producto(s)
      <span v-if="selectedCategory !== 'todos'">
        en "{{ allCategories.find(c => c.value === selectedCategory)?.label }}"
      </span>
    </p>

    <!-- Loading -->
    <div v-if="productsStore.loading" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- Products Table -->
    <v-card v-else rounded="lg">
      <v-table>
        <thead>
          <tr>
            <th>Imagen</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredProducts.length === 0">
            <td colspan="7" class="text-center py-8 text-grey">No se encontraron productos</td>
          </tr>
          <tr v-for="product in filteredProducts" :key="product.id">
            <td>
              <v-avatar size="48" rounded>
                <v-img :src="product.imageUrl" cover>
                  <template #error>
                    <v-icon icon="mdi-image-off" />
                  </template>
                </v-img>
              </v-avatar>
            </td>
            <td>
              <p class="font-weight-medium text-body-2 mb-0">{{ product.name }}</p>
              <div class="d-flex ga-1 mt-1">
                <v-chip v-if="product.isFeatured" size="x-small" color="amber" variant="tonal" prepend-icon="mdi-star">
                  Destacado
                </v-chip>
                <v-chip v-if="product.isOnSale" size="x-small" color="red" variant="tonal" prepend-icon="mdi-tag">
                  Oferta
                </v-chip>
              </div>
            </td>
            <td>
              <div class="d-flex flex-column ga-1">
                <!-- Mascota -->
                <v-chip
                  v-if="product.category"
                  :color="categoryColor[product.category] ?? 'grey'"
                  size="x-small"
                  variant="tonal"
                  :prepend-icon="allCategories.find(c => c.value === product.category)?.icon ?? 'mdi-paw'"
                >
                  {{ allCategories.find(c => c.value === product.category)?.label ?? product.category }}
                </v-chip>
                <!-- Tipo -->
                <v-chip
                  v-if="product.productType"
                  :color="categoryColor[product.productType] ?? 'grey'"
                  size="x-small"
                  variant="tonal"
                  :prepend-icon="allCategories.find(c => c.value === product.productType)?.icon ?? 'mdi-tag'"
                >
                  {{ allCategories.find(c => c.value === product.productType)?.label ?? product.productType }}
                </v-chip>
                <span v-if="!product.category && !product.productType" class="text-caption text-grey">—</span>
              </div>
            </td>
            <td>
              <p v-if="product.isOnSale && product.salePrice" class="mb-0">
                <span class="text-red font-weight-bold text-body-2">{{ formatCLP(product.salePrice) }}</span>
                <br />
                <span class="text-decoration-line-through text-grey text-caption">{{ formatCLP(product.price) }}</span>
              </p>
              <span v-else class="font-weight-bold text-body-2 text-primary">{{ formatCLP(product.price) }}</span>
            </td>
            <td>
              <div class="d-flex align-center ga-1">
                <v-btn
                  icon="mdi-minus"
                  variant="text"
                  size="x-small"
                  :disabled="updatingStockId === product.id || (product.stock ?? 0) <= 0"
                  @click="changeStock(product, -1)"
                />
                <span
                  class="font-weight-bold"
                  style="min-width:28px;text-align:center"
                  :class="(product.stock ?? 0) === 0 ? 'text-red' : (product.stock ?? 0) <= 5 ? 'text-orange' : 'text-green'"
                >
                  {{ product.stock ?? 0 }}
                </span>
                <v-btn
                  icon="mdi-plus"
                  variant="text"
                  size="x-small"
                  :disabled="updatingStockId === product.id"
                  @click="changeStock(product, 1)"
                />
              </div>
            </td>
            <td>
              <v-chip
                :color="product.inStock ? 'green' : 'red'"
                size="x-small"
                variant="tonal"
              >
                {{ product.inStock ? 'En stock' : 'Sin stock' }}
              </v-chip>
            </td>
            <td>
              <v-btn
                icon="mdi-pencil"
                variant="text"
                color="primary"
                size="small"
                @click="router.push(`/admin/products/${product.id}/edit`)"
              />
              <v-btn
                icon="mdi-delete"
                variant="text"
                color="error"
                size="small"
                @click="confirmDelete(product)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Delete dialog -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-title>Confirmar eliminación</v-card-title>
        <v-card-text>
          ¿Estás seguro de que deseas eliminar <strong>{{ productToDelete?.name }}</strong>? Esta acción no se puede deshacer.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deletingId !== null" @click="deleteProduct">Eliminar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
