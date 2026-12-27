// Checks the built site. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { hasLocation, media } from '../scripts/location.mjs';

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

test('every page has complete, unique search and sharing metadata', () => {
  const seen = new Set();
  for (const page of pages.filter((path) => !/^(404|dfa)/.test(path))) {
    const html = read(page);
    const title = /<title>([^<]+)</.exec(html)?.[1];
    assert.ok(title && !seen.has(title), `${page}: missing or repeated title`);
    seen.add(title);
    assert.match(html, /<meta name="description" content="[^"]+"/, page);
    assert.match(html, /<link rel="canonical" href="https:\/\/tirth\.today\/[^"]*"/, page);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page}: needs exactly one h1`);
    const image = /<meta property="og:image" content="https:\/\/tirth\.today([^"]+)"/.exec(html)?.[1];
    assert.ok(image && existsSync(join(DIST, decodeURIComponent(image))), `${page}: share image missing`);
    const jsonLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
    if (jsonLd) JSON.parse(jsonLd);
  }
});

test('the feed and sitemap list every post, with dates', () => {
  const feed = read('rss.xml');
  const sitemap = read('sitemap-0.xml');
  for (const slug of slugs) {
    assert.ok(feed.includes(`https://tirth.today/blog/${slug}/`), `${slug} is missing from the feed`);
    assert.match(sitemap, new RegExp(`/blog/${slug}/</loc><lastmod>\\d{4}-`), `${slug} has no date`);
  }
});

test('no photo or video gives away where it was taken', () => {
  const files = media('assets');
  assert.ok(files.length > 100);
  assert.deepEqual(files.filter(hasLocation), [], 'run: npm run strip-location');
});

test('search covers every post', () => {
  const texts = JSON.parse(read('search.json'));
  for (const slug of slugs) assert.ok(texts[slug]?.length > 10, slug);
});

test('the home page shows the newest post, and every page is in the menu', () => {
  const home = read('index.html');
  const newest = Math.max(...slugs.map((slug) => parseInt(slug)));
  assert.match(home, new RegExp(`class="stuck post"[^>]*href="/blog/${newest}-`));
  for (const page of ['index.html', 'now/index.html'])
    for (const link of ['blog', 'projects', 'photos', 'pen-fight', 'now', 'animals', 'flutter-job-board', 'madhyasth-darshan'])
      assert.ok(read(page).split(`href="/${link}/"`).length > 2, `${page} is missing ${link} from the menu or drawer`);
});

test('079 Club is always a link', () => {
  let links = 0;
  for (const page of ['index.html', 'now/index.html', 'projects/index.html', ...slugs.map((slug) => `blog/${slug}/index.html`)]) {
    const body = read(page).split('<body')[1];
    links += body.split('href="https://079club.in/"').length - 1;
    const rest = body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<a\b[\s\S]*?<\/a>/g, '');
    assert.doesNotMatch(rest, /079 ?club/i, page);
  }
  assert.ok(links >= 3);
});
