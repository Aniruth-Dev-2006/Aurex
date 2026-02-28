import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/comfy': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comfy/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // ComfyUI's origin_only_middleware rejects non-local Origin headers
            proxyReq.removeHeader('origin');
          });
        },
      },
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  },
})
