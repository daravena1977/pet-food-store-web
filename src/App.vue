<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import AppNavbar from '@/components/AppNavbar.vue'
import ScrollToTop from '@/components/ScrollToTop.vue'
import WhatsAppButton from '@/components/WhatsAppButton.vue'
import { useSnackbarStore } from '@/stores/snackbarStore'

const route = useRoute()
const snackbar = useSnackbarStore()
const isAdminPage = computed(() => route.path.startsWith('/admin'))
</script>

<template>
  <v-app>
    <AppNavbar v-if="!isAdminPage" />
    <v-main>
      <router-view />
    </v-main>
    <!-- Footer -->
    <v-footer v-if="!isAdminPage" color="grey-darken-4" class="pt-10 pb-4">
      <v-container>
        <v-row>
          <!-- Brand -->
          <v-col cols="12" sm="4" class="mb-4">
            <div class="d-flex align-center mb-3">
              <v-icon icon="mdi-paw" color="primary" size="28" class="mr-2" />
              <span class="text-h6 font-weight-black text-white">Pet Food Store</span>
            </div>
            <p class="text-body-2 text-grey mb-4" style="max-width:260px">
              Alimentos premium para tus mascotas. Calidad y nutrición que se nota.
            </p>
            <!-- Social -->
            <div class="d-flex ga-2">
              <v-btn icon size="small" variant="tonal" color="white" href="#" aria-label="Instagram">
                <v-icon icon="mdi-instagram" size="18" />
              </v-btn>
              <v-btn icon size="small" variant="tonal" color="white" href="#" aria-label="Facebook">
                <v-icon icon="mdi-facebook" size="18" />
              </v-btn>
              <v-btn icon size="small" variant="tonal" color="white" href="#" aria-label="WhatsApp">
                <v-icon icon="mdi-whatsapp" size="18" />
              </v-btn>
            </div>
          </v-col>

          <!-- Links -->
          <v-col cols="6" sm="2" class="mb-4">
            <p class="text-caption font-weight-bold text-grey-lighten-1 mb-3 text-uppercase">Tienda</p>
            <div class="d-flex flex-column ga-2">
              <router-link to="/" class="footer-link">Todos los productos</router-link>
              <a @click.prevent="() => { $router.push('/'); }" href="#" class="footer-link">Perros</a>
              <a @click.prevent="() => { $router.push('/'); }" href="#" class="footer-link">Gatos</a>
              <a @click.prevent="() => { $router.push('/'); }" href="#" class="footer-link">Aves</a>
            </div>
          </v-col>

          <!-- Info -->
          <v-col cols="6" sm="2" class="mb-4">
            <p class="text-caption font-weight-bold text-grey-lighten-1 mb-3 text-uppercase">Ayuda</p>
            <div class="d-flex flex-column ga-2">
              <router-link to="/tracking" class="footer-link">Seguir mi pedido</router-link>
              <router-link to="/cart" class="footer-link">Mi carrito</router-link>
              <router-link to="/wishlist" class="footer-link">Mis favoritos</router-link>
              <router-link to="/checkout" class="footer-link">Checkout</router-link>
            </div>
          </v-col>

          <!-- Contact -->
          <v-col cols="12" sm="4" class="mb-4">
            <p class="text-caption font-weight-bold text-grey-lighten-1 mb-3 text-uppercase">Contacto</p>
            <div class="d-flex flex-column ga-3">
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-map-marker" color="primary" size="18" />
                <span class="text-body-2 text-grey">Santiago, Chile</span>
              </div>
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-phone" color="primary" size="18" />
                <span class="text-body-2 text-grey">+56 9 1234 5678</span>
              </div>
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-email" color="primary" size="18" />
                <span class="text-body-2 text-grey">contacto@petfoodstore.cl</span>
              </div>
              <div class="d-flex align-center ga-2">
                <v-icon icon="mdi-clock-outline" color="primary" size="18" />
                <span class="text-body-2 text-grey">Lun–Vie 9:00–18:00</span>
              </div>
            </div>
          </v-col>
        </v-row>

        <v-divider color="grey-darken-2" class="my-4" />

        <div class="d-flex flex-wrap justify-space-between align-center ga-2">
          <span class="text-caption text-grey">
            © {{ new Date().getFullYear() }} Pet Food Store — Todos los derechos reservados
          </span>
          <div class="d-flex align-center ga-3">
            <v-icon icon="mdi-lock" size="14" color="grey" />
            <span class="text-caption text-grey">Sitio seguro</span>
            <v-icon icon="mdi-shield-check" size="14" color="grey" />
            <span class="text-caption text-grey">Datos protegidos</span>
          </div>
        </div>
      </v-container>
    </v-footer>

    <!-- Global Snackbar -->
    <v-snackbar
      v-model="snackbar.visible"
      :color="snackbar.color"
      :timeout="-1"
      location="bottom right"
      rounded="lg"
      elevation="4"
      min-width="260"
    >
      <div class="d-flex align-center ga-2">
        <v-icon :icon="snackbar.icon" size="20" />
        <span class="text-body-2 font-weight-medium">{{ snackbar.message }}</span>
      </div>
    </v-snackbar>

    <!-- WhatsApp flotante -->
    <WhatsAppButton v-if="!isAdminPage" />

    <!-- Scroll to top -->
    <ScrollToTop />
  </v-app>
</template>

<style>
.footer-link {
  color: #9e9e9e;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}
.footer-link:hover {
  color: #ce93d8;
}
</style>
