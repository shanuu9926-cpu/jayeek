import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';

import { Model, Types , Connection } from 'mongoose';
import {
  PersonalInformation, PersonalInformationDocument,
  DriverLicenseDetails, DriverLicenseDetailsDocument,
  DriverRegistrationDetails, DriverRegistrationDetailsDocument,
  DriverDocumentLink, DriverDocumentLinkDocument, DriverDocType,
} from '@jayeekpkg/mongodb-schemas';
import { UploadsService } from '../../uploads/uploads.service';
import { UpdatePersonalInfoDTO } from './dto/update-personal-info.dto';
import { SubmitDocumentsDTO } from './dto/submit-documents.dto';
import type { Express } from 'express';


interface PersonalInfoFiles {
  personalPhoto?: Express.Multer.File;
 
}


interface DocumentFiles {
  drivingLicenseDoc: Express.Multer.File;
  vehicleRegDoc: Express.Multer.File;
  selfieDoc: Express.Multer.File;
  IdCardDoc: Express.Multer.File;
}

@Injectable()
export class ProfileService {
  constructor(
    private readonly uploadsService: UploadsService,
    @InjectModel('PersonalInformation') private readonly personalInfoModel: Model<PersonalInformationDocument>,
    @InjectModel('DriverLicenseDetails') private readonly licenseModel: Model<DriverLicenseDetailsDocument>,
    @InjectModel('DriverRegistrationDetails') private readonly registrationModel: Model<DriverRegistrationDetailsDocument>,
    @InjectModel('DriverDocumentLink') private readonly docLinkModel: Model<DriverDocumentLinkDocument>,
    @InjectModel('DriverService') private readonly driverServiceModel: Model<DriverServiceDocument>,

    @InjectConnection() private readonly connection: Connection,
  ) {}

  /**
   * METHOD 1: Handles the submission of the "Personal Information" screen.
   */
  async submitPersonalInfo(driverId: string, dto: UpdatePersonalInfoDTO, files: PersonalInfoFiles): Promise<PersonalInformation> {
    const driverObjectId = new Types.ObjectId(driverId);
     const { serviceId, ...personalInfoDto } = dto;

        const session = await this.connection.startSession();
        session.startTransaction();
     try {
      
       const folder = `drivers/${driverId}/profile`;
       let personalPictureUrl: string | undefined;
       
       if (files.personalPhoto) {
         const record = await this.uploadsService.uploadAndCreateRecord(files.personalPhoto, folder);
         personalPictureUrl = record.url;
         await this.docLinkModel.findOneAndUpdate({ driverId: driverObjectId, docType: DriverDocType.PERSONAL_PHOTO }, { docId: record._id }, { upsert: true });
       }
       
       return this.personalInfoModel.findOneAndUpdate(
         { driverId: driverObjectId },
         {
           driverId: driverObjectId, ...dto,
           ...(personalPictureUrl && { personalPictureUrl }),
         },
         { upsert: true, new: true },
       );

        await this.driverServiceModel.findOneAndUpdate(
        { driverId: driverObjectId }, // Filter by driverId
        { driverId: driverObjectId, serviceId: new Types.ObjectId(serviceId) }, // Set the serviceId
        { upsert: true, session } // Create if not found
      );
     } catch (error) {
       await session.abortTransaction();
      throw new InternalServerErrorException('Could not submit personal information.', error.message);
      
     }finally {
      session.endSession();
    }
  }

  /**
   * METHOD 2: Handles the submission of the "Driving License" screen.
   */

  async submitDriverDocuments(driverId: string, dto: SubmitDocumentsDTO, files: DocumentFiles): Promise<{ success: boolean }> {
    const driverObjectId = new Types.ObjectId(driverId);
    const folder = `drivers/${driverId}/legal`;

    // Step 1: Upload files in parallel.
    const [licenseDocRecord, regDocRecord , selfieDocUrlRoc , IdCardDocRec] = await Promise.all([
      this.uploadsService.uploadAndCreateRecord(files.drivingLicenseDoc, folder),
      this.uploadsService.uploadAndCreateRecord(files.vehicleRegDoc, folder),
      this.uploadsService.uploadAndCreateRecord(files.selfieDoc, folder),
      this.uploadsService.uploadAndCreateRecord(files.IdCardDoc, folder),
    ]);

    // Step 2: Save all business data in parallel.
    await Promise.all([
      this.licenseModel.findOneAndUpdate({ driverId: driverObjectId }, {
        driverId: driverObjectId, docId: licenseDocRecord._id, licenseNumber: dto.licenseNumber, licenseValidity: dto.licenseValidity,
      }, { upsert: true }),
      this.registrationModel.findOneAndUpdate({ driverId: driverObjectId }, {
        driverId: driverObjectId, docId: regDocRecord._id, registrationNumber: dto.vehicleRegistrationNumber,
      }, { upsert: true }),
      this.docLinkModel.findOneAndUpdate({ driverId: driverObjectId, docType: DriverDocType.DRIVING_LICENSE }, { docId: licenseDocRecord._id }, { upsert: true }),
       this.docLinkModel.findOneAndUpdate({ driverId: driverObjectId, docType: DriverDocType.ID_CARD }, { docId: IdCardDocRec._id }, { upsert: true }),
        this.docLinkModel.findOneAndUpdate({ driverId: driverObjectId, docType: DriverDocType.SELFIE_WITH_ID }, { docId: selfieDocUrlRoc._id }, { upsert: true }),
      this.docLinkModel.findOneAndUpdate({ driverId: driverObjectId, docType: DriverDocType.VEHICLE_REGISTRATION }, { docId: regDocRecord._id }, { upsert: true }),
    ]);

    return { success: true };
  }

  async getDriverProfile(driverId: string): Promise<any> {
    const driverObjectId = new Types.ObjectId(driverId);

    
    const [
      personalInfo,
      licenseDetails,
      registrationDetails,
      linkedDocuments, // We'll get all linked documents,
       selectedService,
    ] = await Promise.all([
      this.personalInfoModel.findOne({ driverId: driverObjectId }).lean(),
      this.licenseModel.findOne({ driverId: driverObjectId }).populate('docId').lean(),
      this.registrationModel.findOne({ driverId: driverObjectId }).populate('docId').lean(),
      this.docLinkModel.find({ driverId: driverObjectId }).populate('docId').lean(),
            this.driverServiceModel.findOne({ driverId: driverObjectId }).populate('serviceId').lean(),
    ]);
    
    if (!personalInfo) {
      return { message: "Driver profile is incomplete." };
    }

    
    return {
      personalInfo,
      licenseDetails,
      registrationDetails,
      documents: linkedDocuments, 
      selectedService 
    };
  }
}