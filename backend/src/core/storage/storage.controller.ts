import { BadRequestException, Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompanyId } from '@/core/common/decorators';
import { RequestUploadUrlDto } from './dto/upload-url.dto';
import { StorageService } from './storage.service';

@ApiTags('Core - Storage')
@ApiBearerAuth()
@Controller('api/v1/storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload-url')
  @ApiOperation({ summary: 'Request a presigned S3 upload URL for direct client-to-S3 upload' })
  async getUploadUrl(@CompanyId() companyId: string, @Body() dto: RequestUploadUrlDto) {
    if (!this.storageService.isConfigured()) {
      throw new BadRequestException('S3 storage service is not configured');
    }

    return this.storageService.getPresignedUploadUrl(
      companyId,
      dto.filename,
      dto.contentType,
      dto.folder,
      dto.expiresIn,
    );
  }

  @Get('download-url')
  @ApiOperation({ summary: 'Request a temporary signed download URL for private files' })
  async getDownloadUrl(@Query('fileKey') fileKey: string) {
    if (!this.storageService.isConfigured()) {
      throw new BadRequestException('S3 storage service is not configured');
    }

    if (!fileKey) {
      throw new BadRequestException('fileKey query parameter is required');
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(fileKey);
    return { downloadUrl };
  }
}
