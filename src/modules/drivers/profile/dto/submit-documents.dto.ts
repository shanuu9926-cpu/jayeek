import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class SubmitDocumentsDTO {
  @IsString() @IsNotEmpty() licenseNumber: string;
  @IsDateString() @IsNotEmpty() licenseValidity: Date;
  @IsString() @IsNotEmpty() vehicleRegistrationNumber: string;
}