import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client | null = null;
  private readonly bucket: string | undefined;
  private readonly region: string | undefined;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.get<string>('s3.bucket');
    this.region = this.configService.get<string>('s3.region') || 'ap-southeast-2';
    const accessKeyId = this.configService.get<string>('s3.accessKey');
    const secretAccessKey = this.configService.get<string>('s3.secretKey');

    if (this.bucket && accessKeyId && secretAccessKey) {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.logger.log(`S3 Storage configured with bucket: ${this.bucket} (${this.region})`);
    } else {
      this.logger.warn(
        'S3 Storage is not fully configured. File upload features will be disabled.',
      );
    }
  }

  isConfigured(): boolean {
    return this.s3Client !== null && !!this.bucket;
  }

  /**
   * Generate a presigned S3 PUT URL for direct client-to-S3 upload
   */
  async getPresignedUploadUrl(
    companyId: string,
    filename: string,
    contentType: string,
    folder = 'documents',
    expiresIn = 900,
  ): Promise<{ uploadUrl: string; fileKey: string; publicUrl: string }> {
    if (!this.s3Client || !this.bucket) {
      throw new Error('S3 Storage is not configured on this server');
    }

    const timestamp = Date.now();
    const cleanFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileKey = `${companyId}/${folder}/${timestamp}-${cleanFilename}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
    const publicUrl = `https://${this.bucket}.s3.${this.region}.amazonaws.com/${fileKey}`;

    return {
      uploadUrl,
      fileKey,
      publicUrl,
    };
  }

  /**
   * Generate a presigned S3 GET URL for secure downloading/viewing private files
   */
  async getPresignedDownloadUrl(fileKey: string, expiresIn = 3600): Promise<string> {
    if (!this.s3Client || !this.bucket) {
      throw new Error('S3 Storage is not configured on this server');
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
    });

    return getSignedUrl(this.s3Client, command, { expiresIn });
  }

  /**
   * Delete an object from S3
   */
  async deleteObject(fileKey: string): Promise<void> {
    if (!this.s3Client || !this.bucket) {
      return;
    }

    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: fileKey,
    });

    await this.s3Client.send(command);
  }
}
