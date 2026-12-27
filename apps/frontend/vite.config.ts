import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A API (apps/api) aceita pedidos CORS de http://localhost:3000.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
})
