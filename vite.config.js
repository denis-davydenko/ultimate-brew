import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  build: {
    assetsDir: 'immutable',
  },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      includeManifestIcons: false,
      devOptions: {
        enabled: true,
        type: 'module',
      },
      injectManifest: {
        globPatterns: [
          'index.html',
          'immutable/*.{js,css,woff2}',
          'assets/icons/*.png',
          'bing.{mp3,webm}',
        ],
      },
      manifest: {
        name: 'Ultimate Brew',
        short_name: 'Ultimate Brew',
        start_url: '/',
        scope: '/',
        description: 'App for brewing V60 coffee',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#7f7571',
        background_color: '#7f7571',
        icons: [
          {
            src: '/assets/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/assets/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/assets/icons/icon-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
