import { IsNotEmpty, IsString, IsPhoneNumber, Length } from 'class-validator';
export class VerifyOtpDto {
  @IsPhoneNumber() @IsNotEmpty() phoneNumber: string;
  @IsString() @IsNotEmpty() countryCode: string;
  @Length(6, 6) @IsString() @IsNotEmpty() code: string;
}