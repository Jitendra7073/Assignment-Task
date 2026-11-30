# HMS Admin Dashboard (Full Stack)

A multi-tenant Hospital Management System (HMS) admin dashboard built with **NestJS**, **Prisma**, **PostgreSQL**, **React (Vite)**, **TanStack Query**, **Recharts**, and **Tailwind CSS**.

---

## Project Structure

- `api/` — NestJS + TypeScript + Prisma + PostgreSQL REST API (`/api/v1`) + Swagger (`/api/docs`)
- `web/` — React + Vite + TypeScript frontend dashboard matching `Dashboard_v1`

---

## Quick Start

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 15+ running locally

### 2. Backend Setup (`api/`)
```bash
cd api
npm install
cp .env.example .env
# Update DATABASE_URL in .env with your PostgreSQL credentials
npx prisma generate
npx prisma db push
npx prisma db seed
npm run start:dev
```
- API runs at: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api/docs`

### 3. Frontend Setup (`web/`)
```bash
cd web
npm install
cp .env.example .env
npm run dev
```
- Frontend runs at: `http://localhost:5173`

### 4. Demo Credentials (Hospital Isolation & Role RBAC)
| Hospital | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| **City General Hospital** | `ADMIN` | `admin@citygeneral.com` | `Admin@123` |
| **City General Hospital** | `RECEPTIONIST` | `reception@citygeneral.com` | `Reception@123` |
| **Apollo Metro Care** | `ADMIN` | `admin@apollometro.com` | `Admin@123` |
| **Apollo Metro Care** | `RECEPTIONIST` | `reception@apollometro.com` | `Reception@123` |

---

## Running Tests
```bash
cd api
npm test
```
Unit tests cover:
1. Percentage change calculation (including `previous === 0` edge cases)
2. Date range & equal-length previous period calculation
3. Day-wise new vs. old patient logic & zero-filling
4. Multi-tenant hospital isolation across dashboard queries

---

## Architectural Decisions & Future Improvements

### Key Decisions
1. **Secure-by-Default Global `JwtAuthGuard`:** Registered via `APP_GUARD` in `AppModule`; only `POST /api/v1/auth/login` is marked `@Public()`. `hospitalId` is always derived from the verified JWT payload (`@CurrentUser()`), never from request params/query.
2. **SQL CTE for New vs. Old Patients:** A patient is "new" on day $D$ only if their **first appointment ever** in that hospital falls on day $D$. Computed in PostgreSQL using `WITH first_visits AS (SELECT "patientId", MIN(DATE("scheduledAt" AT TIME ZONE 'UTC')) ...)` so returning patients from prior months are never misclassified as new.
3. **TanStack Query on Frontend:** All 6 dashboard widgets fetch in parallel and automatically refresh whenever the global `[from, to]` date range changes, using `keepPreviousData` to eliminate UI flicker.

### What We'd Improve With More Time
- Add **PostgreSQL Row-Level Security (RLS)** as defense-in-depth alongside Prisma `hospitalId` filtering.
- Add **Redis caching** (60s TTL keyed by `(hospitalId, from, to)`) and daily materialized rollup tables for 1M+ appointment scale.
- Add **Docker Compose** (`postgres`, `api`, `web`) and end-to-end Playwright tests.
