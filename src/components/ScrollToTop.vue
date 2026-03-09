<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const visible = ref(false)

function onScroll() {
  visible.value = window.scrollY > 300
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition name="fab">
    <v-btn
      v-if="visible"
      icon="mdi-chevron-up"
      color="primary"
      size="large"
      elevation="4"
      style="position:fixed; bottom:24px; right:24px; z-index:999"
      @click="scrollTop"
    />
  </Transition>
</template>

<style scoped>
.fab-enter-active,
.fab-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fab-enter-from,
.fab-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
