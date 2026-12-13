import { describe, expect, it } from 'vitest';
import { detectLanguage } from '@/src/lib/languages';

const lang = (p: string) => detectLanguage(p)?.name ?? null;

describe('detectLanguage', () => {
  it.each([
    ['src/app.ts', 'TypeScript'],
    ['src/App.tsx', 'TypeScript'],
    ['index.js', 'JavaScript'],
    ['tool/run.py', 'Python'],
    ['supabase/migrations/001_init.sql', 'SQL'],
    ['Dockerfile', 'Dockerfile'],
    ['docker/Dockerfile.prod', 'Dockerfile'],
    ['Makefile', 'Makefile'],
    ['README.md', 'Markdown'],
    ['.github/workflows/ci.yml', 'YAML'],
    ['notebooks/eda.ipynb', 'Jupyter Notebook'],
  ])('%s → %s', (path, expected) => {
    expect(lang(path)).toBe(expected);
  });

  it.each([
    'node_modules/react/index.js',
    'packages/a/node_modules/x.ts',
    'dist/bundle.js',
    'public/vendor/jquery.min.js',
    'package-lock.json',
    'app/yarn.lock',
    'assets/logo.png',
    'LICENSE',
    '.env',
  ])('ignores %s', (path) => {
    expect(lang(path)).toBeNull();
  });
});
