import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSnackbarStore = defineStore('snackbar', () => {
  const visible = ref(false)
  const message = ref('')
  const color = ref('success')
  const icon = ref('mdi-check-circle')

  let timer = null

  function show({ text, color: c = 'success', icon: i = 'mdi-check-circle', timeout = 2500 }) {
    if (timer) clearTimeout(timer)
    message.value = text
    color.value = c
    icon.value = i
    visible.value = true
    timer = setTimeout(() => { visible.value = false }, timeout)
  }

  function success(text) {
    show({ text, color: 'success', icon: 'mdi-check-circle' })
  }

  function error(text) {
    show({ text, color: 'error', icon: 'mdi-alert-circle', timeout: 4000 })
  }

  function info(text) {
    show({ text, color: 'info', icon: 'mdi-information' })
  }

  return { visible, message, color, icon, show, success, error, info }
})
