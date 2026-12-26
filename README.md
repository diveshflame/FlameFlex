# GlowSign (FlameFlex) — Phase 1 Prototype

A mobile-first, light-theme clickable prototype for a small flex printing and signage shop in India. Built with Next.js (App Router), TypeScript, and Tailwind CSS. Data is stored in `localStorage` per device with made-up sample data.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy on Vercel (GitHub auto-hosting)

1. Push this repository to GitHub (`main` branch).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js settings (`npm run build`, output `.next`, Node 22.x).
4. Optional environment variables (see `.env.example`):
   - `NEXT_PUBLIC_SHOP_NAME` (default: `GlowSign`)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (default: `91123456789`)
5. Every push to `main` will automatically build and deploy.
