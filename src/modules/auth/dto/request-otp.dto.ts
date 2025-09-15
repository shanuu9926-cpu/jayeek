import { IsNotEmpty, IsString, IsPhoneNumber } from 'class-validator';
export class RequestOtpDto {
  @IsPhoneNumber() @IsNotEmpty() phoneNumber: string;
  @IsString() @IsNotEmpty() countryCode: string;
}