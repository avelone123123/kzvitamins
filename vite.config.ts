import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg', 'logo.png', 'robots.txt', 'sitemap.xml'],
      manifest: {
        name: 'KZVitamins',
        short_name: 'KZVitamins',
        description: 'Магазин спортивного питания и витаминов в Казахстане',
        theme_color: '#0f766e',
        background_color: '#f7f8f6',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/products\//, /^\/robots\.txt$/, /^\/sitemap\.xml$/],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,ico,woff2}'],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
});
