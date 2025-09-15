import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { appConfig } from '../constant';

/**
 * Interceptor that adds performance metrics headers to responses
 */
@Injectable()
export class PerformanceMetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Record start time
    const startTime = Date.now();
    let dbQueryTime = 0;
    
    // Store DB query time in a global context (simplified example)
    // In a real application, you would use a more sophisticated approach
    // to track DB query time, such as a custom logger or middleware
    const req = context.switchToHttp().getRequest();
    req.dbQueryStartTime = startTime;
    
    req.recordDbQueryTime = (time: number) => {
      dbQueryTime += time;
    };
    
    return next.handle().pipe(
      tap(() => {
        // Calculate processing time
        const processingTime = Date.now() - startTime;
        
        // Get HTTP response object
        const response = context.switchToHttp().getResponse();
        
        // Set performance headers
        response.header('X-Processing-Time', `${processingTime}`);
        response.header('X-DB-Query-Time', `${dbQueryTime || Math.floor(processingTime * appConfig.defaultDbQueryTimePercentage)}`);
        
        // Determine if response was from cache (simplified example)
        // In a real application, you would have a proper cache mechanism
        const cacheHit = processingTime < 50;
        response.header('X-Cache-Hit', cacheHit.toString());
        
        // Add server region
        response.header('X-Server-Region', process.env.SERVER_REGION || appConfig.defaultServerRegion);
      }),
    );
  }
}