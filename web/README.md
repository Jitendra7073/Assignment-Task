# HMS 360 — Web Dashboard (`web/`)

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + TanStack Query v5 + Recharts.

- **Deployed on Vercel:** https://web-rho-rust-88.vercel.app/

## Architecture Highlights
- **Routes (`src/app/`):** `/login` (with DB-backed Test Account dropdown) and `/dashboard` (protected via `ProtectedRoute` + `GET /api/v1/auth/me`).
- **Parallel Data Fetching (`src/hooks/useDashboardQueries.ts`):** All 6 live widgets fetch concurrently via TanStack Query with `placeholderData: keepPreviousData` and auto-refresh when the global date range changes.
- **Reusable Custom Controls (`src/components/common/`):** `CustomSelect`, `DateRangePicker` (custom calendar popover + presets), `WidgetCard` (equal-height grid cards), and `WidgetState` (loading/empty/error handling).
- **Responsive Layout:** Mobile slide-over sidebar drawer, clickable top-right user profile popover, and responsive `xl:grid-cols-12` 5-row grid matching `Dashboard_v1`.

## Commands
```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # next build (Turbopack + TypeScript)
```
