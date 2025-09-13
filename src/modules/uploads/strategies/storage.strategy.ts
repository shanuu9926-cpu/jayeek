import { Express } from 'express';

export interface UploadResult {
  key: string;
  url: string;
}

export interface IStorageStrategy {
  upload(file: Express.Multer.File, folder?: string): Promise<UploadResult>;
}