# 🎨 palette.

A clean, modern random **color palette generator**. Click the button (or hit
<kbd>space</kbd>) to generate five harmonious colors, and click any swatch to
copy its hex code.

It's a zero-dependency static site — just HTML, CSS, and vanilla JS.

## Features

- **Harmonious, not random** — palettes are built from real color-theory
  schemes (analogous, complementary, triadic, split-complementary, monochrome),
  so every click looks intentional.
- **Click to copy** any hex code, with a satisfying flash + toast.
- **Smart contrast** — labels flip between black and white automatically.
- **Friendly names** — each color gets an approximate name (Teal, Deep Indigo…).
- <kbd>space</kbd> keyboard shortcut for rapid-fire generation.
- **Shareable URLs** — the current palette is encoded in the address bar
  (`?c=...`), so you can copy the link to share or revisit a palette.
- Responsive, with reduced-motion support.

## Run locally

It's fully static, so just open `index.html` — or serve it:

```bash
npx serve .
# then visit the printed localhost URL
```

## Deploy to Vercel

This repo is deploy-ready. Two options:

**Dashboard:** push to GitHub, then "Add New… → Project" on
[vercel.com](https://vercel.com) and import the repo. No build settings needed —
Vercel serves it as a static site automatically.

**CLI:**

```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

That's it — there's no build step, no framework, nothing to configure.
