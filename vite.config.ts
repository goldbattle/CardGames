import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // works from any folder on any static host
  define: { __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16) + 'Z') }, // shown in the test log
  build: { chunkSizeWarningLimit: 600 }, // the bridge solver (robot.ts) is half a megabyte, loaded only when a hand is played out
  preview: { allowedHosts: true }, // `npm run share` is reached by machine name (Tailscale, .local); only the public build is served
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'] },
      manifest: {
        name: 'Daily Deal — Bridge, Spider & Pyramid',
        short_name: 'Daily Deal',
        description: 'A daily bridge lesson and two daily solitaire deals. Works offline.',
        theme_color: '#14532d',
        background_color: '#14532d',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});
