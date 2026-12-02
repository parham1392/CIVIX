import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'CIVIX',
        short_name: 'CIVIX',
        description: 'شبکه هوشمند گزارش و پیگیری مشکلات شهری',
        theme_color: '#101b2b',
        background_color: '#f4f7fb',
        display: 'standalone',
        lang: 'fa',
        dir: 'rtl',
        icons: [
          { src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' }
        ]
      }
    })
  ]
})