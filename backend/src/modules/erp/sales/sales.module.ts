import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { CreditNotesController } from './credit-notes.controller';
import { DeliveryNotesController } from './delivery-notes.controller';
import { PaymentsController } from './payments.controller';
import { QuotationsController } from './quotations.controller';
import { SalesInvoicesController } from './sales-invoices.controller';
import { SalesOrdersController } from './sales-orders.controller';
import { SalesRepository } from './sales.repository';
import { SalesService } from './sales.service';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [
    SalesOrdersController,
    SalesInvoicesController,
    PaymentsController,
    QuotationsController,
    DeliveryNotesController,
    CreditNotesController,
  ],
  providers: [SalesService, SalesRepository],
  exports: [SalesService, SalesRepository],
})
export class SalesModule {}
