import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DocumentFile, DocumentFileSchema } from '@jayeekpkg/mongodb-schemas';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';
import { LocalStorageStrategy } from './strategies/local-storage.strategy';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: 'DocumentFile', schema: DocumentFileSchema },
    ]),
  ],
  controllers: [UploadsController],
  providers: [
    UploadsService,
    { provide: 'IStorageStrategy', useClass: LocalStorageStrategy },
  ],
  exports: [UploadsService],
})
export class UploadsModule {}

