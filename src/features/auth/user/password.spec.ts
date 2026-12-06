import { hashPassword, verifyPassword } from './password';

describe('password hashing', () => {
  it('stores passwords as verifiable hashes instead of plaintext', async () => {
    const password = 'correct horse battery staple';
    const encoded = await hashPassword(password);

    expect(encoded).not.toBe(password);
    await expect(verifyPassword(password, encoded)).resolves.toBe(true);
    await expect(verifyPassword('wrong password', encoded)).resolves.toBe(
      false,
    );
  });
});
