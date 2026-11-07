import { Global, Module } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { RbacRepository } from './rbac.repository';
import { RbacController } from './rbac.controller';
import { JwtAuthGuard, PermissionGuard, FeatureGuard } from './guards';

@Global()
@Module({
  controllers: [RbacController],
  providers: [RbacService, RbacRepository, JwtAuthGuard, PermissionGuard, FeatureGuard],
  exports: [RbacService, RbacRepository, JwtAuthGuard, PermissionGuard, FeatureGuard],
})
export class RbacModule {}
