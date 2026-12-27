import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { Marked } from 'marked';

export interface Post {
  slug: string;
  title: string;
  date: Date;
  readTime: number;
  tags: string[];
  body: string;
  /** The opening of the post, for the blog list, search results and shared links. */
  description: string;
  lang: 'en' | 'gu';
}

const files = import.meta.glob<string>('/assets/blogs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const images = import.meta.glob<ImageMetadata>('/assets/blogs_assets/*.{jpg,jpeg,png}', {
  import: 'default',
  eager: true,
});

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Lenient on purpose: titles such as `GTA: San Andreas` are not valid strict YAML. */
function parse(path: string, raw: string): Post {
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`Missing front matter in ${path}`);

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon > 0) {
      meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    }
  }

  const date = new Date(meta.date);
  if (!meta.title) throw new Error(`Missing title in ${path}`);
  if (Number.isNaN(date.getTime())) throw new Error(`Missing or invalid date in ${path}`);

  const body = match[2].trim();
  const words = body.split(/\s+/).length;
  return {
    slug,
    title: meta.title,
    date,
    readTime: Number(meta.read_time) || Math.max(1, Math.ceil(words / 220)),
    tags: (meta.tags ?? '')
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    body,
    description: describe(body, meta.title),
    lang: count(body, /[\u0a80-\u0aff]/g) > count(body, /[a-z]/gi) ? 'gu' : 'en',
  };
}

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

