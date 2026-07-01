import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// LUME frontend build config.
// Output is emitted to ../backend/web/dist so the Go server can embed and serve it.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../backend/web/dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
  },
  server: {
    port: 5173,
    // Proxy API + uploaded media to the Go backend during local development.
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
})
