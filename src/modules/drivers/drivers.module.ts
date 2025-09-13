import { Module } from '@nestjs/common';
import { DriversCoreModule } from './core/drivers-core.module';
import { ProfileModule } from './profile/profile.module';
// Import VehiclesModule once it's created

@Module({
  imports: [
    DriversCoreModule,
    ProfileModule,
    // VehiclesModule,
  ],
})
export class DriversModule {}