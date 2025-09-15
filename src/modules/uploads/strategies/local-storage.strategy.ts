import { Injectable } from '@nestjs/common';
import { IStorageStrategy, UploadResult } from './storage.strategy';
import { Express } from 'express';
import { promises as fs } from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LocalStorageStrategy implements IStorageStrategy {
  private readonly uploadPath = './public/uploads';

  constructor(private readonly configService: ConfigService) {
    fs.mkdir(this.uploadPath, { recursive: true });
  }

  async upload(file: Express.Multer.File, folder = 'common'): Promise<UploadResult> {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const fileName = `${uniqueSuffix}${extension}`;
    const finalFolder = path.join(this.uploadPath, folder);
    await fs.mkdir(finalFolder, { recursive: true });
    const filePath = path.join(finalFolder, fileName);
    await fs.writeFile(filePath, file.buffer);
    const serverUrl = this.configService.get<string>('SERVER_URL', 'http://localhost:3000');
    const publicUrlPath = path.join('uploads', folder, fileName).replace(/\\/g, '/');
    return {
      key: filePath,
      url: `${serverUrl}/${publicUrlPath}`,
    };
  }
}