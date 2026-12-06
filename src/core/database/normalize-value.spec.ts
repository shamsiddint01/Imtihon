import { normalizeValue } from './normalize-value';

describe('normalizeValue', () => {
  it('normalizes compatibility characters, whitespace, and case', () => {
    expect(normalizeValue('  Ｈello   WORLD  ')).toBe('hello world');
  });
});
