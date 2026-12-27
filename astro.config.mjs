import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Post dates for the sitemap, by page address.
const dates = new Map(
  readdirSync('assets/blogs')
    .filter((file) => file.endsWith('.md'))
    .map((file) => [
      `/blog/${file.slice(0, -3)}/`,
      /^date:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(readFileSync(`assets/blogs/${file}`, 'utf8'))?.[1],
    ]),
);
const newest = [...dates.values()].filter(Boolean).sort().at(-1);

export default defineConfig({
  site: 'https://tirth.today',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/dfa/'),
      serialize(item) {
        const { pathname } = new URL(item.url);
        const lastmod = pathname === '/blog/' ? newest : dates.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  redirects: { '/dfa/': 'https://piedcipher.github.io/DevFestAhm26/' },
});
