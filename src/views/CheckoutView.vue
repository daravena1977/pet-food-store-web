<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useOrdersStore } from '@/stores/ordersStore'
import { useSnackbarStore } from '@/stores/snackbarStore'
import { formatCLP } from '@/utils/currency'
import { formatRut, validateRut } from '@/utils/rut'

const router = useRouter()
const cartStore = useCartStore()
const ordersStore = useOrdersStore()
const snackbar = useSnackbarStore()

const form = ref(null)
const loading = ref(false)
const error = ref(null)

const customerName = ref('')
const customerPhone = ref('+56')
const customerRut = ref('')
const deliveryAddress = ref('')
const paymentMethod = ref('Efectivo')

// Card fields
const cardNumber = ref('')
const cardHolder = ref('')
const cardExpiry = ref('')
const cardCvv = ref('')
const showCvv = ref(false)

const paymentMethods = ['Tarjeta', 'Transferencia', 'Efectivo']

// Detectar tipo de tarjeta por prefijo
const cardType = computed(() => {
  const n = cardNumber.value.replace(/\D/g, '')
  if (/^4/.test(n)) return { name: 'Visa', icon: 'mdi-credit-card' }
  if (/^5[1-5]/.test(n)) return { name: 'Mastercard', icon: 'mdi-credit-card' }
  if (/^3[47]/.test(n)) return { name: 'Amex', icon: 'mdi-credit-card' }
  return null
})

// Formatear número de tarjeta con espacios cada 4 dígitos
function onCardNumberInput(val) {
  const clean = val.replace(/\D/g, '').slice(0, 16)
  cardNumber.value = clean.replace(/(.{4})/g, '$1 ').trim()
}

// Formatear vencimiento MM/AA
function onExpiryInput(val) {
  const clean = val.replace(/\D/g, '').slice(0, 4)
  if (clean.length > 2) {
    cardExpiry.value = clean.slice(0, 2) + '/' + clean.slice(2)
  } else {
    cardExpiry.value = clean
  }
}

// Limpiar campos de tarjeta al cambiar método
watch(paymentMethod, () => {
  cardNumber.value = ''
  cardHolder.value = ''
  cardExpiry.value = ''
  cardCvv.value = ''
})

function onRutInput(val) {
  customerRut.value = formatRut(val)
}

const rutRules = [(v) => { if (!v) return true; return validateRut(v) || 'RUT inválido' }]
const phoneRules = [
  (v) => !!v || 'Requerido',
  (v) => /^\+56[0-9]{9}$/.test(v.replace(/\s/g, '')) || 'Formato: +56XXXXXXXXX',
]
const nameRules = [(v) => !!v || 'Requerido', (v) => v.length >= 3 || 'Mínimo 3 caracteres']
const addressRules = [(v) => !!v || 'Requerido', (v) => v.length >= 5 || 'Dirección muy corta']
const cardNumberRules = [(v) => !!v || 'Requerido', (v) => v.replace(/\s/g, '').length >= 15 || 'Número inválido']
const cardHolderRules = [(v) => !!v || 'Requerido', (v) => v.length >= 3 || 'Nombre inválido']
const cardExpiryRules = [
  (v) => !!v || 'Requerido',
  (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v) || 'Formato MM/AA',
]
const cardCvvRules = [(v) => !!v || 'Requerido', (v) => /^\d{3,4}$/.test(v) || '3 o 4 dígitos']

const maskedCard = computed(() => {
  if (paymentMethod.value !== 'Tarjeta' || !cardNumber.value) return null
  const clean = cardNumber.value.replace(/\s/g, '')
  if (clean.length < 4) return null
  return `**** **** **** ${clean.slice(-4)}`
})

