import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

const typeormConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  url: config.getOrThrow<string>('DATABASE_URL'),
  synchronize:
    config.get<string>('NODE_ENV') !== 'production' &&
    config.get<string>('TYPEORM_SYNCHRONIZE') === 'true',
  entities: ['./dist/**/*.entity.js'],
  migrations: ['./dist/database/migrations/*.js'],
});

export default typeormConfig;
