import { Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '@/core/prisma';
import { LoginDto } from './dto';

export interface TokenUser {
  id: string;
  email: string;
  companyId: string;
  branchId?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  signAccessToken(user: TokenUser): string {
    const accessSecret =
      this.configService.get<string>('jwt.accessSecret') ||
      process.env['JWT_ACCESS_SECRET'] ||
      'default-dev-access-secret-32-chars-long';
    const accessExpiry =
      this.configService.get<string>('jwt.accessExpiry') ||
      process.env['JWT_ACCESS_EXPIRY'] ||
      '15m';

    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        companyId: user.companyId,
        branchId: user.branchId,
      },
      {
        secret: accessSecret,
        expiresIn: accessExpiry,
      },
    );
  }

  signRefreshToken(user: TokenUser, family: string): string {
    const refreshSecret =
      this.configService.get<string>('jwt.refreshSecret') ||
      process.env['JWT_REFRESH_SECRET'] ||
      'default-dev-refresh-secret-32-chars-long';
    const refreshExpiry =
      this.configService.get<string>('jwt.refreshExpiry') ||
      process.env['JWT_REFRESH_EXPIRY'] ||
      '7d';

    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        companyId: user.companyId,
        family,
      },
      {
        secret: refreshSecret,
        expiresIn: refreshExpiry,
      },
    );
  }

  async login(dto: LoginDto, ip?: string, userAgent?: string) {
    let companyId: string | undefined;

    if (dto.companySlug) {
      const company = await this.prisma.company.findUnique({
        where: { slug: dto.companySlug },
      });
      if (!company) {
        throw new NotFoundException(`Company with slug "${dto.companySlug}" not found`);
      }
      companyId = company.id;
    }

    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email.toLowerCase().trim(),
        ...(companyId ? { companyId } : {}),
        isActive: true,
        deletedAt: null,
      },
      include: {
        company: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokenUser: TokenUser = {
      id: user.id,
      email: user.email,
      companyId: user.companyId,
    };

    const family = crypto.randomUUID();
    const accessToken = this.signAccessToken(tokenUser);
    const refreshToken = this.signRefreshToken(tokenUser, family);

    // Store hashed refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await this.prisma.refreshToken.create({
      data: {
        companyId: user.companyId,
        userId: user.id,
        tokenHash,
        family,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress: ip,
        userAgent,
      },
    });

    // Extract permissions
    const permissions = new Set<string>();
    const roles: string[] = [];

    for (const ur of user.userRoles) {
      roles.push(ur.role.name);
      for (const rp of ur.role.rolePermissions) {
        permissions.add(rp.permission.key);
      }
    }

    const allFeatureCodes = [
      100, 201, 202, 203, 204, 205, 206, 301, 302, 303, 401, 402, 501, 601, 701, 801, 851, 860, 900,
      910, 911, 912,
    ];

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        roles,
        permissions: Array.from(permissions),
      },
      company: {
        id: user.company.id,
        name: user.company.name,
        slug: user.company.slug,
        currency: user.company.currency,
        timezone: user.company.timezone,
      },
      enabledFeatures: allFeatureCodes,
    };
  }

  async refreshTokens(oldRefreshToken: string, ip?: string, userAgent?: string) {
    let payload: { sub: string; email: string; companyId: string; family: string };
    try {
      const refreshSecret =
        this.configService.get<string>('jwt.refreshSecret') ||
        process.env['JWT_REFRESH_SECRET'] ||
        'default-dev-refresh-secret-32-chars-long';
      payload = this.jwtService.verify(oldRefreshToken, { secret: refreshSecret });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokenHash = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');
    const existingToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!existingToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Token reuse detection: if already revoked, revoke entire family!
    if (existingToken.revokedAt) {
      this.logger.warn(`Token reuse detected for family ${existingToken.family}! Revoking family.`);
      await this.prisma.refreshToken.updateMany({
        where: { family: existingToken.family },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Security violation: token reuse detected');
    }

    // Revoke old token
    await this.prisma.refreshToken.update({
      where: { id: existingToken.id },
      data: { revokedAt: new Date() },
    });

    const tokenUser: TokenUser = {
      id: payload.sub,
      email: payload.email,
      companyId: payload.companyId,
    };

    const newAccessToken = this.signAccessToken(tokenUser);
    const newRefreshToken = this.signRefreshToken(tokenUser, existingToken.family);
    const newTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

    await this.prisma.refreshToken.create({
      data: {
        companyId: tokenUser.companyId,
        userId: tokenUser.id,
        tokenHash: newTokenHash,
        family: existingToken.family,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ipAddress: ip,
        userAgent,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string, refreshTokenStr?: string) {
    if (refreshTokenStr) {
      const tokenHash = crypto.createHash('sha256').update(refreshTokenStr).digest('hex');
      await this.prisma.refreshToken
        .update({
          where: { tokenHash },
          data: { revokedAt: new Date() },
        })
        .catch(() => undefined);
    } else {
      await this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  async getMe(userId: string, companyId?: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        ...(companyId ? { companyId } : {}),
        deletedAt: null,
      },
      include: {
        company: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) throw new NotFoundException('User profile not found');

    const permissions = new Set<string>();
    const roles: string[] = [];

    for (const ur of user.userRoles) {
      roles.push(ur.role.name);
      for (const rp of ur.role.rolePermissions) {
        permissions.add(rp.permission.key);
      }
    }

    const allFeatureCodes = [
      100, 201, 202, 203, 204, 205, 206, 301, 302, 303, 401, 402, 501, 601, 701, 801, 851, 860, 900,
      910, 911, 912,
    ];

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        roles,
        permissions: Array.from(permissions),
      },
      company: {
        id: user.company.id,
        name: user.company.name,
        slug: user.company.slug,
        currency: user.company.currency,
        timezone: user.company.timezone,
      },
      enabledFeatures: allFeatureCodes,
    };
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken?: string): void {
    const isProd = process.env['NODE_ENV'] === 'production';
    const cookieDomain = this.configService.get<string>('app.cookieDomain');

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      domain: cookieDomain || undefined,
      maxAge: 15 * 60 * 1000, // 15 mins
      path: '/',
    });

    if (refreshToken) {
      res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        domain: cookieDomain || undefined,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });
    }
  }

  clearAuthCookies(res: Response): void {
    const cookieDomain = this.configService.get<string>('app.cookieDomain');

    res.clearCookie('access_token', {
      httpOnly: true,
      domain: cookieDomain || undefined,
      path: '/',
    });

    res.clearCookie('refresh_token', {
      httpOnly: true,
      domain: cookieDomain || undefined,
      path: '/',
    });
  }
}
