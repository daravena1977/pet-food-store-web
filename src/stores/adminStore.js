import { defineStore } from 'pinia'
import { ref } from 'vue'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/firebase'
import { sha256 } from '@/utils/crypto'

const ADMIN_KEY = 'pet_food_admin_auth'

export const useAdminStore = defineStore('admin', () => {
  const isAuthenticated = ref(sessionStorage.getItem(ADMIN_KEY) === 'true')
  const loading = ref(false)
  const error = ref(null)

  async function login(password) {
    loading.value = true
    error.value = null
    try {
      const snap = await getDoc(doc(db, 'settings', 'admin'))
      if (!snap.exists()) {
        error.value = 'Configuración de admin no encontrada'
        return false
      }
      const { passwordHash } = snap.data()
      const hash = await sha256(password)
      if (hash === passwordHash) {
        isAuthenticated.value = true
        sessionStorage.setItem(ADMIN_KEY, 'true')
        return true
      } else {
        error.value = 'Contraseña incorrecta'
        return false
      }
    } catch (e) {
      error.value = e.message
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    isAuthenticated.value = false
    sessionStorage.removeItem(ADMIN_KEY)
  }

  return { isAuthenticated, loading, error, login, logout }
})
