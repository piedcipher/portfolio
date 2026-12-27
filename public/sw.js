// Keeps visited pages, and Pen Fight, working without internet.
// Pages always come from the network first, so nobody is stuck on an old version.
const CACHE = 'tirth-today-1';
const LIMIT = 120;
const FIRST = ['/', '/pen-fight/', '/favicon.svg'];
const SKIP = /\.(mp4|mp3|pdf|xml)$/;

/** Saves a page together with the scripts, styles and fonts it needs. */
async function keep(cache, url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) return;
  const copy = response.clone();
  if (/html|css|javascript/.test(response.headers.get('content-type') ?? '')) {
    const parts = [...(await response.text()).matchAll(/["'(](\/_astro\/[^"'()]+\.(?:css|js|woff2))["')]/g)].map((match) => match[1]);
    await Promise.all([...new Set(parts)].map(async (part) => (await cache.match(part)) || keep(cache, part)));
  }
  await cache.put(url, copy);
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FIRST.map((url) => keep(cache, url).catch(() => {})))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function store(key, response) {
  if (response.status !== 200 || response.type !== 'basic') return;
  const cache = await caches.open(CACHE);
  await cache.put(key, response);
  const keys = await cache.keys();
  const extra = keys.filter((request) => !FIRST.includes(new URL(request.url).pathname) && !/\.(css|js|woff2)$/.test(request.url));
  await Promise.all(extra.slice(0, Math.max(0, extra.length - LIMIT)).map((request) => cache.delete(request)));
}

const offline = () =>
  new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline | Tirth Patel</title>' +
      '<body style="margin:15vh auto;max-width:28rem;padding:0 20px;font:18px/1.5 system-ui;background:#f3eefb;color:#0039a6"><h1>No internet</h1>' +
      '<p>This page is not saved yet. <a href="/pen-fight/">Pen Fight</a> still works.</p>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range') || SKIP.test(url.pathname)) return;

  // These files get a new name whenever they change, so a saved copy is always right.
  const permanent = url.pathname.startsWith('/_astro/');
  const key = url.origin + url.pathname;
  event.respondWith(
    (async () => {
      const saved = await caches.match(key);
      if (permanent && saved) return saved;
      try {
        const response = await fetch(request);
        event.waitUntil(store(key, response.clone()));
        return response;
      } catch {
        return saved ?? (request.mode === 'navigate' ? offline() : Response.error());
      }
    })(),
  );
});
