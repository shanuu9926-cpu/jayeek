import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Types } from 'mongoose';
import { UserLink, UserLinkDocument } from '@jayeekpkg/mongodb-schemas';


interface MongooseQueryOptions {
  session?: ClientSession;
}

@Injectable()
export class UserLinksService {
  constructor(@InjectModel('UserLink') private readonly userLinkModel: Model<UserLinkDocument>) {}

  async findOrCreate(
    phoneNumber: string,
    countryCode: string,
    options?: MongooseQueryOptions, 
  ): Promise<UserLinkDocument> {
    return this.userLinkModel.findOneAndUpdate(
      { phoneNumber, countryCode },
      { $setOnInsert: { phoneNumber, countryCode } },
      { upsert: true, new: true },
    ).session(options?.session || null); 
  }

  async findById(
    id: string | Types.ObjectId,
    options?: MongooseQueryOptions, 
  ): Promise<UserLinkDocument | null> {
    return this.userLinkModel.findById(id).session(options?.session || null).exec();
  }

  async updateWithDriverId(
    userLinkId: string | Types.ObjectId,
    driverId: Types.ObjectId,
    options?: MongooseQueryOptions, 
  ): Promise<void> {
    await this.userLinkModel.updateOne(
      { _id: userLinkId },
      { $set: { driverId } },
    ).session(options?.session || null); 
  }

  
  async updateWithCustomerId(
    userLinkId: string | Types.ObjectId,
    customerId: Types.ObjectId,
    options?: MongooseQueryOptions, 
  ): Promise<void> {
    await this.userLinkModel.updateOne(
      { _id: userLinkId },
      { $set: { customerId } },
    ).session(options?.session || null); 
  }
}