import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { API_VERSION } from '../decorators/api-version.decorator';

@Injectable()
export class ApiVersionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredVersion = this.reflector.get<string>(
      API_VERSION,
      context.getHandler(),
    ) || this.reflector.get<string>(API_VERSION, context.getClass());

    if (!requiredVersion) {
      return true; // No version requirement
    }

    const request = context.switchToHttp().getRequest();
    const requestVersion = this.extractVersionFromRequest(request);

    return requestVersion === requiredVersion;
  }

  private extractVersionFromRequest(request: any): string {
    // Extract version from URL path: /v1/resource
    const versionMatch = request.path.match(/\/v(\d+)\//i);
    if (versionMatch && versionMatch[1]) {
      return versionMatch[1];
    }

    // Extract version from Accept header: application/vnd.api.v1+json
    const acceptHeader = request.headers['accept'];
    if (acceptHeader) {
      const acceptMatch = acceptHeader.match(/application\/vnd\.api\.v(\d+)\+json/i);
      if (acceptMatch && acceptMatch[1]) {
        return acceptMatch[1];
      }
    }

    // Extract version from custom header: X-API-Version: 1
    const versionHeader = request.headers['x-api-version'];
    if (versionHeader) {
      return versionHeader;
    }

    return '1'; // Default to version 1
  }
}