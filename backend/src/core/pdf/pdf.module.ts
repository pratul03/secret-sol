import { Module } from '@nestjs/common';
import { StorageModule } from '@/core/storage';
import { PdfService } from './pdf.service';

@Module({
  imports: [StorageModule],
  providers: [PdfService],
  exports: [PdfService],
})
export class PdfModule {}
