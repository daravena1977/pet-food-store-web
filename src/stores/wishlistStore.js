import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const KEY = 'pet_food_wishlist'

export const useWishlistStore = defineStore('wishlist', () => {
  const ids = ref(new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')))

  const count = computed(() => ids.value.size)

  function toggle(productId) {
    if (ids.value.has(productId)) {
      ids.value.delete(productId)
    } else {
      ids.value.add(productId)
    }
    // Trigger reactivity
    ids.value = new Set(ids.value)
    localStorage.setItem(KEY, JSON.stringify([...ids.value]))
  }

  function isFavorite(productId) {
    return ids.value.has(productId)
  }

  return { ids, count, toggle, isFavorite }
})
