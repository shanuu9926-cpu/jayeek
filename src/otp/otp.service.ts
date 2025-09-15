import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp, OtpDocument } from '@jayeekpkg/mongodb-schemas';
import { appConfig, messages } from '../common/constant';

@Injectable()
export class OtpService {
  constructor(@InjectModel('Otp') private readonly otpModel: Model<OtpDocument>) {}

  /**
   * Creates a new OTP for the given phone number
   * @param phoneNumber The phone number to create OTP for
   * @returns The generated OTP code
   */
  async createOtp(phoneNumber: string): Promise<string> {
    // Generate a random OTP code based on the configured length
    const min = Math.pow(10, appConfig.otpLength - 1);
    const max = Math.pow(10, appConfig.otpLength) - 1;
    const code = Math.floor(min + Math.random() * (max - min + 1)).toString();
    
    // Calculate expiration time based on the configured minutes
    const expiresAt = new Date(Date.now() + appConfig.otpExpirationMinutes * 60 * 1000);
    
    await this.otpModel.findOneAndUpdate(
      { phoneNumber },
      { code, expiresAt, purpose: 'LOGIN' },
      { upsert: true, new: true },
    );
    return code;
  }

  /**
   * Verifies an OTP for the given phone number
   * @param phoneNumber The phone number to verify OTP for
   * @param code The OTP code to verify
   * @throws UnauthorizedException if OTP is invalid or expired
   */
  async verifyOtp(phoneNumber: string, code: string): Promise<void> {
    const validOtp = await this.otpModel.findOneAndDelete({
      phoneNumber,
      code,
      expiresAt: { $gt: new Date() },
    });
    if (!validOtp) {
      throw new UnauthorizedException(messages.invalid_or_expired_otp);
    }
  }
}