import { describe, expect, it } from 'vitest';
import { profileNameSchema, profilePasswordSchema } from './profile-settings';

describe('Own profile settings', () => {
  it('rejects empty names', () => expect(profileNameSchema.safeParse('  ').success).toBe(false));
  it('trims the saved name', () => expect(profileNameSchema.parse(' Matheus William ')).toBe('Matheus William'));
  it('limits names to 100 characters', () => {
    expect(profileNameSchema.safeParse('a'.repeat(100)).success).toBe(true);
    expect(profileNameSchema.safeParse('a'.repeat(101)).success).toBe(false);
  });
  it('requires at least eight password characters', () => {
    expect(profilePasswordSchema.safeParse({ password: '1234567', confirm: '1234567' }).success).toBe(false);
    expect(profilePasswordSchema.safeParse({ password: '12345678', confirm: '12345678' }).success).toBe(true);
  });
  it('requires matching passwords', () => expect(profilePasswordSchema.safeParse({ password: '12345678', confirm: '87654321' }).success).toBe(false));
});