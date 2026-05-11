import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        tarjetas: resolve(__dirname, 'tarjetas.html'),
        pagosInternacionales: resolve(__dirname, 'pagos-internacionales.html'),
        antifraude: resolve(__dirname, 'antifraude.html'),
        privacidad: resolve(__dirname, 'privacidad.html'),
        terminos: resolve(__dirname, 'terminos.html'),
        cookies: resolve(__dirname, 'cookies.html'),
        licencias: resolve(__dirname, 'licencias.html'),
      },
    },
  },
})
