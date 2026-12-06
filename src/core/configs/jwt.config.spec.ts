import { ConfigService } from '@nestjs/config';
import { jwtConfig } from './jwt.config';

describe('jwtConfig', () => {
  it('uses the environment secret and rejects a short value', () => {
    const secret = 'a-secure-test-secret-with-at-least-32-characters';

    expect(jwtConfig(new ConfigService({ JWT_SECRET: secret })).secret).toBe(
      secret,
    );
    expect(() =>
      jwtConfig(new ConfigService({ JWT_SECRET: 'too-short' })),
    ).toThrow('JWT_SECRET must be at least 32 characters long.');
  });
});
