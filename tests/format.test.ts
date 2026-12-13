import { describe, expect, it } from 'vitest';
import { formatBytes, formatNumber, formatPercent } from '@/src/lib/format';

describe('format', () => {
  it('formats numbers with thousands separators', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('formats percentages', () => {
    expect(formatPercent(1, 3)).toBe('33.3%');
    expect(formatPercent(1, 10_000)).toBe('<0.1%');
    expect(formatPercent(0, 0)).toBe('0%');
  });

  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
