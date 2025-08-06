import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Speed Card Game',
        short_name: 'SpeedGame',
        description: 'A simple card game of Speed.',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'icons/SpeedGame_Logo_192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/SpeedGame_Logo_512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
