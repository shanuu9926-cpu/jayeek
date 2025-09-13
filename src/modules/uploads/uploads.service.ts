import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { IStorageStrategy } from './strategies/storage.strategy';
import { DocumentFile, DocumentFileDocument } from '@jayeekpkg/mongodb-schemas';
import type { Express } from 'express';
@Injectable()
export class UploadsService {
constructor(
@Inject('IStorageStrategy') private readonly storageStrategy: IStorageStrategy,
@InjectModel('DocumentFile') private readonly documentFileModel: Model<DocumentFileDocument>,
) {}

async uploadAndCreateRecord(file: Express.Multer.File, folder = 'common'): Promise<DocumentFileDocument> {
const uploadResult = await this.storageStrategy.upload(file, folder);
const newDoc = new this.documentFileModel({
fileName: file.originalname,
fileSize: file.size,
fileType: file.mimetype,
key: uploadResult.key,
url: uploadResult.url,
extension: file.originalname.split('.').pop()?.toLowerCase(),
});
return newDoc.save();
}
}