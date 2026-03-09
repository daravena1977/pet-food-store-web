import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useSnackbarStore } from '@/stores/snackbarStore'

const CART_KEY = 'pet_food_cart'

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}

export const useCartStore = defineStore('cart', () => {
  const items = ref(loadCart())
  const snackbar = useSnackbarStore()

  const totalItems = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))

  const totalAmount = computed(() =>
    items.value.reduce((sum, i) => {
      const price = i.salePrice != null ? i.salePrice : i.price
      return sum + price * i.quantity
    }, 0),
  )

  function addToCart(product, quantity = 1) {
    const existing = items.value.find((i) => i.productId === product.id)
    if (existing) {
      existing.quantity += quantity
      snackbar.success(`"${product.name}" actualizado (x${existing.quantity})`)
    } else {
      items.value.push({
        productId: product.id,
        productName: product.name,
        productImage: product.imageUrl,
        price: product.price,
        salePrice: product.salePrice ?? null,
        quantity,
      })
      snackbar.success(`"${product.name}" agregado al carrito`)
    }
    saveCart(items.value)
  }

  function removeFromCart(productId) {
    const item = items.value.find((i) => i.productId === productId)
    if (item) snackbar.info(`"${item.productName}" eliminado del carrito`)
    items.value = items.value.filter((i) => i.productId !== productId)
    saveCart(items.value)
  }

  function updateQuantity(productId, quantity) {
    const item = items.value.find((i) => i.productId === productId)
    if (item) {
      if (quantity <= 0) {
        removeFromCart(productId)
      } else {
        item.quantity = quantity
        saveCart(items.value)
      }
    }
  }

  function clearCart() {
    items.value = []
    saveCart(items.value)
    snackbar.info('Carrito vaciado')
  }

  return {
    items,
    totalItems,
    totalAmount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }
})
