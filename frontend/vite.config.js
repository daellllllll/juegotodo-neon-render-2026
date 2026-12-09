import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://juegotodo-spring.onrender.com',
        changeOrigin: true,
        secure: true,
        headers: {
          Origin: 'https://juegotodo-frontend-2026.onrender.com',
        },
      },
    },
  },
})