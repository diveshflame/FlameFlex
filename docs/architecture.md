# Architecture

## Prototype (now)
- Next.js (App Router), TypeScript, Tailwind CSS. No backend or database.
- `src/data/` defines repository interfaces, with a localStorage implementation and seed data.
- Data is per device: a request made on a customer's phone does not reach the owner's phone. Show this note in the app.

## Later
ASP.NET Core Web API + PostgreSQL + object storage for artwork. Real owner login with roles. Next.js stays as the UI. Business rules move to the API, and `src/data/` gets an API implementation.

## Structure
    src/app/          routes: /, /shop, /owner
    src/components/   shared UI
    src/domain/       pricing, stock, order stages (tested)
    src/data/         interfaces, local storage, seed

## Data
Order (id, customer, items[], stage, payments[], neededBy), OrderItem (material, widthFt, heightFt, wording, colour, rateSnapshot), Material (name, ratePaise, stockSqFt, reorderAt), Expense (date, note, amountPaise).
