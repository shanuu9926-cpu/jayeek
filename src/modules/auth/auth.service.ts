
import { Injectable, UnauthorizedException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from './strategies/jwt.strategy';
import { Driver, Customer } from '@jayeekpkg/mongodb-schemas';
import { OtpService } from 'src/otp/otp.service';
import { UserLinksService } from '../users/user-links.service';
import { CustomersService } from '../customers/customers.service';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { SelectRoleDto, UserRole } from './dto/select-role.dto';
import { messages } from '../../common/constant';
import { DriversCoreService } from '../drivers/core/drivers-core.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly otpService: OtpService,
    private readonly userLinksService: UserLinksService,
    private readonly driversCoreService: DriversCoreService,
    private readonly customersService: CustomersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async requestOtp(dto: RequestOtpDto): Promise<{ message: string }> {
    const code = await this.otpService.createOtp(dto.phoneNumber);
    console.log(`[AuthService] Sending OTP ${code} to ${dto.phoneNumber}`);
    return { message: messages.otp_sent_successfully };
  }

 

  async verifyOtp(dto: VerifyOtpDto): Promise<{ token: string }> {
    await this.otpService.verifyOtp(dto.phoneNumber, dto.code);
    const userLink = await this.userLinksService.findOrCreate(dto.phoneNumber, dto.countryCode);
    const payload: JwtPayload = {
      sub: userLink._id.toHexString(),
      phoneNumber: userLink.phoneNumber,
      status: 'PENDING_ROLE_SELECTION',
    };
    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '15m',
    });
    return { token };
  }

  async selectRole(
    pendingUser: JwtPayload,
    dto: SelectRoleDto,
  ): Promise<{ token: string; user: Driver | Customer }> {
    // 1. Start a new session for the transaction.
    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      
      const userLink = await this.userLinksService.findById(pendingUser.sub, { session });
      if (!userLink) {
        throw new NotFoundException(messages.user_not_found_please_verify_otp);
      }
      if (pendingUser.status !== 'PENDING_ROLE_SELECTION') {
         throw new UnauthorizedException(messages.pending_token_invalid);
      }

      let finalToken: string;
      let user: Driver | Customer;
      let newPayload: JwtPayload;

      if (dto.role === UserRole.DRIVER) {
        // 2a. Create the driver WITHIN the transaction.
        const driver = await this.driversCoreService.findOrCreate(
          userLink.phoneNumber,
          userLink.countryCode,
          { session }, 
        );
        
        // 2b. Update the link WITHIN the transaction.
        await this.userLinksService.updateWithDriverId(userLink._id, driver._id, { session });
        
        newPayload = {
          sub: driver._id.toHexString(),
          phoneNumber: driver.phone,
          status: 'ACTIVE',
          userType: UserRole.DRIVER,
        };
        user = driver;

      } else { // Role is CUSTOMER
        // 2a. Create the customer WITHIN the transaction.
        const customer = await this.customersService.findOrCreate(
          userLink.phoneNumber,
          userLink.countryCode,
          { session }, // Pass the session to the service method
        );
        // 2b. Update the link WITHIN the transaction.
        await this.userLinksService.updateWithCustomerId(userLink._id, customer._id, { session });
        newPayload = {
          sub: customer._id.toHexString(),
          phoneNumber: customer.phone,
          status: 'ACTIVE',
          userType: UserRole.CUSTOMER,
        };
        user = customer;
      }

      finalToken = await this.jwtService.signAsync(newPayload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: '30d',
      });
      
      // 3. If all operations succeeded, commit the transaction.
      await session.commitTransaction();

      return { token: finalToken, user };

    } catch (error) {
      // 4. If ANY error occurred at any point, abort the transaction.
      // This will undo all the database changes made inside this 'try' block.
      await session.abortTransaction();
      throw new InternalServerErrorException(messages.role_selection_failed);
      
    } finally {
      // 5. Always end the session, whether the transaction succeeded or failed.
      session.endSession();
    }
  }
}