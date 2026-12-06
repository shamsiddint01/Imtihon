import { ConfigService } from '@nestjs/config';
import typeormConfig from './typeorm.config';

describe('typeormConfig', () => {
  it('keeps synchronize disabled in production', () => {
    const config = new ConfigService({
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      NODE_ENV: 'production',
      TYPEORM_SYNCHRONIZE: 'true',
    });

    expect(typeormConfig(config)).toMatchObject({
      type: 'postgres',
      synchronize: false,
    });
  });

  it('enables synchronize only when explicitly configured outside production', () => {
    const config = new ConfigService({
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      NODE_ENV: 'development',
      TYPEORM_SYNCHRONIZE: 'true',
    });

    expect(typeormConfig(config).synchronize).toBe(true);
  });
});
