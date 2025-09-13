import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp, OtpDocument } from '@jayeekpkg/mongodb-schemas';

@Injectable()
export class OtpService {
  constructor(@InjectModel('Otp') private readonly otpModel: Model<OtpDocument>) {}

  async createOtp(phoneNumber: string): Promise<string> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await this.otpModel.findOneAndUpdate(
      { phoneNumber },
      { code, expiresAt, purpose: 'LOGIN' },
      { upsert: true, new: true },
    );
    return code;
  }

  async verifyOtp(phoneNumber: string, code: string): Promise<void> {
    const validOtp = await this.otpModel.findOneAndDelete({
      phoneNumber,
      code,
      expiresAt: { $gt: new Date() },
    });
    if (!validOtp) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }
  }
}