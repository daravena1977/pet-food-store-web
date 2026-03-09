<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/productsStore'
import { FEATURES } from '@/constants/features'
import { storage } from '@/firebase'
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()

const isEdit = computed(() => !!route.params.id)
const form = ref(null)
const loading = ref(false)
const saving = ref(false)
const error = ref(null)

const name = ref('')
const description = ref('')
const category = ref('')        // mascota (campo principal para compatibilidad)
const productType = ref('')     // tipo de producto
const price = ref(0)
const weight = ref(1)
const stock = ref(0)
const imageUrl = ref('')
const isFeatured = ref(false)
const isOnSale = ref(false)
const salePrice = ref(null)
const selectedFeatures = ref([])
const uploadProgress = ref(0)
const uploading = ref(false)
const uploadError = ref(null)
const fileInput = ref(null)

async function uploadImage(file) {
  if (!file) return
  uploading.value = true
  uploadError.value = null
  uploadProgress.value = 0
  try {
    const ext = file.name.split('.').pop()
    const path = `products/${Date.now()}.${ext}`
    const sRef = storageRef(storage, path)
    const task = uploadBytesResumable(sRef, file)
    await new Promise((resolve, reject) => {
      task.on('state_changed',
        snap => { uploadProgress.value = Math.round((snap.bytesTransferred / snap.totalBytes) * 100) },
        reject,
        resolve
      )
    })
    imageUrl.value = await getDownloadURL(task.snapshot.ref)
  } catch (e) {
    uploadError.value = 'Error al subir la imagen: ' + e.message
  } finally {
    uploading.value = false
  }
}

function onFileChange(e) {
  const file = e.target.files?.[0]
  if (file) uploadImage(file)
}

const animalCategories = [
  { value: 'perro', title: 'Perros', icon: 'mdi-dog' },
  { value: 'gato', title: 'Gatos', icon: 'mdi-cat' },
  { value: 'aves', title: 'Aves', icon: 'mdi-bird' },
  { value: 'peces', title: 'Peces', icon: 'mdi-fish' },
  { value: 'pequeños', title: 'Pequeños animales', icon: 'mdi-rabbit' },
]

const typeCategories = [
  { value: 'alimentos', title: 'Alimentos', icon: 'mdi-food-drumstick' },
  { value: 'accesorios', title: 'Accesorios', icon: 'mdi-collar' },
  { value: 'higiene', title: 'Higiene y cuidado', icon: 'mdi-shower-head' },
  { value: 'salud', title: 'Salud', icon: 'mdi-medical-bag' },
  { value: 'juguetes', title: 'Juguetes', icon: 'mdi-emoticon-happy' },
]

const selectionSummary = computed(() => {
  const animal = animalCategories.find(c => c.value === category.value)?.title
  const type = typeCategories.find(c => c.value === productType.value)?.title
  if (animal && type) return `${animal} · ${type}`
  if (animal) return animal
  if (type) return type
  return null
})

const featureKeys = Object.keys(FEATURES)

const requiredRule = [(v) => !!v || 'Requerido']
const priceRule = [(v) => v > 0 || 'El precio debe ser mayor a 0']
const weightRule = [(v) => v > 0 || 'El peso debe ser mayor a 0']
const stockRule = [(v) => v >= 0 || 'El stock no puede ser negativo']
const salePriceRule = computed(() => [
  (v) => !isOnSale.value || (v != null && v > 0) || 'Ingresa el precio de oferta',
  (v) => !isOnSale.value || v < price.value || 'El precio de oferta debe ser menor al precio normal',
])

onMounted(async () => {
  if (isEdit.value) {
    loading.value = true
    const product = await productsStore.fetchProduct(route.params.id)
    if (product) {
      name.value = product.name
      description.value = product.description
      category.value = product.category ?? ''
      productType.value = product.productType ?? ''
      price.value = product.price
      weight.value = product.weight
      stock.value = product.stock ?? 0
      imageUrl.value = product.imageUrl
      isFeatured.value = product.isFeatured
      isOnSale.value = product.isOnSale
      salePrice.value = product.salePrice ?? null
      selectedFeatures.value = product.features ?? []
    }
    loading.value = false
  }
})

function toggleFeature(key) {
  const idx = selectedFeatures.value.indexOf(key)
  if (idx >= 0) {
    selectedFeatures.value.splice(idx, 1)
  } else {
    selectedFeatures.value.push(key)
  }
}

