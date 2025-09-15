import { ResponseWithMessage } from '../interceptors/response.interceptor';

export class ResponseUtil {
  /**
   * Create a response with custom message
   * @param data - The response data
   * @param message - Custom success message
   * @returns Response object with data and message
   */
  static success<T>(data: T, message?: string): ResponseWithMessage<T> {
    return {
      data,
      message,
    };
  }

  /**
   * Create a response for user registration
   */
  static userRegistered<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'User registered successfully');
  }

  /**
   * Create a response for user login
   */
  static userLoggedIn<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'User logged in successfully');
  }

  /**
   * Create a response for token refresh
   */
  static tokenRefreshed<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'Token refreshed successfully');
  }

  /**
   * Create a response for profile retrieval
   */
  static profileRetrieved<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'Profile retrieved successfully');
  }

  /**
   * Create a response for user update
   */
  static userUpdated<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'User updated successfully');
  }

  /**
   * Create a response for user deletion
   */
  static userDeleted<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'User deleted successfully');
  }

  /**
   * Create a response for password change
   */
  static passwordChanged<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'Password changed successfully');
  }

  /**
   * Create a response for email verification
   */
  static emailVerified<T>(data: T): ResponseWithMessage<T> {
    return this.success(data, 'Email verified successfully');
  }
}
