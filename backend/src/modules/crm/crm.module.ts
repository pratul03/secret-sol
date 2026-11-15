import { Module } from '@nestjs/common';
import { ActivitiesModule } from './activities';
import { ContactsModule } from './contacts';
import { ContractsModule } from './contracts';
import { DealsModule } from './deals';
import { LeadsModule } from './leads';

@Module({
  imports: [LeadsModule, ContactsModule, DealsModule, ActivitiesModule, ContractsModule],
  exports: [LeadsModule, ContactsModule, DealsModule, ActivitiesModule, ContractsModule],
})
export class CrmModule {}
