import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
  },
  theme: {
    defaultTheme: localStorage.getItem('theme') ?? 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#673AB7',
          'primary-darken-1': '#4527A0',
          secondary: '#9C27B0',
          accent: '#FF9800',
          background: '#FAFAFA',
          surface: '#FFFFFF',
        },
      },
      dark: {
        dark: true,
        colors: {
          primary: '#CE93D8',
          'primary-darken-1': '#BA68C8',
          secondary: '#CE93D8',
          accent: '#FFB74D',
          background: '#121212',
          surface: '#1E1E1E',
          'surface-variant': '#2C2C2C',
        },
      },
    },
  },
})
