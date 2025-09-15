import { IsString, IsNotEmpty, IsDateString, IsMongoId } from 'class-validator';

export class SubmitLicenseDTO {
  @IsMongoId() @IsNotEmpty() docId: string;
  @IsString() @IsNotEmpty() licenseNumber: string;
  @IsDateString() @IsNotEmpty() licenseValidity: Date;
}


