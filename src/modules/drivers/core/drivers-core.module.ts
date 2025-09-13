import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Driver, DriverSchema } from '@jayeekpkg/mongodb-schemas';
import { DriversCoreService } from './drivers-core.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Driver', schema: DriverSchema }]),
  ],
  providers: [DriversCoreService],
  // We MUST export the service so other modules can use it.
  exports: [DriversCoreService],
})
export class DriversCoreModule {}