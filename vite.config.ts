import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        skipWaiting: true,
        clientsClaim: true
      },
      manifest: {
        name: 'MacroTrack',
        short_name: 'MacroTrack',
        description: 'Track your macros and physique progress',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: '/icon-192.png?v=3.0.0',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icon-512.png?v=3.0.0',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/apple-touch-icon.png?v=3.0.0',
            sizes: '180x180',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  base: './'
})
