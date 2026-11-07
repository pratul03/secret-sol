import { Global, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { CompanyModule } from '../company/company.module';
import { PrismaModule } from '../prisma';

@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret:
          config.get<string>('jwt.accessSecret') ||
          process.env['JWT_ACCESS_SECRET'] ||
          'default-dev-access-secret-32-chars-long',
        signOptions: {
          expiresIn: (config.get<string>('jwt.accessExpiry') || '15m') as any,
        },
      }),
    }),
    CompanyModule,
    PrismaModule,
  ],
  controllers: [AuthController],
  providers: [JwtStrategy, AuthService],
  exports: [JwtStrategy, AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
