import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

import { downloadVideo } from './server/video.js'

function attachVideoApi(server) {
  server.middlewares.use((req, res, next) => downloadVideo(req, res, next).catch(next))
}
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    { name: 'video-api', configureServer: attachVideoApi, configurePreviewServer: attachVideoApi },
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Toolbox — Alat Pribadi',
        short_name: 'Toolbox',
        description: 'To-do, konverter video ke audio, utilitas teks, dan QR. Unduh video TikTok atau YouTube.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F7F5EC',
        theme_color: '#F7F5EC',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'To-do',
            url: '/#/todo',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }],
          },
          {
            name: 'Video ke Audio',
            url: '/#/video',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }],
          },
          {
            name: 'QR',
            url: '/#/qr',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }],
          },
        ],
        categories: ['productivity', 'utilities'],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // wasm 32 MB sengaja tidak di-precache; baru di-cache setelah konversi pertama.
            urlPattern: /\/assets\/ffmpeg-core-.*\.wasm$/,
            handler: 'CacheFirst',
            options: { cacheName: 'ffmpeg-wasm', expiration: { maxEntries: 1 } },
          },
        ],
      },
    }),
  ],
})
