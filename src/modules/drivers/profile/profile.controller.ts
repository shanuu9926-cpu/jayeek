import { Controller, Put, Body, UseGuards, Request, UseInterceptors, UploadedFiles, BadRequestException, Get, HttpStatus, HttpCode } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { JwtPayload } from '../../auth/strategies/jwt.strategy';
import { ProfileService } from './profile.service';
import { UpdatePersonalInfoDTO } from './dto/update-personal-info.dto';
import { SubmitDocumentsDTO } from './dto/submit-documents.dto';


// Define shapes for the uploaded file objects
interface PersonalInfoFiles {
  personalPhoto?: Express.Multer.File[];
  selfieDoc?: Express.Multer.File[];
}
interface DocumentFiles {
  drivingLicenseDoc?: Express.Multer.File[];
  vehicleRegDoc?: Express.Multer.File[];
  selfieDoc?: Express.Multer.File[];
  IdCardDoc?: Express.Multer.File[];
}

@Controller('drivers/profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  /**
   * ENDPOINT 1: For the "Personal Information" screen.
   */
  @Put('personal-info')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'personalPhoto', maxCount: 1 },
   
  ]))
  submitPersonalInfo(
    @Request() req,
    @Body() dto: UpdatePersonalInfoDTO,
    @UploadedFiles() files: PersonalInfoFiles,
  ) {
    const user = req.user as JwtPayload;
    const filesToProcess = {
        personalPhoto: files.personalPhoto?.[0],
        selfieDoc: files.selfieDoc?.[0],
    };
    return this.profileService.submitPersonalInfo(user.sub, dto, filesToProcess);
  }

 
  /**
   * ENDPOINT 2: For the "Driving License" screen.
   */
  @Put('driving-license')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'drivingLicenseDoc', maxCount: 1 },
    { name: 'vehicleRegDoc', maxCount: 1 },
    { name: 'selfieDoc', maxCount: 1 },
    { name: 'IdCardDoc', maxCount: 1 },
  ]))
  submitDocuments(
    @Request() req,
    @Body() dto: SubmitDocumentsDTO,
    @UploadedFiles() files: DocumentFiles,
  ) {
    const user = req.user as JwtPayload;
    if (!files.drivingLicenseDoc?.[0] || !files.vehicleRegDoc?.[0]  || !files.selfieDoc?.[0] || !files.IdCardDoc?.[0]) {
      throw new BadRequestException('License and vehicle registration documents are required.');
    }
    const filesToProcess = {
        drivingLicenseDoc: files.drivingLicenseDoc[0],
        vehicleRegDoc: files.vehicleRegDoc[0],
        selfieDoc: files.selfieDoc[0],
        IdCardDoc: files.IdCardDoc[0],
    };
    return this.profileService.submitDriverDocuments(user.sub, dto, filesToProcess);
  }


  @Get('/') // A common convention for fetching the current user's data
  @HttpCode(HttpStatus.OK)
  getProfile(@Request() req) {
    const user = req.user as JwtPayload;
    // user.sub contains the driver's _id from the 'drivers' collection.
    return this.profileService.getDriverProfile(user.sub);
  }
}