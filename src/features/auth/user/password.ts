import { randomBytes, scrypt, timingSafeEqual } from 'crypto';

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 32, (error, key) => {
      if (error) {
        reject(error);
      } else {
        resolve(key);
      }
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export function isHashedPassword(password: string): boolean {
  const [algorithm, salt, key, ...extra] = password.split('$');
  return (
    algorithm === 'scrypt' &&
    /^[a-f0-9]{32}$/.test(salt ?? '') &&
    /^[a-f0-9]{64}$/.test(key ?? '') &&
    extra.length === 0
  );
}

export async function verifyPassword(
  password: string,
  encoded: string,
): Promise<boolean> {
  const [algorithm, salt, key, ...extra] = encoded.split('$');
  if (algorithm !== 'scrypt' || !salt || !key || extra.length > 0) {
    return false;
  }

  const expected = Buffer.from(key, 'hex');
  if (expected.length !== 32) {
    return false;
  }

  const actual = await deriveKey(password, salt);
  return timingSafeEqual(actual, expected);
}
