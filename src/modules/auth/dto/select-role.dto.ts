import { IsNotEmpty, IsEnum } from 'class-validator';
export enum UserRole { CUSTOMER = 'CUSTOMER', DRIVER = 'DRIVER' }
export class SelectRoleDto {
  @IsEnum(UserRole) @IsNotEmpty() role: UserRole;
}