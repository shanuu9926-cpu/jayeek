import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DriverService, DriverServiceDocument } from '@jayeekpkg/mongodb-schemas';

// Define the interfaces for your JWT and the enriched user object
export interface ServiceInfo {
  status: string;
  key: string;
  name: string;
}

export interface JwtPayload {
  sub: string;
  phoneNumber: string;
  status: 'PENDING_ROLE_SELECTION' | 'ACTIVE';
  userType?: 'DRIVER' | 'CUSTOMER';
}

export interface AuthenticatedUser extends JwtPayload {
  serviceInfo?: ServiceInfo;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel('DriverService') private readonly driverServiceModel: Model<DriverServiceDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (payload.userType === 'DRIVER') {
      const serviceLink = await this.driverServiceModel
        .findOne({ driverId: payload.sub })
        .populate('serviceId')
        .lean();

      if (serviceLink && serviceLink.serviceId) {
        const service = serviceLink.serviceId as any;
        const serviceInfo: ServiceInfo = {
          status: serviceLink.status,
          key: service.key,
          name: service.name,
        };
        return { ...payload, serviceInfo };
      }
    }
    return payload;
  }
}