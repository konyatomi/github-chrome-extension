import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countRepository } from '@/src/lib/count-repo';
import { buildTar } from './helpers/tar';

/** Minimal in-memory chrome.storage.local. */
function fakeChrome() {
  const data: Record<string, unknown> = {};
  return {
    storage: {
      local: {
        get: async (key: string | null) =>
          key === null ? { ...data } : key in data ? { [key]: data[key] } : {},
        set: async (items: Record<string, unknown>) => void Object.assign(data, items),
        remove: async (keys: string | string[]) => {
          for (const k of [keys].flat()) delete data[k];
        },
      },
    },
  };
}

const SHA = 'a'.repeat(40);
const tar = buildTar([
  { path: `o-r-${SHA.slice(0, 7)}/src/index.ts`, content: 'export {};\nconsole.log(1);\n' },
  { path: `o-r-${SHA.slice(0, 7)}/README.md`, content: '# Hi\n' },
]);
const tarball = () => new Blob([tar.buffer as ArrayBuffer]).stream().pipeThrough(new CompressionStream('gzip'));

function mockFetch({ status = 200, sizeKb = 10 } = {}) {
  return vi.fn(async (url: string, init?: RequestInit) => {
    const auth = (init?.headers as Record<string, string>)?.Authorization;
    if (status !== 200) return new Response('{}', { status });
    if (url.endsWith('/repos/o/r')) {
      return Response.json({ default_branch: 'main', size: sizeKb, private: !!auth });
    }
    if (url.includes('/commits/')) return new Response(SHA);
    if (url.includes('/tarball/')) return new Response(tarball());
    return new Response('not found', { status: 404 });
  });
}

describe('countRepository', () => {
  beforeEach(() => vi.stubGlobal('chrome', fakeChrome()));
  afterEach(() => vi.unstubAllGlobals());

  it('downloads, counts and caches', async () => {
    const fetch = mockFetch();
    vi.stubGlobal('fetch', fetch);

    const result = await countRepository({ type: 'count', owner: 'o', repo: 'r' }, { token: 't' });
    expect(result).toMatchObject({
      ref: 'main',
      sha: SHA,
      totalLines: 3,
      totalFiles: 2,
      cached: false,
    });
    expect(result.languages.map((l) => [l.name, l.lines])).toEqual([
      ['TypeScript', 2],
      ['Markdown', 1],
    ]);
    expect(fetch.mock.calls[0]![1]).toMatchObject({ headers: { Authorization: 'Bearer t' } });

    const again = await countRepository({ type: 'count', owner: 'o', repo: 'r' });
    expect(again.cached).toBe(true);
    expect(fetch.mock.calls.filter(([u]) => String(u).includes('/tarball/'))).toHaveLength(1);
  });

  it('asks for a token when a repo is not visible without one', async () => {
    vi.stubGlobal('fetch', mockFetch({ status: 404 }));
    await expect(countRepository({ type: 'count', owner: 'o', repo: 'r' })).rejects.toMatchObject({
      code: 'auth_required',
    });
  });

  it('reports a bad token', async () => {
    vi.stubGlobal('fetch', mockFetch({ status: 401 }));
    await expect(
      countRepository({ type: 'count', owner: 'o', repo: 'r' }, { token: 'x' }),
    ).rejects.toMatchObject({ code: 'bad_token' });
  });

  it('does not auto-count very large repositories', async () => {
    vi.stubGlobal('fetch', mockFetch({ sizeKb: 10_000_000 }));
    await expect(countRepository({ type: 'count', owner: 'o', repo: 'r' })).rejects.toMatchObject({
      code: 'too_large',
    });
    const forced = await countRepository({ type: 'count', owner: 'o', repo: 'r', force: true });
    expect(forced.totalLines).toBe(3);
  });
});
