import { IsString, IsNotEmpty, IsDateString, IsEnum } from 'class-validator';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export class UpdatePersonalInfoDTO {
  @IsString() @IsNotEmpty() firstName: string;
  @IsString() @IsNotEmpty() lastName: string;
  @IsDateString() @IsNotEmpty() dob: Date;
  @IsEnum(Gender) @IsNotEmpty() gender: Gender;
  @IsString() @IsNotEmpty() emergencyNumber: string;
}