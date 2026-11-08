import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ACCESS_TTL } from './auth.constants.js';
import { AuthJwtStrategy } from './auth-jwt.strategy.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { parseTtlToMs } from './auth.utils.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: Math.floor(
            parseTtlToMs(
              config.get<string>('JWT_ACCESS_TTL') ?? ACCESS_TTL.fallback,
              ACCESS_TTL.fallbackMs,
            ) / 1000,
          ),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthJwtStrategy]
})
export class AuthModule {}
