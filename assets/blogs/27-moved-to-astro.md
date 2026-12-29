---
title: Moved to Astro
date: 2026-12-30
read_time: 1
tags: [Astro, Flutter, Portfolio, GitHub Pages]
---

# Moved to Astro

This site was a Flutter web app. Now it's [Astro](https://astro.build).

I still like Flutter. But this site is mostly text, photos and links, and Flutter web draws all of that on a canvas. Search engines had almost nothing to read. Links to posts from the sitemap opened the home page instead of the post.

Now every post is a plain HTML page with its own link. When I switched, the home page went from about 1.5 MB to about 104 KB.

## What stayed

The notebook, the pencil, the page flip and its sound. Posts are still Markdown files, and old links still work.

## What broke

The site went down for a bit. I [used to deploy from a gh-pages branch](/blog/8-auto-deploy/). I deleted it to keep only main, and my domain got disconnected from GitHub Pages. I added it back in the settings, deployed again, and it was up.

If you do the same, check your custom domain first.

## What's new

[Pen Fight](/pen-fight/), [Photos](/photos/), [Projects](/projects/), search and dark mode that remembers.

I did the move with Claude Code. It wrote most of the code. I decided what stays.

If something looks broken, [tell me](https://x.com/piedcipher).
