import { SetMetadata } from '@nestjs/common';

export const CACHE_CONTROL_KEY = 'cache-control';

/**
 * Decorator to set Cache-Control header for API endpoints
 * @param value Cache-Control header value (e.g., 'max-age=60')
 */
export const ApiCache = (value: string) => SetMetadata(CACHE_CONTROL_KEY, value);