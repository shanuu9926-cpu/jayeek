import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Query, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  /**
   * Generic endpoint to upload a SINGLE file.
   * Returns the database document of the uploaded file, including its unique _id.
   */
  @Post('single')
  @UseInterceptors(FileInterceptor('file')) // 'file' is the field name from the client
  uploadSingleFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10 MB
          new FileTypeValidator({ fileType: '.(png|jpeg|jpg|pdf)' }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Query('folder') folder?: string,
  ) {
    return this.uploadsService.uploadAndCreateRecord(file, folder);
  }

  // In the future, you could easily add an endpoint for multiple files like this:
  // @Post('multiple')
  // @UseInterceptors(FilesInterceptor('files[]', 10)) // Accepts up to 10 files with the key 'files[]'
  // uploadMultipleFiles(@UploadedFiles() files: Array<Express.Multer.File>) {
  //   // ... logic to loop through files and call the service
  // }
}