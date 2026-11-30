import type { ExecutionContext } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { TenantCacheInterceptor } from './tenant-cache.interceptor.js';

class TestableTenantCacheInterceptor extends TenantCacheInterceptor {
  public exposeTrackBy(context: ExecutionContext) {
    return this.trackBy(context);
  }
}

function createHttpContext(request: Record<string, unknown>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('TenantCacheInterceptor', () => {
  const interceptor = new TestableTenantCacheInterceptor(
    {} as never,
    {} as never,
  );

  it('scopes cache keys by hospitalId for GET requests', () => {
    const keyA = interceptor.exposeTrackBy(
      createHttpContext({
        method: 'GET',
        originalUrl: '/api/v1/dashboard/summary?from=2026-11-01&to=2026-11-30',
        user: { hospitalId: 'hospital-a' },
      }),
    );

    const keyB = interceptor.exposeTrackBy(
      createHttpContext({
        method: 'GET',
        originalUrl: '/api/v1/dashboard/summary?from=2026-11-01&to=2026-11-30',
        user: { hospitalId: 'hospital-b' },
      }),
    );

    expect(keyA).toBe(
      'hospital:hospital-a:/api/v1/dashboard/summary?from=2026-11-01&to=2026-11-30',
    );
    expect(keyB).toBe(
      'hospital:hospital-b:/api/v1/dashboard/summary?from=2026-11-01&to=2026-11-30',
    );
    expect(keyA).not.toBe(keyB);
  });

  it('skips caching for unauthenticated or non-GET requests', () => {
    expect(
      interceptor.exposeTrackBy(
        createHttpContext({
          method: 'GET',
          originalUrl: '/api/v1/auth/demo-accounts',
        }),
      ),
    ).toBeUndefined();

    expect(
      interceptor.exposeTrackBy(
        createHttpContext({
          method: 'POST',
          originalUrl: '/api/v1/auth/login',
          user: { hospitalId: 'hospital-a' },
        }),
      ),
    ).toBeUndefined();
  });
});
