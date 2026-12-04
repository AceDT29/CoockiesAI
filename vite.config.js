import os from 'node:os'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

function getLanHost() {
  const interfaces = os.networkInterfaces()

  for (const addresses of Object.values(interfaces)) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal) {
        return address.address
      }
    }
  }

  return ''
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react(), tailwindcss()],
    define: {
      // Permite que los enlaces compartidos desde `localhost` usen la IP de
      // la red local y funcionen en el móvil durante el desarrollo.
      __DEV_LAN_HOST__: JSON.stringify(
        command === 'serve' ? getLanHost() : ''
      ),
    },
    server: {
      // Expone el dev server en la red local para probar los enlaces desde
      // otro dispositivo (por ejemplo, el móvil que recibe el WhatsApp).
      host: true,
      proxy: {
        // Evita CORS en desarrollo: el frontend llama a /api y Vite lo
        // reenvía al backend. En producción usa VITE_API_URL.
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  }
})
