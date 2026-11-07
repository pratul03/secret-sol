import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from '@/core/prisma/prisma.service';

export interface JwtPayload {
  sub: string;
  email: string;
  companyId: string;
  branchId?: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const secret =
      configService.get<string>('jwt.accessSecret') ||
      process.env['JWT_ACCESS_SECRET'] ||
      'default-dev-access-secret-32-chars-long';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // 1. Extract from httpOnly cookie named access_token
        (req: Request) => {
          if (req && req.cookies) {
            return req.cookies['access_token'] || null;
          }
          return null;
        },
        // 2. Fallback to standard Bearer Authorization header
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.companyId) {
      throw new UnauthorizedException('Malformed token payload');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        id: payload.sub,
        companyId: payload.companyId,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        companyId: true,
        isActive: true,
        company: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });

    if (!user || !user.company.isActive) {
      throw new UnauthorizedException('User or tenant account is inactive or deleted');
    }

    return {
      id: user.id,
      userId: user.id,
      email: user.email,
      companyId: user.companyId,
      branchId: payload.branchId,
    };
  }
}
