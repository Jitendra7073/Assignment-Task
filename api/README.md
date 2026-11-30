# HMS 360 — Backend API (`api/`)

NestJS 12 + Prisma 6 + PostgreSQL multi-tenant REST API.

- **Deployed on Railway:** https://assignment-task-production-ade7e173.up.railway.app
- **Live Swagger Docs:** https://assignment-task-production-ade7e173.up.railway.app/api/docs

## Architecture Highlights
- **Global Guards (`src/app.module.ts`):** `JwtAuthGuard` + `RolesGuard` registered via `APP_GUARD` (routes are protected by default unless marked `@Public()`).
- **Global Tenant Cache (`src/common/interceptors/tenant-cache.interceptor.ts`):** Extends `CacheInterceptor` to prefix cache keys with `hospital:<hospitalId>:<url>` (60s TTL).
- **Validation (`src/main.ts`):** Global `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`, and `transform: true`.
- **Swagger:** Interactive OpenAPI UI available at `http://localhost:3000/api/docs`.

## Commands
```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run start:dev   # http://localhost:3000/api/v1
npm run build       # nest build
npm test            # vitest run (11 unit tests)
```
