// Checks the built site. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const DIST = 'dist';
const read = (path) => readFileSync(join(DIST, path), 'utf8');
const pages = readdirSync(DIST, { recursive: true }).filter((path) => path.endsWith('.html'));
const slugs = readdirSync('assets/blogs').filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3));

test('every post has a readable page and is in the blog list and sitemap', () => {
  const list = read('blog/index.html');
  const sitemap = read('sitemap-0.xml');
  assert.ok(slugs.length > 0);
  for (const slug of slugs) {
    const html = read(`blog/${slug}/index.html`);
    assert.match(html, /<h1/, `${slug} has no heading`);
    const text = html.split('<article')[1].replace(/<[^>]+>/g, '').trim();
    assert.ok(text.length > 50, `${slug} has no text`);
    assert.ok(list.includes(`href="/blog/${slug}/"`), `${slug} is missing from the list`);
    assert.ok(sitemap.includes(`https://tirth.today/blog/${slug}/`), `${slug} is missing from the sitemap`);
  }
});

test('internal links and files exist', () => {
  const missing = [];
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/ (?:href|src|data-video)="(\/[^"/][^"]*|\/)"/g)) {
      const path = decodeURIComponent(url.replaceAll('&#38;', '&').split(/[?#]/)[0]);
      if (!existsSync(join(DIST, path, path.endsWith('/') ? 'index.html' : ''))) missing.push(`${page}: ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('no page links to the old Flutter URLs', () => {
  for (const page of pages) assert.ok(!read(page).includes('tirth.today/#/'), page);
});

test('files the old site published at /assets/assets/ are still there', () => {
  for (const file of ['Tirth-Patel-Resume.pdf', 'art.mp4', 'page_flip.mp3', 'blogs_assets/birthday.gif']) {
    assert.ok(existsSync(join(DIST, 'assets/assets', file)), file);
  }
});
