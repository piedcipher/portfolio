# tirth.today

my portfolio site

Use the **Dark theme** / **Light theme** control on the home page to switch between themes.

Built with [Astro](https://astro.build). Needs Node 22.23.4 or newer.

```bash
npm install
npm run dev
```

## Writing a post

Add a numbered Markdown file such as `28-my-post.md` to `assets/blogs/`, with
`title`, `date`, `read_time` and `tags` at the top, then push to `main`.

A YouTube link on its own line becomes a player, and a pasted X embed
(`<blockquote class="twitter-tweet">`) becomes the post.

Blog posts can display a staggered photo gallery by placing consecutive Markdown
images between `<!-- gallery -->` and `<!-- /gallery -->` markers. Store the
images directly in `assets/blogs_assets/` and use paths such as
`blogs_assets/photo.jpg` in the Markdown.

Phones save where a photo was taken inside the file. Run this after adding
photos or videos (videos need `ffmpeg`); the tests fail if any are left:

```bash
npm run strip-location
```

## Other pages

- **Photos:** pick files and captions in `src/lib/photos.ts`.
- **Now:** edit `src/lib/now.ts`, and its date. `openToWork` there controls the home page badge.
- **Menu:** `src/lib/nav.ts`; the second list goes under More.
- **Animals:** nicer names go in `src/lib/animals.ts`.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Portfolio desktop screenshot](https://github.com/user-attachments/assets/d9387daa-32fd-4300-a52a-3952d40a972f) | ![Portfolio mobile screenshot](https://github.com/user-attachments/assets/9471a3b7-8fbd-4869-9e58-12838b56239e) |

## Testing

```bash
npm run check   # types
npm run build   # writes dist/
npm test        # checks posts, links and files in dist/
```

## Good to know

- `public/assets/assets/` holds links to files in `assets/`. The double folder
  keeps URLs from the old Flutter site working, such as the resume.
- Old links such as `/#/blog/26-triage` are redirected in `src/layouts/Base.astro`.
