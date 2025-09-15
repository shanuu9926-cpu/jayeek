import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      status: 'ok',
      message: 'Application is running',
      timestamp: new Date().toISOString(),
    };
  }
}
