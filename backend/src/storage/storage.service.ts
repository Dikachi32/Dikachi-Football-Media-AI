import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

export type StorageFolder =
  | 'posters'
  | 'thumbnails'
  | 'voiceovers'
  | 'videos'
  | 'reports'
  | 'zips'
  | 'avatars';

@Injectable()
export class StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.get<string>(
      'CLOUDFLARE_R2_BUCKET',
      'dikachi-football-media-ai'
    );
    this.publicUrl = this.configService.get<string>(
      'CLOUDFLARE_R2_PUBLIC_URL',
      ''
    );

    this.client = new S3Client({
      region: 'auto',
      endpoint: this.configService.get<string>('CLOUDFLARE_R2_ENDPOINT'),
      credentials: {
        accessKeyId: this.configService.get<string>('CLOUDFLARE_R2_ACCESS_KEY', ''),
        secretAccessKey: this.configService.get<string>(
          'CLOUDFLARE_R2_SECRET_KEY',
          ''
        ),
      },
    });
  }

  async uploadFile(
    buffer: Buffer,
    mimeType: string,
    folder: StorageFolder,
    filename?: string
  ): Promise<string> {
    const ext = mimeType.split('/')[1] || 'bin';
    const key = `${folder}/${filename || uuidv4()}.${ext}`;

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
        })
      );

      return `${this.publicUrl}/${key}`;
    } catch (error) {
      this.logger.error(`Failed to upload file to R2: ${key}`, error);
      throw error;
    }
  }

  async uploadFromUrl(
    url: string,
    folder: StorageFolder,
    filename?: string
  ): Promise<string> {
    const response = await fetch(url);
    const buffer = Buffer.from(await response.arrayBuffer());
    const contentType = response.headers.get('content-type') || 'image/png';
    return this.uploadFile(buffer, contentType, folder, filename);
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const key = fileUrl.replace(`${this.publicUrl}/`, '');
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key })
      );
    } catch (error) {
      this.logger.error(`Failed to delete file: ${fileUrl}`, error);
      throw error;
    }
  }

  async getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn });
  }
}