import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
PersonalInformation, PersonalInformationSchema,
DriverLicenseDetails, DriverLicenseDetailsSchema,
DriverRegistrationDetails, DriverRegistrationDetailsSchema,
DriverDocumentLink, DriverDocumentSchema,
} from '@jayeekpkg/mongodb-schemas';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { UploadsModule } from '../../uploads/uploads.module'; // <-- Critical import
@Module({
imports: [
UploadsModule, // Make UploadsService available for injection
MongooseModule.forFeature([
{ name: 'PersonalInformation', schema: PersonalInformationSchema },
{ name: 'DriverLicenseDetails', schema: DriverLicenseDetailsSchema },
{ name: 'DriverRegistrationDetails', schema: DriverRegistrationDetailsSchema },
{ name: 'DriverDocumentLink', schema: DriverDocumentSchema },
  { name: 'DriverService', schema: DriverServiceSchema },
      { name: 'Service', schema: ServiceSchema }, 
]),
],
controllers: [ProfileController],
providers: [ProfileService],
})
export class ProfileModule {}