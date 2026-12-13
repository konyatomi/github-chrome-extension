import { describe, expect, it } from 'vitest';
import { LocAggregator } from '@/src/lib/loc-stats';
import { TarStreamReader } from '@/src/lib/tar-stream';
import { buildTar, chunked } from './helpers/tar';

describe('LocAggregator', () => {
  it('sums lines per language, skipping ignored and binary files', () => {
    const tar = buildTar([
      { path: 'o-r-sha/src/a.ts', content: 'a\nb\nc\n' },
      { path: 'o-r-sha/src/b.tsx', content: 'x\ny' },
      { path: 'o-r-sha/main.py', content: 'print(1)\n' },
      { path: 'o-r-sha/node_modules/lib/index.js', content: '1\n2\n3\n4\n' },
      { path: 'o-r-sha/package-lock.json', content: '{\n}\n' },
      { path: 'o-r-sha/fake.ts', content: new Uint8Array([1, 0, 2, 10]) },
    ]);

    const agg = new LocAggregator();
    const reader = new TarStreamReader(agg.onFile);
    for (const c of chunked(tar)) reader.push(c);

    expect(agg.result()).toEqual({
      totalLines: 6,
      totalFiles: 3,
      languages: [
        { name: 'TypeScript', color: '#3178c6', lines: 5, files: 2 },
        { name: 'Python', color: '#3572A5', lines: 1, files: 1 },
      ],
    });
  });

  it('strips the tarball root folder', () => {
    expect(LocAggregator.stripRoot('owner-repo-abc/src/x.ts')).toBe('src/x.ts');
  });
});
