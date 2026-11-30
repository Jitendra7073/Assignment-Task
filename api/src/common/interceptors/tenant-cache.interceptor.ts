import { CacheInterceptor } from '@nestjs/cache-manager';
import { ExecutionContext, Injectable } from '@nestjs/common';
import type { AuthUser } from '../interfaces/auth-user.interface.js';

/**
 * Global tenant-aware HTTP cache interceptor.
 * Prefixes every GET cache key with `hospital:<hospitalId>:` so cached responses
 * for Hospital A can never be served to Hospital B.
 */
@Injectable()
export class TenantCacheInterceptor extends CacheInterceptor {
  protected override trackBy(context: ExecutionContext): string | undefined {
    const request = context.switchToHttp().getRequest<{
      method?: string;
      originalUrl?: string;
      url?: string;
      user?: AuthUser;
    }>();

    if (!request || request.method !== 'GET') {
      return undefined;
    }

    const url = request.originalUrl ?? request.url;
    if (!url || !request.user?.hospitalId) {
      return undefined;
    }

    return `hospital:${request.user.hospitalId}:${url}`;
  }
}
