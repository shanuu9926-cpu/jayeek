import { HttpException, HttpStatus } from '@nestjs/common';

export class AppError extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    public readonly code?: string,
    public readonly details?: any,
  ) {
    super(message, statusCode);
    this.name = 'AppError';
  }

  static badRequest(message: string, details?: any): AppError {
    return new AppError(message, HttpStatus.BAD_REQUEST, 'BAD_REQUEST', details);
  }

  static unauthorized(message: string = 'Unauthorized'): AppError {
    return new AppError(message, HttpStatus.UNAUTHORIZED, 'UNAUTHORIZED');
  }

  static forbidden(message: string = 'Forbidden'): AppError {
    return new AppError(message, HttpStatus.FORBIDDEN, 'FORBIDDEN');
  }

  static notFound(message: string = 'Resource not found'): AppError {
    return new AppError(message, HttpStatus.NOT_FOUND, 'NOT_FOUND');
  }

  static conflict(message: string): AppError {
    return new AppError(message, HttpStatus.CONFLICT, 'CONFLICT');
  }

  static unprocessableEntity(message: string, details?: any): AppError {
    return new AppError(message, HttpStatus.UNPROCESSABLE_ENTITY, 'UNPROCESSABLE_ENTITY', details);
  }

  static tooManyRequests(message: string = 'Too many requests'): AppError {
    return new AppError(message, HttpStatus.TOO_MANY_REQUESTS, 'TOO_MANY_REQUESTS');
  }

  static internalServerError(message: string = 'Internal server error'): AppError {
    return new AppError(message, HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
  }

  static serviceUnavailable(message: string = 'Service unavailable'): AppError {
    return new AppError(message, HttpStatus.SERVICE_UNAVAILABLE, 'SERVICE_UNAVAILABLE');
  }
}
