# Decisions

- Prototype is Next.js only with local data; .NET API comes in phase 2.
- Use Vitest as the test runner for `src/domain/` and unit tests.
- Phase 1 product cards map 1-to-1 to configurable materials; each customer request has one item (stored in `items[]`).
- Design and finishing is a flat ₹150 per order in Phase 1 (editable in Owner → Rates).
- Placeholder shop config for Phase 1: name `GlowSign`, WhatsApp number `91123456789`.
- Place "Reset sample data" on `/` and `/owner`, never on `/shop`.

