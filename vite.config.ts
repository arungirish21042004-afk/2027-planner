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
      includeAssets: ['icons/komorebi-logo.svg'],
      manifest: {
        name: 'Komorebi — Quiet Personal Planner',
        short_name: 'Komorebi',
        description: 'Calm paper-and-nature personal planner & 2027 Java Full Stack study studio.',
        theme_color: '#FAF6EF',
        background_color: '#FAF6EF',
        display: 'standalone',
        icons: [
          {
            src: 'icons/komorebi-logo.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
});
