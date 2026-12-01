import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/data/site.js';

export default defineConfig({
  site: site.url,
  // Match the old WordPress URLs (WordPress uses trailing slashes by default).
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/thanks/') })],
});
