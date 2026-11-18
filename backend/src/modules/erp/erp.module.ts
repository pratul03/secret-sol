import { Module } from '@nestjs/common';
import { AccountingModule } from './accounting';
import { InventoryModule } from './inventory';
import { LogisticsModule } from './logistics';
import { ManufacturingModule } from './manufacturing';
import { PartiesModule } from './parties';
import { PurchaseModule } from './purchase';
import { SalesModule } from './sales';

@Module({
  imports: [
    PartiesModule,
    InventoryModule,
    SalesModule,
    PurchaseModule,
    AccountingModule,
    ManufacturingModule,
    LogisticsModule,
  ],
  exports: [
    PartiesModule,
    InventoryModule,
    SalesModule,
    PurchaseModule,
    AccountingModule,
    ManufacturingModule,
    LogisticsModule,
  ],
})
export class ErpModule {}
