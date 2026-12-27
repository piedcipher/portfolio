import { plainText, posts } from '../lib/posts';

/** The text of every post, loaded when someone starts typing in the blog's search box. */
export const GET = () => Response.json(Object.fromEntries(posts.map((post) => [post.slug, plainText(post)])));
