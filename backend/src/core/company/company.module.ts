import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PrismaModule } from '../prisma';
import { CompanyContextService } from './company-context.service';
import { CompanyContextMiddleware } from './company-context.middleware';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [CompanyController],
  providers: [CompanyContextService, CompanyService],
  exports: [CompanyContextService, CompanyService],
})
export class CompanyModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CompanyContextMiddleware).forRoutes('*');
  }
}
