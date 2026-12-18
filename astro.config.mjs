// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { pageUpdated } from './src/data/dates.mjs';

const base = process.env.PAGES_BASE || '/';
export default defineConfig({
  // Production domain; the GitHub Pages preview sets PAGES_SITE / PAGES_BASE.
  site: process.env.PAGES_SITE || 'https://novamristrutturazioni.it',
  base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  image: { layout: 'constrained' },
  integrations: [
    sitemap({
      serialize(item) {
        const path = new URL(item.url).pathname.slice(base.replace(/\/$/, '').length) || '/';
        return { ...item, lastmod: new Date(`${pageUpdated(path)}T00:00:00Z`).toISOString() };
      },
    }),
  ],
});
