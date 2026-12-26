# Parveen Bhadoo Notes

Source of [notes.parveenbhadoo.com](https://notes.parveenbhadoo.com), a card-style notes site on Cloudflare Pages.

## Add or edit a note

Create or edit a Markdown file in `notes/`. The file name is the page URL: `notes/my-note.md` is served at `/my-note`.

```
---
title: My Note
order: 20
pinned: false
color: blue
description: One line about the note
---

Note text in Markdown.
```

Colors: default, red, orange, yellow, green, teal, blue, purple, pink, gray.

Optional: `hidden: true` shows the note on the home page only in search results; `parent: slug` makes its back link point to that note.

## Build

```
npm ci
npm run build
```

The site is generated into `dist/`. Cloudflare Pages settings: build command `npm run build`, output directory `dist`.
