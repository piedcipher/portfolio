import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts } from '../lib/posts';

export const GET = (context: APIContext) =>
  rss({
    title: 'Tirth Patel',
    description: 'Notes on software, people, food, travel and home.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.date,
      link: `/blog/${post.slug}/`,
      categories: post.tags,
    })),
  });
