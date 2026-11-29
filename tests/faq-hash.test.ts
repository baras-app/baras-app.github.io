import { describe, it, expect } from 'vitest';
import { targetId } from '../src/components/faq-hash';

describe('targetId', () => {
  it('strips the #', () => expect(targetId('#unsigned-warnings')).toBe('unsigned-warnings'));
  it('decodes escapes', () => expect(targetId('#a%20b')).toBe('a b'));
  it('empty hash is null', () => {
    expect(targetId('')).toBeNull();
    expect(targetId('#')).toBeNull();
  });
  it('malformed escape is null instead of throwing', () => expect(targetId('#%E0%A4%A')).toBeNull());
});
