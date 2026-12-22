# SparkHaven Storefront

A futuristic, neon-on-dark storefront for [spark-haven.com](https://spark-haven.com) (desk gear, chargers, lighting and small tech, shipping within the US).

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and TypeScript.

## Features

- 93 real products across 8 categories, with instant search suggestions, category filters, sorting and pagination
- Product pages with gallery, quantity selector, highlights, JSON-LD and related items
- Cart drawer and cart page (saved in the browser)
- Log in and sign up screens (preview mode, no passwords stored)
- Policy pages (shipping and returns, privacy, terms, help, about, contact)
- Dark neon theme with an optional light theme
- Pointer glow, card tilt, hero sequence, scroll reveals; respects reduced motion
- Security headers and a strict Content-Security-Policy

## Colour system (60 / 30 / 10)

- 60%: `--bg` and `--panel` (deep navy surfaces)
- 30%: `--panel2`, `--line`, `--soft` (secondary surfaces, borders, muted text)
- 10%: `--spark` (electric cyan accent)

## Run locally

```bash
npm install
npm run dev
```

## Connecting the real Wix store (next step)

All catalog access lives in `src/lib/catalog.ts`. To go live with Wix Headless, replace its functions with calls to `@wix/stores`, use `@wix/ecom` for the cart and `@wix/redirects` to send shoppers to the Wix-hosted checkout. Nothing else in the UI needs to change.

Concept build: login, newsletter and checkout are previews until the store is connected.
