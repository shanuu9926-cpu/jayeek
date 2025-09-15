import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { apiEndpoints } from '../constant';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url,  body = {}, // Default to empty object
      query = {}, // Default to empty object
      params = {},  headers } = request;
    const userAgent = headers['user-agent'] || '';
    const ip = request.ip || request.connection.remoteAddress;
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    // Log incoming request with request ID (only for non-health check endpoints)
    if (!this.isHealthCheckEndpoint(url)) {
      this.logger.log(
        `[${requestId}] ${method} ${url} - ${ip}`,
      );
    }

    // Log request details (only in development and for non-health check endpoints)
    if (process.env.NODE_ENV !== 'production' && !this.isHealthCheckEndpoint(url)) {
     if (Object.keys(body).length > 0 && !this.isSensitiveEndpoint(url)) {
        this.logger.debug(`[${requestId}] Request Body: ${JSON.stringify(body, null, 2)}`);
      }
      if (Object.keys(query).length > 0) {
        this.logger.debug(`[${requestId}] Query Params: ${JSON.stringify(query, null, 2)}`);
      }
      if (Object.keys(params).length > 0) {
        this.logger.debug(`[${requestId}] Route Params: ${JSON.stringify(params, null, 2)}`);
      }
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          const statusCode = response.statusCode;

          // Log successful response with request ID (only for non-health check endpoints)
          if (!this.isHealthCheckEndpoint(url)) {
            this.logger.log(
              `[${requestId}] ${method} ${url} - ${statusCode} - ${duration}ms`,
            );
          }

          // Log response data (only in development and for non-sensitive endpoints)
          if (process.env.NODE_ENV !== 'production' && !this.isSensitiveEndpoint(url) && !this.isHealthCheckEndpoint(url)) {
            this.logger.debug(`[${requestId}] Response Data: ${JSON.stringify(data, null, 2)}`);

              if (body && Object.keys(body).length > 0 && !this.isSensitiveEndpoint(url)) {
                this.logger.debug(`[${requestId}] Request Body: ${JSON.stringify(body, null, 2)}`);
              }
              if (query && Object.keys(query).length > 0) {
                this.logger.debug(`[${requestId}] Query Params: ${JSON.stringify(query, null, 2)}`);
              }
              if (params && Object.keys(params).length > 0) {
                this.logger.debug(`[${requestId}] Route Params: ${JSON.stringify(params, null, 2)}`);
              }

          }
        },
        error: (error) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          const statusCode = error.status || 500;

          // Log error response with request ID (always log errors)
          this.logger.error(
            `[${requestId}] ${method} ${url} - ${statusCode} - ${duration}ms - ${error.message}`,
          );

          // Log error details (only in development)
          if (process.env.NODE_ENV !== 'production') {
            this.logger.debug(`[${requestId}] Error Details: ${JSON.stringify({
              message: error.message,
              stack: error.stack,
              status: error.status,
            }, null, 2)}`);
          }
        },
      }),
    );
  }

  /**
   * Checks if the given URL is a sensitive endpoint
   * @param url The URL to check
   * @returns True if the URL is a sensitive endpoint, false otherwise
   */
  private isSensitiveEndpoint(url: string): boolean {
    return apiEndpoints.sensitive.some(endpoint => url.includes(endpoint));
  }

  /**
   * Checks if the given URL is a health check endpoint
   * @param url The URL to check
   * @returns True if the URL is a health check endpoint, false otherwise
   */
  private isHealthCheckEndpoint(url: string): boolean {
    return apiEndpoints.healthCheck.some(endpoint => url.includes(endpoint));
  }
}
