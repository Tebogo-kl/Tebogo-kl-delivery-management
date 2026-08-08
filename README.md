# Dispatch — Delivery Management System

Full-stack delivery management app: create deliveries, assign drivers, move them
through a validated status workflow, and track them by tracking number.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- PostgreSQL via Prisma ORM
- Zod for request validation

## Features

- **Dashboard** — totals by status, fleet availability, recent deliveries.
- **Deliveries** — create, filter by status, view detail with full event history.
- **Assignment** — assign/reassign a driver; driver availability updates
  automatically as deliveries start and finish.
- **Status workflow** — transitions are validated server-side
  (`PENDING → ASSIGNED → PICKED_UP → IN_TRANSIT → DELIVERED`, with `FAILED` and
  `CANCELLED` branches). Every change is recorded as a `DeliveryEvent`.
- **Drivers & customers** — CRUD-lite management pages.
- **Public tracking** — look up a delivery by tracking number.

## Getting started

```bash
cp .env.example .env    # point DATABASE_URL at your Postgres instance
npm install
npx prisma migrate dev  # creates the schema
npm run seed            # optional demo data
npm run dev             # http://localhost:3000
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (runs `prisma generate` first) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run seed` | Load demo customers, drivers and deliveries |

## API

| Method | Route | Description |
| --- | --- | --- |
| GET/POST | `/api/deliveries` | List (filter `status`, `driverId`, `customerId`) / create |
| GET/PATCH/DELETE | `/api/deliveries/:id` | Fetch, edit or remove a delivery |
| POST | `/api/deliveries/:id/assign` | Assign a driver |
| POST | `/api/deliveries/:id/status` | Transition status (validated) |
| GET/POST | `/api/drivers` | List / create drivers |
| GET/PATCH | `/api/drivers/:id` | Fetch / update a driver |
| GET/POST | `/api/customers` | List / create customers |
| GET | `/api/stats` | Dashboard counters |
| GET | `/api/track/:trackingNumber` | Public tracking lookup |
