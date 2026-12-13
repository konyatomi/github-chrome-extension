import { describe, expect, it } from 'vitest';
import { countLines, LineCounter } from '@/src/lib/line-counter';

const bytes = (s: string) => new TextEncoder().encode(s);

describe('countLines', () => {
  it('counts an empty file as 0 lines', () => {
    expect(countLines(bytes(''))).toBe(0);
  });

  it('counts a final line without newline', () => {
    expect(countLines(bytes('a\nb'))).toBe(2);
  });

  it('does not double count a trailing newline', () => {
    expect(countLines(bytes('a\nb\n'))).toBe(2);
  });

  it('counts blank lines', () => {
    expect(countLines(bytes('\n\n\n'))).toBe(3);
  });

  it('handles CRLF', () => {
    expect(countLines(bytes('a\r\nb\r\n'))).toBe(2);
  });

  it('works across chunks', () => {
    const c = new LineCounter();
    c.push(bytes('one\ntw'));
    c.push(bytes('o\nthr'));
    c.push(bytes('ee'));
    expect(c.lines).toBe(3);
  });

  it('flags files with NUL bytes as binary and counts 0 lines', () => {
    const c = new LineCounter();
    c.push(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0a]));
    expect(c.isBinary).toBe(true);
    expect(c.lines).toBe(0);
  });
});
