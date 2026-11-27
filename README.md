# VAPOR X — Fictional Demo Vape Store (18+)

An original rebuild from a video description — a reel by **"Umair Web app developer"**
showing a violet/light-blue gradient vape store with product cards for red and black
vape devices, an "EXPLORE COLLECTION" button, arrows cycling products, and a chat icon.
All code, copy, and device artwork in this project were written from scratch; no source
code, images, or assets from the video were copied. Device art is drawn with CSS/SVG
only — no external images or photos.

## What it is

A fictional, adults-only (18+) demo storefront for a made-up brand, "VAPOR X".
Nothing is for sale: there are no real products, no payments, and no shipping.
The store is labelled as a demo throughout (hero, footer, and checkout).

## Features

- Violet → sky gradient theme with glassy cards and a big "VAPOR X" hero wordmark
- "EXPLORE COLLECTION" button that smooth-scrolls to the product grid
- Featured-product carousel with left/right arrows cycling 3 devices (red, black, violet)
- Product grid of 6 fictional devices ($29–$59 demo prices) with flavor tags, nicotine
  options (0 / 20 / 50 mg), quantity selectors, and Add to cart
- Product detail modal with bigger SVG device art, flavor picker, nicotine picker,
  quantity, and Add to cart
- Cart drawer with quantity +/−, remove, subtotal, and a demo checkout that shows a
  "demo order placed" confirmation — no payment is taken
- Floating chat button opening a demo support chat with canned replies and quick-reply
  chips (Shipping? / Flavors? / Returns?)
- Header with nav (Shop, Devices, Flavors, About), a search input that filters
  products, and a cart button with a badge count
- Full English/Arabic i18n with RTL support and an EN/عربي toggle (language saved in
  localStorage); cart persisted in localStorage (`vapor-x-cart`)
- 18+ adults-only labelling in the hero and footer; clean copy with no health claims
  and nothing aimed at minors

## Demo data

All products, flavors, prices, and chat replies are demo data, clearly labelled in
the UI and footer: "Demo store — no real sales or payments."

## Run

```bash
npm run dev     # development server
npm run build   # typecheck + production build (outputs dist/)
npm run preview # serve the production build
```

## Stack

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react` for icons.
