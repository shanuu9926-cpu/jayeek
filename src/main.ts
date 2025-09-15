import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import helmet from 'helmet';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { CacheControlInterceptor } from './common/interceptors/cache-control.interceptor';
import { PerformanceMetricsInterceptor } from './common/interceptors/performance-metrics.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggerConfig } from './common/config/logger.config';
import { appConfig, appBanner } from './common/constant';

async function bootstrap() {
  console.log(appBanner.startMessage);
  
  // Configure logger
  LoggerConfig.configure();
  
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.enableCors();

  // Global interceptors
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new ResponseInterceptor());
  
  // Register cache control and performance metrics interceptors
  const reflector = new Reflector();
  app.useGlobalInterceptors(new CacheControlInterceptor(reflector));
  app.useGlobalInterceptors(new PerformanceMetricsInterceptor());

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  const port = process.env.PORT || appConfig.port;
  await app.listen(port);
  
  // Startup banner
  console.log('\n' + appBanner.separator);
  console.log(appBanner.successMessage);
  console.log(appBanner.separator);
  console.log(` Server running on: http://localhost:${port}`);

  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(appBanner.separator + '\n');
}
bootstrap();
