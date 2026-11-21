import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { FEATURE_KEY } from '@/core/common/decorators/require-feature.decorator';
import { IS_PUBLIC_KEY } from '@/core/common/decorators/public.decorator';
import { PrismaService } from '@/core/prisma/prisma.service';

@Injectable()
export class FeatureGuard implements CanActivate {
  private readonly licensedCodes: Set<number>;
  private readonly enableAll: boolean;

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const rawCodes =
      this.configService.get<string>('features.raw') || process.env['FEATURE_CODES'] || '*';
    const enableAllConfig = this.configService.get<boolean>('features.enableAll');
    const enableAllEnv = process.env['ENABLE_ALL_FEATURES'] !== 'false';

    this.enableAll = enableAllConfig ?? enableAllEnv;
    this.licensedCodes = new Set(
      rawCodes
        .split(',')
        .map((c) => parseInt(c.trim(), 10))
        .filter((c) => !isNaN(c)),
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const requiredFeatureCode = this.reflector.getAllAndOverride<number>(FEATURE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredFeatureCode) {
      return true; // No feature flag restriction
    }

    // Single-app standalone license mode: all features permanently enabled
    if (this.enableAll) {
      return true;
    }

    // Step 1: Check license ceiling (env/license file)
    if (!this.licensedCodes.has(requiredFeatureCode) && !this.licensedCodes.has(-1)) {
      throw new ForbiddenException(
        `Feature ${requiredFeatureCode} is not licensed for this installation`,
      );
    }

    // Step 2: Check database tenant-level toggles
    const request = context.switchToHttp().getRequest();
    const companyId = request.user?.companyId || request.companyId;

    if (companyId) {
      const setting = await this.prisma.featureSetting.findUnique({
        where: {
          companyId_featureCode: {
            companyId,
            featureCode: requiredFeatureCode,
          },
        },
      });

      if (setting && !setting.isEnabled) {
        throw new ForbiddenException(
          `Feature ${requiredFeatureCode} is disabled for your organization`,
        );
      }
    }

    return true;
  }
}
