import { AppError } from './app.error';
import { HttpStatus } from '@nestjs/common';

export class UserNotFoundError extends AppError {
  constructor(userId?: string) {
    super(
      userId ? `User with ID ${userId} not found` : 'User not found',
      HttpStatus.NOT_FOUND,
      'USER_NOT_FOUND',
    );
    this.name = 'UserNotFoundError';
  }
}

export class UserAlreadyExistsError extends AppError {
  constructor(email?: string) {
    super(
      email ? `User with email ${email} already exists` : 'User already exists',
      HttpStatus.CONFLICT,
      'USER_ALREADY_EXISTS',
    );
    this.name = 'UserAlreadyExistsError';
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('Invalid email or password', HttpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS');
    this.name = 'InvalidCredentialsError';
  }
}

export class InvalidTokenError extends AppError {
  constructor(tokenType: 'access' | 'refresh' = 'access') {
    super(
      `Invalid ${tokenType} token`,
      HttpStatus.UNAUTHORIZED,
      'INVALID_TOKEN',
    );
    this.name = 'InvalidTokenError';
  }
}

export class TokenExpiredError extends AppError {
  constructor(tokenType: 'access' | 'refresh' = 'access') {
    super(
      `${tokenType} token has expired`,
      HttpStatus.UNAUTHORIZED,
      'TOKEN_EXPIRED',
    );
    this.name = 'TokenExpiredError';
  }
}

export class InsufficientPermissionsError extends AppError {
  constructor(action?: string) {
    super(
      action ? `Insufficient permissions to ${action}` : 'Insufficient permissions',
      HttpStatus.FORBIDDEN,
      'INSUFFICIENT_PERMISSIONS',
    );
    this.name = 'InsufficientPermissionsError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class ResourceNotFoundError extends AppError {
  constructor(resource: string, identifier?: string) {
    super(
      identifier ? `${resource} with identifier ${identifier} not found` : `${resource} not found`,
      HttpStatus.NOT_FOUND,
      'RESOURCE_NOT_FOUND',
    );
    this.name = 'ResourceNotFoundError';
  }
}

export class DuplicateResourceError extends AppError {
  constructor(resource: string, field?: string) {
    super(
      field ? `${resource} with this ${field} already exists` : `${resource} already exists`,
      HttpStatus.CONFLICT,
      'DUPLICATE_RESOURCE',
    );
    this.name = 'DuplicateResourceError';
  }
}

export class RateLimitExceededError extends AppError {
  constructor(limit?: number, window?: string) {
    super(
      `Rate limit exceeded${limit ? ` (${limit} requests per ${window || 'minute'})` : ''}`,
      HttpStatus.TOO_MANY_REQUESTS,
      'RATE_LIMIT_EXCEEDED',
    );
    this.name = 'RateLimitExceededError';
  }
}
