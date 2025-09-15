import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { messages } from '../constant';

export interface GlobalErrorResponse {
  success: false;
  message: string;
  error: string;
  statusCode: number;
  timestamp: string;
  path: string;
  details?: any;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request);
    
    // Log the error
    this.logError(exception, request, errorResponse);

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown, request: Request): GlobalErrorResponse {
    const timestamp = new Date().toISOString();
    const path = request.url;

    // Handle different types of exceptions
    if (exception instanceof HttpException) {
      return this.handleHttpException(exception, timestamp, path);
    }

    // Handle MongoDB/Mongoose errors
    if (exception && typeof exception === 'object' && 'name' in exception) {
      const error = exception as any;
      if (error.name === 'ValidationError') {
        return this.handleMongoValidationError(error, timestamp, path);
      }
      if (error.name === 'CastError') {
        return this.handleMongoCastError(error, timestamp, path);
      }
      if (error.name === 'MongoError' || error.name === 'MongoServerError') {
        return this.handleMongoError(error, timestamp, path);
      }
    }

    // Handle generic errors
    return this.handleGenericError(exception, timestamp, path);
  }

  private handleHttpException(exception: HttpException, timestamp: string, path: string): GlobalErrorResponse {
    const status = exception.getStatus();
    const message = exception.message;
    const error = exception.name;

    return {
      success: false,
      message,
      error,
      statusCode: status,
      timestamp,
      path,
    };
  }

  private handleMongoValidationError(exception: any, timestamp: string, path: string): GlobalErrorResponse {
    const errors = Object.values(exception.errors).map((err: any) => err.message);
    const message = `Validation failed: ${errors.join(', ')}`;

    return {
      success: false,
      message,
      error: 'ValidationError',
      statusCode: HttpStatus.BAD_REQUEST,
      timestamp,
      path,
      details: process.env.NODE_ENV === 'development' ? {
        errors: exception.errors,
      } : undefined,
    };
  }

  /**
   * Handles MongoDB cast errors
   * @param exception The exception to handle
   * @param timestamp The timestamp of the error
   * @param path The path of the request
   * @returns The error response
   */
  private handleMongoCastError(exception: any, timestamp: string, path: string): GlobalErrorResponse {
    return {
      success: false,
      message: messages.invalid_data_format,
      error: 'CastError',
      statusCode: HttpStatus.BAD_REQUEST,
      timestamp,
      path,
      details: process.env.NODE_ENV === 'development' ? {
        message: exception.message,
        path: exception.path,
        value: exception.value,
      } : undefined,
    };
  }

  /**
   * Handles MongoDB errors
   * @param exception The exception to handle
   * @param timestamp The timestamp of the error
   * @param path The path of the request
   * @returns The error response
   */
  private handleMongoError(exception: any, timestamp: string, path: string): GlobalErrorResponse {
    let message = messages.server_error;
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;

    // Handle duplicate key error
    if (exception.code === 11000) {
      message = messages.data_already_exists;
      statusCode = HttpStatus.CONFLICT;
      
      // Try to extract the duplicate field name for more specific error message
      const keyPattern = exception.keyPattern;
      if (keyPattern && typeof keyPattern === 'object') {
        const duplicateKey = Object.keys(keyPattern)[0];
        if (duplicateKey && messages[duplicateKey]) {
          message = messages[duplicateKey];
        }
      }
    }

    return {
      success: false,
      message,
      error: 'MongoError',
      statusCode,
      timestamp,
      path,
      details: process.env.NODE_ENV === 'development' ? {
        code: exception.code,
        message: exception.message,
        keyPattern: exception.keyPattern,
        keyValue: exception.keyValue
      } : undefined,
    };
  }

  /**
   * Handles generic errors
   * @param exception The exception to handle
   * @param timestamp The timestamp of the error
   * @param path The path of the request
   * @returns The error response
   */
  private handleGenericError(exception: unknown, timestamp: string, path: string): GlobalErrorResponse {
    const error = exception instanceof Error ? exception : new Error('Unknown error');
    
    return {
      success: false,
      message: process.env.NODE_ENV === 'production' 
        ? messages.server_error 
        : error.message,
      error: error.name || 'UnknownError',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      timestamp,
      path,
      details: process.env.NODE_ENV === 'development' ? {
        stack: error.stack,
        message: error.message,
      } : undefined,
    };
  }

  private logError(exception: unknown, request: Request, errorResponse: GlobalErrorResponse) {
    const { method, url, ip } = request;
    const { statusCode, message, error } = errorResponse;

    // Log based on error severity
    if (statusCode >= 500) {
      this.logger.error(
        `${method} ${url} - ${statusCode} - ${ip} - ${error}: ${message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else if (statusCode >= 400) {
      this.logger.warn(
        `${method} ${url} - ${statusCode} - ${ip} - ${error}: ${message}`,
      );
    } else {
      this.logger.log(
        `${method} ${url} - ${statusCode} - ${ip} - ${error}: ${message}`,
      );
    }
  }
}