async function save() {
  const { valid } = await form.value.validate()
  if (!valid) return

  saving.value = true
  error.value = null
  try {
    const cats = [category.value, productType.value].filter(Boolean)
    const data = {
      name: name.value,
      description: description.value,
      category: category.value,           // mascota (campo principal)
      productType: productType.value,     // tipo de producto
      categories: cats,                   // array con ambos para filtrado cruzado
      price: Number(price.value),
      weight: Number(weight.value),
      stock: Number(stock.value),
      inStock: Number(stock.value) > 0,
      imageUrl: imageUrl.value,
      isFeatured: isFeatured.value,
      isOnSale: isOnSale.value,
      salePrice: isOnSale.value ? Number(salePrice.value) : null,
      features: selectedFeatures.value,
    }

    if (isEdit.value) {
      await productsStore.updateProduct(route.params.id, data)
    } else {
      await productsStore.addProduct(data)
    }
    router.push('/admin/dashboard')
  } catch (e) {
    error.value = e.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <v-container class="py-6" style="max-width:800px">
    <div class="d-flex align-center mb-6 ga-3">
      <v-btn icon="mdi-arrow-left" variant="text" @click="router.push('/admin/dashboard')" />
      <h1 class="text-h5 font-weight-bold">
        {{ isEdit ? 'Editar producto' : 'Nuevo producto' }}
      </h1>
    </div>

    <div v-if="loading" class="d-flex justify-center py-12">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-form v-else ref="form" @submit.prevent="save">
      <!-- Basic info -->
      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-4">Información básica</p>

        <v-text-field
          v-model="name"
          label="Nombre del producto"
          :rules="requiredRule"
          variant="outlined"
          class="mb-3"
        />

        <v-textarea
          v-model="description"
          label="Descripción"
          :rules="requiredRule"
          variant="outlined"
          rows="3"
          class="mb-3"
        />

        <!-- Selector de categorías: mascota + tipo -->
        <v-sheet border rounded="lg" class="pa-4 mb-4">
          <!-- Resumen selección -->
          <div class="d-flex align-center mb-4">
            <v-icon icon="mdi-tag-multiple" color="primary" class="mr-2" size="18" />
            <span class="text-body-2 font-weight-medium">Categorías del producto</span>
            <v-spacer />
            <v-chip v-if="selectionSummary" size="small" color="primary" variant="tonal">
              {{ selectionSummary }}
            </v-chip>
            <v-chip v-else size="small" color="warning" variant="tonal">Sin categoría</v-chip>
          </div>

          <!-- Mascota -->
          <p class="text-caption text-uppercase text-grey font-weight-bold mb-2">
            <v-icon size="14" class="mr-1">mdi-paw</v-icon>Mascota
          </p>
          <div class="d-flex flex-wrap ga-2 mb-4">
            <v-chip
              v-for="cat in animalCategories"
              :key="cat.value"
              :color="category === cat.value ? 'primary' : 'default'"
              :variant="category === cat.value ? 'elevated' : 'tonal'"
              :prepend-icon="cat.icon"
              class="cursor-pointer"
              @click="category = category === cat.value ? '' : cat.value"
            >
              {{ cat.title }}
              <v-icon v-if="category === cat.value" end size="14">mdi-check</v-icon>
            </v-chip>
          </div>

          <!-- Tipo -->
          <p class="text-caption text-uppercase text-grey font-weight-bold mb-2">
            <v-icon size="14" class="mr-1">mdi-tag</v-icon>Tipo de producto
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip
              v-for="cat in typeCategories"
              :key="cat.value"
              :color="productType === cat.value ? 'secondary' : 'default'"
              :variant="productType === cat.value ? 'elevated' : 'tonal'"
              :prepend-icon="cat.icon"
              class="cursor-pointer"
              @click="productType = productType === cat.value ? '' : cat.value"
            >
              {{ cat.title }}
              <v-icon v-if="productType === cat.value" end size="14">mdi-check</v-icon>
            </v-chip>
          </div>
        </v-sheet>

        <v-row>
          <v-col cols="6">
            <v-text-field
              v-model.number="price"
              label="Precio (CLP)"
              type="number"
              prefix="$"
              :rules="priceRule"
              variant="outlined"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model.number="weight"
              label="Peso (kg)"
              type="number"
              step="0.1"
              :rules="weightRule"
              variant="outlined"
            />
          </v-col>
        </v-row>

        <!-- Stock control -->
        <p class="text-body-2 font-weight-medium mb-2">Stock</p>
        <div class="d-flex align-center ga-3 mb-2">
          <v-btn icon="mdi-minus" variant="outlined" size="small" :disabled="stock <= 0" @click="stock--" />
          <v-text-field
            v-model.number="stock"
            type="number"
            :rules="stockRule"
            variant="outlined"
            density="compact"
            hide-details
            style="max-width:100px"
          />
          <v-btn icon="mdi-plus" variant="outlined" size="small" @click="stock++" />
        </div>
      </v-card>

      <!-- Image -->
      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-4">Imagen del producto</p>

        <!-- Preview -->
        <div class="image-preview-wrap mb-4" @click="fileInput.click()">
          <v-img
            v-if="imageUrl"
            :src="imageUrl"
            height="200"
            cover
            class="rounded-lg"
          >
            <template #error>
              <div class="d-flex flex-column align-center justify-center fill-height text-grey">
                <v-icon icon="mdi-image-broken" size="40" />
                <span class="text-caption mt-2">URL inválida</span>
              </div>
            </template>
            <!-- Overlay al hover -->
            <div class="image-overlay rounded-lg">
              <v-icon icon="mdi-camera" color="white" size="32" />
              <span class="text-white text-caption mt-1">Cambiar imagen</span>
            </div>
          </v-img>

          <!-- Placeholder cuando no hay imagen -->
          <div v-else class="image-placeholder rounded-lg d-flex flex-column align-center justify-center">
            <v-icon icon="mdi-image-plus" size="48" color="grey" />
            <span class="text-body-2 text-grey mt-2">Haz clic para subir una imagen</span>
            <span class="text-caption text-grey">JPG, PNG, WEBP — máx. 5MB</span>
          </div>
        </div>

        <!-- Input file oculto -->
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="d-none"
          @change="onFileChange"
        />

        <!-- Progress bar durante la subida -->
        <v-progress-linear
          v-if="uploading"
          :model-value="uploadProgress"
          color="primary"
          rounded
          height="6"
          class="mb-3"
        >
          <template #default>
            <span class="text-caption">{{ uploadProgress }}%</span>
          </template>
        </v-progress-linear>

        <v-alert v-if="uploadError" type="error" density="compact" class="mb-3">{{ uploadError }}</v-alert>

        <!-- Botones -->
        <div class="d-flex ga-2 flex-wrap">
          <v-btn
            color="primary"
            variant="tonal"
            prepend-icon="mdi-upload"
            :loading="uploading"
            @click="fileInput.click()"
          >
            Subir imagen
          </v-btn>
          <v-btn
            v-if="imageUrl"
            color="error"
            variant="text"
            prepend-icon="mdi-delete"
            @click="imageUrl = ''"
          >
            Quitar
          </v-btn>
        </div>

        <!-- O ingresar URL manual -->
        <v-expansion-panels variant="accordion" class="mt-3">
          <v-expansion-panel>
            <v-expansion-panel-title class="text-caption text-grey">
              O ingresar URL externa
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-text-field
                v-model="imageUrl"
                label="URL de la imagen"
                prepend-inner-icon="mdi-link"
                variant="outlined"
                density="compact"
                hide-details
                placeholder="https://..."
              />
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-card>

      <!-- Sale + Featured -->
      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-4">Opciones</p>

        <v-switch v-model="isFeatured" label="Producto destacado" color="amber" inset class="mb-2" />

        <v-switch v-model="isOnSale" label="En oferta" color="red" inset class="mb-2" />

        <v-text-field
          v-if="isOnSale"
          v-model.number="salePrice"
          label="Precio de oferta (CLP)"
          type="number"
          prefix="$"
          :rules="salePriceRule"
          variant="outlined"
          class="mt-2"
        />
      </v-card>

      <!-- Features -->
      <v-card class="pa-4 mb-4">
        <p class="text-subtitle-1 font-weight-bold mb-2">Características</p>
        <p class="text-caption text-grey mb-4">Selecciona las características del producto</p>

        <div class="d-flex flex-wrap ga-2">
          <v-chip
            v-for="key in featureKeys"
            :key="key"
            :color="selectedFeatures.includes(key) ? 'primary' : 'default'"
            :variant="selectedFeatures.includes(key) ? 'elevated' : 'tonal'"
            class="cursor-pointer"
            :prepend-icon="FEATURES[key].icon"
            @click="toggleFeature(key)"
          >
            {{ FEATURES[key].label }}
          </v-chip>
        </div>
      </v-card>

      <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>

      <div class="d-flex ga-3">
        <v-btn
          variant="outlined"
          class="flex-grow-1"
          @click="router.push('/admin/dashboard')"
        >
          Cancelar
        </v-btn>
        <v-btn
          type="submit"
          color="primary"
          :loading="saving"
          class="flex-grow-1"
          prepend-icon="mdi-content-save"
        >
          {{ isEdit ? 'Guardar cambios' : 'Crear producto' }}
        </v-btn>
      </div>
    </v-form>
  </v-container>
</template>

<style scoped>
.image-preview-wrap {
  cursor: pointer;
  position: relative;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.image-preview-wrap:hover .image-overlay {
  opacity: 1;
}

.image-placeholder {
  height: 200px;
  border: 2px dashed rgba(var(--v-border-color), 0.4);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.image-placeholder:hover {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.04);
}
</style>
