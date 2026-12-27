import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tirth.today',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/dfa/') })],
  redirects: { '/dfa/': 'https://piedcipher.github.io/DevFestAhm26/' },
});
