import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CACHE_CONTROL_KEY } from '../decorators/api-cache.decorator';

/**
 * Interceptor that adds Cache-Control headers to responses
 * based on the @ApiCache decorator
 */
@Injectable()
export class CacheControlInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap(() => {
        // Get HTTP response object
        const response = context.switchToHttp().getResponse();
        
        // Get cache control value from metadata
        const cacheControl = this.reflector.get<string>(
          CACHE_CONTROL_KEY,
          context.getHandler(),
        );

        // If cache control is defined, set the header
        if (cacheControl) {
          response.header('Cache-Control', cacheControl);
        }
      }),
    );
  }
}