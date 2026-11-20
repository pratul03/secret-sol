import { Module, OnModuleInit } from '@nestjs/common';
import { PrismaModule, PrismaService } from '@/core/prisma';
import { RbacModule } from '../rbac/rbac.module';
import { CompanyModule } from '../company/company.module';
import { AskRegistry } from './ask.registry';
import { AskService } from './ask.service';
import { AskController } from './ask.controller';
import { createStarterIntents } from './ask.intents';

@Module({
  imports: [PrismaModule, RbacModule, CompanyModule],
  controllers: [AskController],
  providers: [AskRegistry, AskService],
  exports: [AskRegistry, AskService],
})
export class AskModule implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: AskRegistry,
  ) {}

  onModuleInit() {
    const starterIntents = createStarterIntents(this.prisma);
    for (const intent of starterIntents) {
      this.registry.registerIntent(intent);
    }
  }
}
