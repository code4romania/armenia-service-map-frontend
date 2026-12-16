import { describe, expect, it } from 'vitest';
import { formatShare } from './share';

describe('formatShare', () => {
  it('formats 0..1 shares as a 1-decimal percentage', () => {
    expect(formatShare(0.8333)).toBe('83.3%');
    expect(formatShare(0.9)).toBe('90.0%');
    expect(formatShare(0)).toBe('0.0%');
    expect(formatShare(1)).toBe('100.0%');
  });

  it('returns a dash for missing values', () => {
    expect(formatShare(null)).toBe('—');
    expect(formatShare(undefined)).toBe('—');
    expect(formatShare(Number.NaN)).toBe('—');
  });
});
