# Flex shop: agent rules

A web app for a small flex printing and signage shop in India. Current phase: clickable prototype for the owner's feedback.

## Read first
- @docs/product.md
- @docs/screens.md
- @docs/architecture.md
- @docs/roadmap.md (work only on the current phase)

## How to work
- Before coding a task, state a short plan and wait for approval.
- One small feature at a time. Explain what changed and how to check it.
- Run lint, type check, tests and build before saying a task is done.
- Do not add libraries, services or features that the docs don't call for. Ask first.
- When a decision changes, update the docs and add a line to docs/decisions.md.

## Code rules
- TypeScript strict mode. No `any`.
- Pricing, stock and payment logic lives in `src/domain/`, with no React imports, and has tests.
- UI reads and writes data only through the interfaces in `src/data/`.
- Money is stored as integer paise.
- Each quote keeps the rates it was made with.
- Never commit secrets or real customer data. All sample data is made up.

## UI rules
- Light theme only. Mobile first (360px wide upwards), then tablet and desktop.
- Touch targets at least 44px, labels on every input, readable contrast.
- Plain, short English.
