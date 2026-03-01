import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { config } from 'dotenv'
import { resolve } from 'path'
import { fileURLToPath } from 'url'

// ESM-safe __dirname
const __dirname = fileURLToPath(new URL('.', import.meta.url))

// Load ComfyUI URL from shared server/.env
config({ path: resolve(__dirname, '../server/.env') })

const COMFYUI_URL = process.env.COMFYUI_URL || 'http://127.0.0.1:8188'
console.log('[vite] ComfyUI proxy target:', COMFYUI_URL)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/comfy': {
        target: COMFYUI_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comfy/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // ComfyUI's origin_only_middleware rejects non-local Origin headers
            proxyReq.removeHeader('origin')
            // Required to bypass ngrok's browser warning page
            proxyReq.setHeader('ngrok-skip-browser-warning', 'true')
          })
        },
      },
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  },
})
