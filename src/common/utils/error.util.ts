import { AppError } from '../errors/app.error';
import { 
  UserNotFoundError, 
  UserAlreadyExistsError, 
  InvalidCredentialsError,
  InvalidTokenError,
  TokenExpiredError,
  InsufficientPermissionsError,
  ValidationError,
  ResourceNotFoundError,
  DuplicateResourceError,
  RateLimitExceededError,
} from '../errors/business.errors';

export class ErrorUtil {
  // User-related errors
  static userNotFound(userId?: string): UserNotFoundError {
    return new UserNotFoundError(userId);
  }

  static userAlreadyExists(email?: string): UserAlreadyExistsError {
    return new UserAlreadyExistsError(email);
  }

  static invalidCredentials(): InvalidCredentialsError {
    return new InvalidCredentialsError();
  }

  static invalidToken(tokenType: 'access' | 'refresh' = 'access'): InvalidTokenError {
    return new InvalidTokenError(tokenType);
  }

  static tokenExpired(tokenType: 'access' | 'refresh' = 'access'): TokenExpiredError {
    return new TokenExpiredError(tokenType);
  }

  static insufficientPermissions(action?: string): InsufficientPermissionsError {
    return new InsufficientPermissionsError(action);
  }

  // Generic errors
  static validation(message: string, details?: any): ValidationError {
    return new ValidationError(message, details);
  }

  static resourceNotFound(resource: string, identifier?: string): ResourceNotFoundError {
    return new ResourceNotFoundError(resource, identifier);
  }

  static duplicateResource(resource: string, field?: string): DuplicateResourceError {
    return new DuplicateResourceError(resource, field);
  }

  static rateLimitExceeded(limit?: number, window?: string): RateLimitExceededError {
    return new RateLimitExceededError(limit, window);
  }

  // HTTP status errors
  static badRequest(message: string, details?: any): AppError {
    return AppError.badRequest(message, details);
  }

  static unauthorized(message: string = 'Unauthorized'): AppError {
    return AppError.unauthorized(message);
  }

  static forbidden(message: string = 'Forbidden'): AppError {
    return AppError.forbidden(message);
  }

  static notFound(message: string = 'Resource not found'): AppError {
    return AppError.notFound(message);
  }

  static conflict(message: string): AppError {
    return AppError.conflict(message);
  }

  static unprocessableEntity(message: string, details?: any): AppError {
    return AppError.unprocessableEntity(message, details);
  }

  static tooManyRequests(message: string = 'Too many requests'): AppError {
    return AppError.tooManyRequests(message);
  }

  static internalServerError(message: string = 'Internal server error'): AppError {
    return AppError.internalServerError(message);
  }

  static serviceUnavailable(message: string = 'Service unavailable'): AppError {
    return AppError.serviceUnavailable(message);
  }
}
