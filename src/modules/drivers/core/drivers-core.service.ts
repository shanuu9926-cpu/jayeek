
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { Driver, DriverDocument } from '@jayeekpkg/mongodb-schemas';


interface MongooseQueryOptions {
  session?: ClientSession;
}

@Injectable()
export class DriversCoreService {
  constructor(@InjectModel('Driver') private readonly driverModel: Model<DriverDocument>) {}

  /**
   * CORRECTED: The method now accepts an optional 'options' object.
   */
  async findOrCreate(
    phone: string,
    countryCode: string,
    options?: MongooseQueryOptions, // <-- ADD THIS ARGUMENT
  ): Promise<DriverDocument> {
    return this.driverModel.findOneAndUpdate(
      { phone, countryCode },
      { $setOnInsert: { phone, countryCode } },
      { upsert: true, new: true },
    ).session(options?.session || null); // <-- CHAIN THE .session() METHOD HERE
  }

  async findById(id: string, options?: MongooseQueryOptions): Promise<DriverDocument | null> {
    return this.driverModel.findById(id).session(options?.session || null).exec();
  }
}