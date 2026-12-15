// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

// Static-first: every marketing page is prerendered. The study platform (Phase 3+) adds on-demand routes
// with `export const prerender = false`; the Netlify adapter turns those into Netlify Functions.
export default defineConfig({
  site: 'https://apricusonline.com',
  output: 'static',
  adapter: netlify(),
  trailingSlash: 'always',
  build: { format: 'directory' },
});
