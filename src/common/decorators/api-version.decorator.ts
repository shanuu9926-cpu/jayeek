import { SetMetadata } from '@nestjs/common';

export const API_VERSION = 'API_VERSION';

/**
 * Decorator to specify API version for a controller or endpoint
 * @param version API version (e.g., '1', '2')
 */
export const ApiVersion = (version: string) => SetMetadata(API_VERSION, version);