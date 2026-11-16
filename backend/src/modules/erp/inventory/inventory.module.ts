import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { InventoryRepository } from './inventory.repository';
import { InventoryService } from './inventory.service';
import { ProductsController } from './products.controller';
import { StockController } from './stock.controller';
import { WarehousesController } from './warehouses.controller';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [ProductsController, WarehousesController, StockController],
  providers: [InventoryService, InventoryRepository],
  exports: [InventoryService, InventoryRepository],
})
export class InventoryModule {}
