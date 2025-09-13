import { Logger } from '@nestjs/common';

export class LoggerConfig {
  static configure() {
    // Set log level based on environment
    const logLevel = process.env.LOG_LEVEL || 'debug';
    const verboseLogging = process.env.VERBOSE_LOGGING === 'true';
    
    // Configure console logging
    if (process.env.NODE_ENV === 'development') {
      if (verboseLogging) {
        Logger.overrideLogger(['log', 'error', 'warn', 'debug', 'verbose']);
      } else {
        Logger.overrideLogger(['log', 'error', 'warn']);
      }
    } else {
      Logger.overrideLogger(['log', 'error', 'warn']);
    }
  }
}
