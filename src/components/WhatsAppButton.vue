<script setup>
const WHATSAPP_NUMBER = '56912345678' // Cambia por tu número real
const MESSAGE = encodeURIComponent('Hola! Me interesa saber más sobre sus productos 🐾')

function openWhatsApp() {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${MESSAGE}`, '_blank')
}
</script>

<template>
  <div class="wa-wrapper" @click="openWhatsApp" title="Chatear por WhatsApp">
    <!-- Pulse rings -->
    <span class="wa-pulse wa-pulse-1" />
    <span class="wa-pulse wa-pulse-2" />

    <!-- Button -->
    <button class="wa-btn" aria-label="WhatsApp">
      <v-icon icon="mdi-whatsapp" size="28" color="white" />
    </button>

    <!-- Tooltip -->
    <div class="wa-tooltip">¿Necesitas ayuda?</div>
  </div>
</template>

<style scoped>
.wa-wrapper {
  position: fixed;
  bottom: 88px; /* above scroll-to-top */
  right: 24px;
  z-index: 998;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Main button */
.wa-btn {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #25D366;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 2;
  box-shadow: 0 4px 16px rgba(37, 211, 102, 0.45);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.wa-wrapper:hover .wa-btn {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(37, 211, 102, 0.6);
}

/* Pulse rings */
.wa-pulse {
  position: absolute;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(37, 211, 102, 0.4);
  z-index: 1;
}

.wa-pulse-1 {
  animation: pulse 2.2s ease-out infinite;
}

.wa-pulse-2 {
  animation: pulse 2.2s ease-out infinite 1.1s;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  100% {
    transform: scale(2.2);
    opacity: 0;
  }
}

/* Tooltip */
.wa-tooltip {
  position: absolute;
  right: 62px;
  background: #111;
  color: white;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  padding: 5px 10px;
  border-radius: 6px;
  opacity: 0;
  pointer-events: none;
  transform: translateX(6px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.wa-tooltip::after {
  content: '';
  position: absolute;
  left: 100%;
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-left-color: #111;
}

.wa-wrapper:hover .wa-tooltip {
  opacity: 1;
  transform: translateX(0);
}
</style>
