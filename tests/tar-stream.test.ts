import { describe, expect, it } from 'vitest';
import { TarStreamReader } from '@/src/lib/tar-stream';
import { buildTar, chunked } from './helpers/tar';

function readAll(tar: Uint8Array, chunks = true) {
  const files: Record<string, string> = {};
  const reader = new TarStreamReader((path) => {
    const parts: Uint8Array[] = [];
    return {
      data: (c) => parts.push(c.slice()),
      end: () => {
        files[path] = parts.map((p) => new TextDecoder().decode(p)).join('');
      },
    };
  });
  if (chunks) for (const c of chunked(tar)) reader.push(c);
  else reader.push(tar);
  return { files, finished: reader.finished };
}

describe('TarStreamReader', () => {
  const tar = buildTar([
    { path: 'repo-abc123/a.ts', content: 'const a = 1;\n' },
    { path: 'repo-abc123/empty.txt', content: '' },
    { path: 'repo-abc123/big.txt', content: 'x'.repeat(1500) },
    { path: 'repo-abc123/' + 'deep/'.repeat(30) + 'long.ts', content: 'long\n', pax: true },
  ]);

  it.each([true, false])('reads files (chunked=%s)', (chunks) => {
    const { files, finished } = readAll(tar, chunks);
    expect(files['repo-abc123/a.ts']).toBe('const a = 1;\n');
    expect(files['repo-abc123/empty.txt']).toBe('');
    expect(files['repo-abc123/big.txt']).toHaveLength(1500);
    expect(files['repo-abc123/' + 'deep/'.repeat(30) + 'long.ts']).toBe('long\n');
    expect(Object.keys(files)).toHaveLength(4);
    expect(finished).toBe(true);
  });

  it('skips files when the callback returns null', () => {
    const reader = new TarStreamReader(() => null);
    reader.push(tar);
    expect(reader.finished).toBe(true);
  });
});
