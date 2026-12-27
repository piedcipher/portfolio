import type { APIContext } from 'astro';

/** The old site's sitemap address, kept so search engines that saved it still find every page. */
export const GET = ({ site }: APIContext) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${new URL('/sitemap-0.xml', site).href}</loc></sitemap></sitemapindex>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
