// @ts-check
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, sessionDrivers } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import sitemap from '@astrojs/sitemap';

import partytown from '@astrojs/partytown';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare({
    prerenderEnvironment: 'node',
    // Build-time images (no Cloudflare Images binding).
    imageService: 'compile',
  }),
  // Default adapter sessions use KV; this site does not use Astro.session — memory avoids a KV binding.
  session: { driver: sessionDrivers.memory() },
  site: 'https://bridgewares.com', // Replace with your actual domain
  integrations: [react(), sitemap(), partytown()],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      watch: {
        ignored: ['**/.pnpm-store/**'],
      },
    },
  },
});