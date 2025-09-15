import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { messages } from '../constant';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  path: string;
}

export interface ResponseWithMessage<T> {
  data: T;
  message?: string;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest();
    const path = request.url;
    const timestamp = new Date().toISOString();

    return next.handle().pipe(
      map((response) => {
        // Check if response has a custom message
        let message = messages.request_success;
        let data = response;

        // If response is an object with data and message properties
        if (response && typeof response === 'object' && 'data' in response) {
          const responseWithMessage = response as ResponseWithMessage<T>;
          data = responseWithMessage.data;
          message = responseWithMessage.message || message;
        }

        return {
          success: true,
          message,
          data,
          timestamp,
          path,
        };
      }),
    );
  }
}