function describe(body: string, title: string): string {
  const lines = body
    .replace(/```[\s\S]*?```/g, '')
    .split('\n')
    .map((line) =>
      line
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^\s*(?:[-*>]|\d+\.)\s+/, '')
        .replace(/[`*]/g, '')
        .trim(),
    )
    .filter((line) => line && !/^(#|<|---|\|)/.test(line) && !/^https?:\S+$/.test(line));

  // Many posts open with a very short line, so keep adding lines until it says something.
  let text = '';
  for (const line of lines) {
    if (text.length >= 100) break;
    text = `${text} ${line}`.trim();
  }
  if (!text) return `Read ${title} by Tirth Patel.`;
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}...` : text;
}

/** A post without its Markdown, for search. */
export const plainText = ({ body }: Post) =>
  body
    .replace(/^#\s.*$/m, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/^\s*(?:#+|[-*>]|\d+\.)\s+/gm, '')
    .replace(/[`*|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Newest first, by the number at the start of the file name. */
export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => parseInt(b.slug) - parseInt(a.slug) || b.slug.localeCompare(a.slug));

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Must match the filter script on the blog list. */
export const normalizeTag = (tag: string) =>
  tag.replace(/[^a-zA-Z0-9 _-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 64).toLowerCase();

function youtubeId(line: string): string | null {
  const url = /^<?(https?:\/\/[^\s>]+)>?$/.exec(line)?.[1];
  if (!url || !URL.canParse(url)) return null;
  const { hostname, pathname, searchParams } = new URL(url);
  const segments = pathname.split('/').filter(Boolean);
  if (hostname === 'youtu.be') return segments[0] ?? null;
  if (!/(^|\.)youtube(-nocookie)?\.com$/.test(hostname)) return null;
  return searchParams.get('v') ?? (/^(embed|shorts)$/.test(segments[0]) ? segments[1] : null) ?? null;
}

const youtubeHtml = (id: string) =>
  `<button type="button" class="youtube" data-youtube="${escapeHtml(id)}" aria-label="Play video">` +
  `<img src="https://i.ytimg.com/vi/${escapeHtml(id)}/hqdefault.jpg" alt="" loading="lazy"></button>`;

function tweetHtml(line: string): string | null {
  if (!line.startsWith('<blockquote class="twitter-tweet">')) return null;
  const url = /<a href="(https:\/\/x\.com\/[^"]+)/.exec(line)?.[1];
  const id = url && /\/status\/(\d+)/.exec(url)?.[1];
  if (!id) return null;
  return (
    `<figure class="tweet"><iframe src="https://platform.twitter.com/embed/Tweet.html?id=${id}" ` +
    `title="Post on X" loading="lazy" scrolling="no"></iframe>` +
    `<figcaption><a href="https://x.com/piedcipher/status/${id}">View on X</a></figcaption></figure>`
  );
}

/** Puts YouTube links, tweets and galleries on their own HTML blocks before Markdown runs. */
function expandEmbeds(body: string): string {
  return body
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (trimmed === '<!-- gallery -->') return '\n<div class="gallery">\n';
      if (trimmed === '<!-- /gallery -->') return '\n</div>\n';
      const id = youtubeId(trimmed);
      if (id) return `\n${youtubeHtml(id)}\n`;
      const tweet = tweetHtml(trimmed);
      return tweet ? `\n${tweet}\n` : line;
    })
    .join('\n');
}

/** Any way a post refers to a file in assets/blogs_assets. */
const LOCAL_IMAGE = /^(?:https:\/\/tirth\.today\/assets\/)?(?:assets\/)?blogs_assets\/(.+)$/;

/** The first photo in a post, cropped for link previews. */
export async function shareImage(post: Post) {
  for (const [, alt, href] of post.body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) {
    const file = images[`/assets/blogs_assets/${decodeURIComponent(LOCAL_IMAGE.exec(href)?.[1] ?? '')}`];
    if (!file) continue;
    const { src } = await getImage({ src: file, width: 1200, height: 630, fit: 'cover', format: 'jpg' });
    return { src, width: 1200, height: 630, alt: alt || post.title };
  }
}

async function imageHtml(href: string, alt: string): Promise<string> {
  const name = LOCAL_IMAGE.exec(href)?.[1];
  const text = escapeHtml(alt);
  const open = (src: string, img: string) => `<a href="${src}" data-lightbox="${text}">${img}</a>`;
  if (!name) return `<img src="${escapeHtml(href)}" alt="${text}" loading="lazy">`;

  // GIFs are served as they are, to keep the animation.
  if (name.endsWith('.gif')) {
    const src = `/assets/assets/blogs_assets/${name}`;
    return open(src, `<img src="${src}" alt="${text}" loading="lazy">`);
  }

  const file = images[`/assets/blogs_assets/${decodeURIComponent(name)}`];
  if (!file) throw new Error(`Image not found in assets/blogs_assets: ${name}`);
  const { src, attributes } = await getImage({ src: file, width: Math.min(1400, file.width), format: 'webp' });
  return open(
    src,
    `<img src="${src}" alt="${text}" width="${attributes.width}" height="${attributes.height}" loading="lazy" decoding="async">`,
  );
}

/** The post's own `# Heading` is returned apart, so the page can place it above the date and tags. */
export async function renderPost(post: Post): Promise<{ heading: string; html: string }> {
  const rendered = new Map<object, string>();
  const marked = new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type === 'image') rendered.set(token, await imageHtml(token.href, token.text));
      if (token.type === 'link') {
        // Old Flutter links looked like https://tirth.today/#/blog/26-triage
        token.href = token.href.replace(/^https:\/\/tirth\.today\/#\/(.+?)\/?$/, '/$1/');
      }
    },
    renderer: { image: (token) => rendered.get(token) ?? '' },
  });
  const html = await marked.parse(expandEmbeds(post.body));
  const heading = /^\s*<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  return heading
    ? { heading: heading[1], html: html.slice(heading[0].length) }
    : { heading: escapeHtml(post.title), html };
}

/** Posts sharing the most tags with this one. Rare tags count for more than common ones. */
export function related(post: Post, skip: (Post | undefined)[], limit = 2): Post[] {
  const uses = (tag: string) => posts.filter((other) => other.tags.some((label) => normalizeTag(label) === tag)).length;
  const weights = new Map(post.tags.map(normalizeTag).map((tag) => [tag, 1 / uses(tag)]));
  return posts
    .filter((other) => other !== post && !skip.includes(other))
    .map((other) => ({ other, score: other.tags.reduce((sum, tag) => sum + (weights.get(normalizeTag(tag)) ?? 0), 0) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ other }) => other);
}

/** Tags used by at least `minimum` posts, most used first. */
export function popularTags(minimum: number): { tag: string; label: string; count: number }[] {
  const tags = new Map<string, { label: string; count: number }>();
  for (const label of posts.flatMap((post) => post.tags)) {
    const tag = normalizeTag(label);
    tags.set(tag, { label: tags.get(tag)?.label ?? label, count: (tags.get(tag)?.count ?? 0) + 1 });
  }
  return [...tags]
    .map(([tag, value]) => ({ tag, ...value }))
    .filter(({ count }) => count >= minimum)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
