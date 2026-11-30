/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Mở được từ máy khác trong cùng mạng (điện thoại, máy của artist): http://<IP máy>:5173
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Tách three.js và thư viện 3D ra file riêng để trình duyệt cache lâu dài.
        manualChunks(id: string) {
          if (id.includes('node_modules/three/')) return 'three'
          if (/node_modules\/(@react-three|postprocessing)\//.test(id)) return 'r3f'
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
})