async function placeOrder() {
  const { valid } = await form.value.validate()
  if (!valid) return
  if (cartStore.items.length === 0) { error.value = 'Tu carrito está vacío'; return }

  loading.value = true
  error.value = null
  try {
    const orderId = await ordersStore.placeOrder({
      customerName: customerName.value,
      customerPhone: customerPhone.value,
      customerRut: customerRut.value || null,
      deliveryAddress: deliveryAddress.value,
      totalAmount: cartStore.totalAmount,
      paymentMethod: paymentMethod.value,
      maskedCardNumber: maskedCard.value,
      items: cartStore.items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        productImage: i.productImage,
        price: i.salePrice ?? i.price,
        quantity: i.quantity,
      })),
    })
    cartStore.clearCart()
    snackbar.success('¡Pedido confirmado! Te contactaremos pronto.')
    router.push(`/order-confirmation/${orderId}`)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="py-6" style="max-width:900px">
    <h1 class="text-h5 font-weight-bold mb-6">
      <v-icon icon="mdi-credit-card-outline" class="mr-2" />
      Finalizar compra
    </h1>

    <v-row>
      <!-- Form -->
      <v-col cols="12" md="7">
        <v-form ref="form" @submit.prevent="placeOrder">

          <!-- Datos del cliente -->
          <v-card class="pa-4 mb-4" rounded="lg">
            <p class="text-subtitle-1 font-weight-bold mb-4">Datos del cliente</p>
            <v-text-field v-model="customerName" label="Nombre completo" prepend-inner-icon="mdi-account" :rules="nameRules" variant="outlined" density="compact" class="mb-3" />
            <v-text-field v-model="customerPhone" label="Teléfono" prepend-inner-icon="mdi-phone" :rules="phoneRules" variant="outlined" density="compact" hint="+56XXXXXXXXX" class="mb-3" />
            <v-text-field v-model="customerRut" label="RUT (opcional)" prepend-inner-icon="mdi-card-account-details" :rules="rutRules" variant="outlined" density="compact" hint="XX.XXX.XXX-X" @update:model-value="onRutInput" class="mb-3" />
            <v-text-field v-model="deliveryAddress" label="Dirección de entrega" prepend-inner-icon="mdi-map-marker" :rules="addressRules" variant="outlined" density="compact" />
          </v-card>

          <!-- Método de pago -->
          <v-card class="pa-4 mb-4" rounded="lg">
            <p class="text-subtitle-1 font-weight-bold mb-4">Método de pago</p>

            <v-select
              v-model="paymentMethod"
              :items="paymentMethods"
              label="Método de pago"
              prepend-inner-icon="mdi-cash"
              variant="outlined"
              density="compact"
              class="mb-4"
            />

            <!-- Formulario de tarjeta -->
            <v-expand-transition>
              <div v-if="paymentMethod === 'Tarjeta'">
                <!-- Preview visual de la tarjeta -->
                <div class="card-preview mb-5">
                  <div class="card-preview-inner">
                    <div class="d-flex justify-space-between align-center mb-4">
                      <v-icon icon="mdi-contactless-payment" color="white" size="28" style="opacity:0.7" />
                      <span v-if="cardType" class="text-white font-weight-bold text-body-2">{{ cardType.name }}</span>
                      <v-icon v-else icon="mdi-credit-card-outline" color="white" size="22" style="opacity:0.5" />
                    </div>
                    <p class="card-number-display">
                      {{ cardNumber || '•••• •••• •••• ••••' }}
                    </p>
                    <div class="d-flex justify-space-between align-end mt-3">
                      <div>
                        <p class="text-caption mb-0" style="color:rgba(255,255,255,0.6)">Titular</p>
                        <p class="text-body-2 text-white font-weight-medium mb-0" style="text-transform:uppercase">
                          {{ cardHolder || 'NOMBRE APELLIDO' }}
                        </p>
                      </div>
                      <div class="text-right">
                        <p class="text-caption mb-0" style="color:rgba(255,255,255,0.6)">Vence</p>
                        <p class="text-body-2 text-white font-weight-medium mb-0">{{ cardExpiry || 'MM/AA' }}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Campos de tarjeta -->
                <v-text-field
                  :model-value="cardNumber"
                  label="Número de tarjeta"
                  prepend-inner-icon="mdi-credit-card"
                  variant="outlined"
                  density="compact"
                  placeholder="0000 0000 0000 0000"
                  maxlength="19"
                  :rules="cardNumberRules"
                  class="mb-3"
                  @update:model-value="onCardNumberInput"
                />

                <v-text-field
                  v-model="cardHolder"
                  label="Nombre del titular"
                  prepend-inner-icon="mdi-account-credit-card"
                  variant="outlined"
                  density="compact"
                  placeholder="Como aparece en la tarjeta"
                  :rules="cardHolderRules"
                  class="mb-3"
                  style="text-transform:uppercase"
                />

                <v-row>
                  <v-col cols="6">
                    <v-text-field
                      :model-value="cardExpiry"
                      label="Vencimiento"
                      prepend-inner-icon="mdi-calendar"
                      variant="outlined"
                      density="compact"
                      placeholder="MM/AA"
                      maxlength="5"
                      :rules="cardExpiryRules"
                      @update:model-value="onExpiryInput"
                    />
                  </v-col>
                  <v-col cols="6">
                    <v-text-field
                      v-model="cardCvv"
                      label="CVV"
                      prepend-inner-icon="mdi-lock"
                      variant="outlined"
                      density="compact"
                      placeholder="•••"
                      :type="showCvv ? 'text' : 'password'"
                      maxlength="4"
                      :rules="cardCvvRules"
                      :append-inner-icon="showCvv ? 'mdi-eye-off' : 'mdi-eye'"
                      @click:append-inner="showCvv = !showCvv"
                    />
                  </v-col>
                </v-row>

                <v-alert type="info" variant="tonal" density="compact" rounded="lg" class="mt-1">
                  <span class="text-caption">Solo guardaremos los últimos 4 dígitos. Tu información está protegida.</span>
                </v-alert>
              </div>
            </v-expand-transition>

            <!-- Info transferencia -->
            <v-alert
              v-if="paymentMethod === 'Transferencia'"
              type="info"
              variant="tonal"
              density="compact"
              rounded="lg"
            >
              <span class="text-caption">Te enviaremos los datos bancarios por teléfono para completar la transferencia.</span>
            </v-alert>
          </v-card>

          <v-alert v-if="error" type="error" class="mb-4" rounded="lg">{{ error }}</v-alert>

          <v-btn type="submit" color="primary" size="large" block :loading="loading" prepend-icon="mdi-check-circle" rounded="lg">
            Confirmar pedido — {{ formatCLP(cartStore.totalAmount) }}
          </v-btn>
        </v-form>
      </v-col>

      <!-- Order Summary -->
      <v-col cols="12" md="5">
        <v-card class="pa-4" elevation="2" rounded="lg">
          <p class="text-subtitle-1 font-weight-bold mb-3">Resumen del pedido</p>
          <v-list density="compact" class="pa-0">
            <v-list-item v-for="item in cartStore.items" :key="item.productId" class="px-0">
              <template #prepend>
                <v-avatar size="40" rounded class="mr-2">
                  <v-img :src="item.productImage" cover />
                </v-avatar>
              </template>
              <v-list-item-title class="text-body-2 text-wrap">{{ item.productName }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">x{{ item.quantity }}</v-list-item-subtitle>
              <template #append>
                <span class="text-body-2 font-weight-bold">{{ formatCLP((item.salePrice ?? item.price) * item.quantity) }}</span>
              </template>
            </v-list-item>
          </v-list>
          <v-divider class="my-3" />
          <div class="d-flex justify-space-between">
            <span class="font-weight-bold text-h6">Total</span>
            <span class="font-weight-bold text-h6 text-primary">{{ formatCLP(cartStore.totalAmount) }}</span>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.card-preview {
  border-radius: 16px;
  background: linear-gradient(135deg, #4527A0 0%, #7B1FA2 60%, #AD1457 100%);
  padding: 20px;
  box-shadow: 0 8px 24px rgba(103, 58, 183, 0.35);
}

.card-preview-inner {
  color: white;
}

.card-number-display {
  font-size: 1.15rem;
  font-family: 'Courier New', monospace;
  letter-spacing: 0.2em;
  color: white;
  margin: 0;
}
</style>
