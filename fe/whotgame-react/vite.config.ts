import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'https://localhost:7219',
      '/connect': 'https://localhost:7219',
      '/gameHub': {
        target: 'https://localhost:7219',
        ws: true,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
