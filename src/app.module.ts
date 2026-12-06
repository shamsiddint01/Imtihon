import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import typeormConfig from './core/configs/typeorm.config';
import { AuthModule } from './features/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthorizationGuard } from './core/guards/authorization.guard';
import { JwtModule } from '@nestjs/jwt';
import { jwtConfig } from './core/configs/jwt.config';
import { AuthenticationGuard } from './core/guards/authentication.guard';
import { CacheModule } from '@nestjs/cache-manager';
import { LanguageModule } from './features/language/language.module';
import { DictionaryModule } from './features/dictionary/dictionary.module';
import { LearningModule } from './features/learning/learning.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeormConfig,
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtConfig,
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 1000 * 60 * 30, // 30 minutes
    }),
    AuthModule,
    LanguageModule,
    DictionaryModule,
    LearningModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: AuthorizationGuard },
  ],
})
export class AppModule {}
