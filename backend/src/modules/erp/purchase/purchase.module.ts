import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { DebitNotesController } from './debit-notes.controller';
import { GoodsReceiptController } from './goods-receipt.controller';
import { PurchaseOrdersController } from './purchase-orders.controller';
import { PurchaseRepository } from './purchase.repository';
import { PurchaseService } from './purchase.service';
import { VendorBillsController } from './vendor-bills.controller';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [
    PurchaseOrdersController,
    GoodsReceiptController,
    VendorBillsController,
    DebitNotesController,
  ],
  providers: [PurchaseService, PurchaseRepository],
  exports: [PurchaseService, PurchaseRepository],
})
export class PurchaseModule {}
