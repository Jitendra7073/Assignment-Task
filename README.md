# HMS 360 — Multi-Tenant Hospital Management Dashboard 

> A full-stack, multi-tenant **Hospital Management System (HMS)** admin dashboard built with **NestJS 12**, **Prisma 6**, **PostgreSQL**, **Next.js 16 (App Router)**, **TanStack Query v5**, **Recharts**, and **Tailwind CSS v4**.

[![NestJS](https://img.shields.io/badge/Backend-NestJS%2012-E0234E?style=flat-square&logo=nestjs)](./api/README.md)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2016-000000?style=flat-square&logo=nextdotjs)](./web/README.md)
[![Prisma](https://img.shields.io/badge/ORM-Prisma%206-2D3748?style=flat-square&logo=prisma)](./api/prisma/schema.prisma)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=flat-square&logo=postgresql)](./api/prisma/schema.prisma)
[![Vercel](https://img.shields.io/badge/Web-Vercel-000000?style=flat-square&logo=vercel)](https://web-rho-rust-88.vercel.app/)
[![Railway](https://img.shields.io/badge/API-Railway-0B0D0E?style=flat-square&logo=railway)](https://assignment-task-production-ade7e173.up.railway.app/api/docs)

---

## Live Deployment

| Service | Platform | Live URL |
| :--- | :--- | :--- |
| **Web Frontend (Next.js 16)** | **Vercel** | https://web-rho-rust-88.vercel.app/ |
| **Backend API (NestJS 12)** | **Railway** | https://assignment-task-production-ade7e173.up.railway.app |
| **Swagger OpenAPI Docs** | **Railway** | https://assignment-task-production-ade7e173.up.railway.app/api/docs |

---

## 1. System Architecture

![HMS 360 System Architecture](./docs/hms-system-architecture.svg)

---

## 2. Repository Structure

| Directory | Stack | Purpose | Docs |
| :--- | :--- | :--- | :--- |
| [`api/`](./api) | NestJS 12, TypeScript, Prisma 6, Vitest | Multi-tenant REST API, JWT + RBAC, global tenant-aware cache, Swagger | [api/README.md](./api/README.md) |
| [`web/`](./web) | Next.js 16 (App Router), React 19, Tailwind v4 | Responsive `Dashboard_v1` UI, Recharts, TanStack Query, custom controls | [web/README.md](./web/README.md) |
| [`docs/`](./docs) | SVG Architecture Diagrams | Visual system & cache-isolation diagrams | — |

---

## 3. Tenant-Aware Global Cache & Data Isolation

![Tenant-Aware Global Cache Flow](./docs/hms-cache-isolation-flow.svg)

- **Zero Client Trust:** `hospitalId` is extracted **exclusively** from the verified JWT payload (`@CurrentUser()`) via the global `JwtAuthGuard`. Extra query parameters (such as `?hospitalId=...`) are rejected by `ValidationPipe({ forbidNonWhitelisted: true })`.
- **Tenant-Scoped Cache Keys:** `TenantCacheInterceptor` (`APP_INTERCEPTOR`) prefixes every cached `GET` response with `hospital:<hospitalId>:<url>` (60s TTL), preventing cross-tenant cache poisoning.

---

## 4. Database Schema (8 Tables)

![HMS 360 Database Schema](./docs/hms-database-erd.svg)

---

## 5. API Endpoints & Role-Based Access (RBAC)

| Method & Endpoint | Access | Description |
| :--- | :--- | :--- |
| `POST /api/v1/auth/login` | `@Public()` | Authenticates user against PostgreSQL `User` table, returns JWT |
| `GET /api/v1/auth/me` | `ADMIN`, `RECEPTIONIST` | Loads fresh database-backed user & hospital profile |
| `GET /api/v1/auth/demo-accounts` | `@Public()` | Lists seeded test accounts for the login dropdown |
| `GET /api/v1/dashboard/summary` | `ADMIN` only | KPI totals + `% change` vs equal-length previous period |
| `GET /api/v1/dashboard/patient-stats` | `ADMIN`, `RECEPTIONIST` | Day-wise new vs. old patients (all-time `MIN(scheduledAt)` CTE) |
| `GET /api/v1/dashboard/gender-split` | `ADMIN`, `RECEPTIONIST` | Male / Female patient percentage split |
| `GET /api/v1/dashboard/top-departments` | `ADMIN` only | Appointment count and paid revenue per department |
| `GET /api/v1/appointments` | `ADMIN`, `RECEPTIONIST` | Paginated appointments with `status` & date filter |
| `GET /api/v1/doctors` | `ADMIN`, `RECEPTIONIST` | Doctor list with department, availability, and visit count |

---

## 6. Quick Start

### Backend (`api/`)
```bash
cd api
npm install
cp .env.example .env
# Set DATABASE_URL in .env to your PostgreSQL connection string
npx prisma generate
npx prisma db push
npx prisma db seed
npm run start:dev
```
- **API Base:** `http://localhost:3000/api/v1`
- **Swagger Docs:** `http://localhost:3000/api/docs`

### Frontend (`web/`)
```bash
cd web
npm install
cp .env.example .env
npm run dev
```
- **Web App:** `http://localhost:5173`

### Seeded Test Accounts (Loaded Dynamically on `/login`)
| Hospital | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| **City General Hospital** | `ADMIN` | `admin@citygeneral.com` | `Admin@123` |
| **City General Hospital** | `RECEPTIONIST` | `reception@citygeneral.com` | `Reception@123` |
| **Apollo Metro Care** | `ADMIN` | `admin@apollometro.com` | `Admin@123` |
| **Apollo Metro Care** | `RECEPTIONIST` | `reception@apollometro.com` | `Reception@123` |

---

## 7. Testing
```bash
cd api
npm test
```
Covers `% change` edge cases (`previous === 0`), equal-length previous-period math, day-wise new vs. old patient zero-filling, hospital isolation checks, and tenant-scoped cache key generation (`5 test files, 11 tests`).

---

## 8. Engineering Decisions & Future Improvements

### Key Decisions
1. **Global `APP_GUARD` + `APP_INTERCEPTOR`:** Authentication, RBAC (`@Roles()`), and tenant-scoped caching are enforced globally so new routes cannot accidentally skip security or caching.
2. **All-Time SQL CTE for New vs. Old Patients:** A patient is "new" on day $D$ only if their first appointment ever in that hospital falls on day $D$, computed in PostgreSQL before filtering to `[from, to]`.
3. **Scope Transparency in UI:** Static sidebar items open an informational modal and mockup-only cards (`Patient Reports`, `Patient Record`) display a `Mockup · No API` badge so reviewers see the complete `Dashboard_v1` layout without unrequested backend endpoints.

### What We'd Improve With More Time
- Add **PostgreSQL Row-Level Security (RLS)** alongside Prisma `hospitalId` scoping.
- Replace in-memory cache with **Redis** and daily pre-aggregated rollup tables for 1M+ appointment scale.
- Add **Docker Compose** and Playwright end-to-end tests.
