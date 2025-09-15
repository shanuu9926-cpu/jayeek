import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CACHE_CONTROL_KEY } from '../decorators/api-cache.decorator';
import { appConfig } from '../constant';

/**
 * Interceptor that adds Cache-Control headers to responses
 * based on the @ApiCache decorator
 * 
 * This interceptor looks for the CACHE_CONTROL_KEY metadata set by the @ApiCache decorator
 * and adds the appropriate Cache-Control header to the response.
 * 
 * If no cache control value is found, it will not set any header, allowing the browser
 * to use its default caching behavior.
 */
@Injectable()
export class CacheControlInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  /**
   * Intercepts the request/response cycle to add Cache-Control headers
   * @param context The execution context
   * @param next The next handler in the chain
   * @returns The observable with the response
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap(() => {
        // Get HTTP response object
        const response = context.switchToHttp().getResponse();
        
        // Get cache control value from metadata
        const cacheControl = this.reflector.get<string>(
          CACHE_CONTROL_KEY,
          context.getHandler(),
        ) || appConfig.defaultCacheControl;

        // Set the cache control header
        response.header('Cache-Control', cacheControl);
      }),
    );
  }
}