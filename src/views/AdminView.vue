<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/adminStore'

const router = useRouter()
const adminStore = useAdminStore()

const password = ref('')
const showPassword = ref(false)
const form = ref(null)

const passwordRules = [(v) => !!v || 'Ingresa la contraseña']

async function login() {
  const { valid } = await form.value.validate()
  if (!valid) return
  const ok = await adminStore.login(password.value)
  if (ok) {
    router.push('/admin/dashboard')
  }
}
</script>

<template>
  <v-container class="d-flex align-center justify-center" style="min-height:100vh">
    <v-card width="400" elevation="6" class="pa-6">
      <div class="text-center mb-6">
        <v-icon icon="mdi-shield-lock" size="64" color="primary" />
        <h1 class="text-h5 font-weight-bold mt-3">Panel de Administración</h1>
        <p class="text-body-2 text-grey">Pet Food Store</p>
      </div>

      <v-form ref="form" @submit.prevent="login">
        <v-text-field
          v-model="password"
          label="Contraseña"
          prepend-inner-icon="mdi-lock"
          :type="showPassword ? 'text' : 'password'"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="showPassword = !showPassword"
          variant="outlined"
          :rules="passwordRules"
          class="mb-3"
          @keyup.enter="login"
        />

        <v-alert v-if="adminStore.error" type="error" variant="tonal" density="compact" class="mb-3">
          {{ adminStore.error }}
        </v-alert>

        <v-btn
          type="submit"
          color="primary"
          block
          size="large"
          :loading="adminStore.loading"
          prepend-icon="mdi-login"
        >
          Ingresar
        </v-btn>
      </v-form>

      <div class="text-center mt-4">
        <v-btn variant="text" size="small" @click="$router.push('/')">
          <v-icon start>mdi-arrow-left</v-icon>
          Volver a la tienda
        </v-btn>
      </div>
    </v-card>
  </v-container>
</template>
