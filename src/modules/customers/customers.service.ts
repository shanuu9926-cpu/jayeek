import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { Customer, CustomerDocument } from '@jayeekpkg/mongodb-schemas';


interface MongooseQueryOptions {
  session?: ClientSession;
}

@Injectable()
export class CustomersService {
  constructor(@InjectModel('Customer') private readonly customerModel: Model<CustomerDocument>) {}

   async findOrCreate(
    phone: string,
    countryCode: string, 
    options?: MongooseQueryOptions,
  ): Promise<CustomerDocument> {
    return this.customerModel.findOneAndUpdate(
      { phone, countryCode },
      { $setOnInsert: { phone, countryCode } }, 
      { upsert: true, new: true },
    ).session(options?.session || null);
  }

  async findById(id: string, options?: MongooseQueryOptions): Promise<CustomerDocument | null> {
    return this.customerModel.findById(id).session(options?.session || null).exec();
  }
}