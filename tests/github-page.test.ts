import { describe, expect, it } from 'vitest';
import { parseGitHubUrl } from '@/src/lib/github-page';

describe('parseGitHubUrl', () => {
  it('detects a repo root', () => {
    expect(parseGitHubUrl('https://github.com/octo/hello')).toEqual({
      type: 'repo', owner: 'octo', repo: 'hello',
    });
  });

  it('detects a pull request', () => {
    expect(parseGitHubUrl('https://github.com/octo/hello/pull/42/files')).toEqual({
      type: 'pull-request', owner: 'octo', repo: 'hello', number: 42,
    });
  });

  it('detects an issue', () => {
    expect(parseGitHubUrl('https://github.com/octo/hello/issues/7').type).toBe('issue');
  });

  it('detects a file view', () => {
    expect(parseGitHubUrl('https://github.com/octo/hello/blob/main/README.md').type).toBe('file');
  });

  it('ignores reserved and non-GitHub paths', () => {
    expect(parseGitHubUrl('https://github.com/settings/profile').type).toBe('other');
    expect(parseGitHubUrl('https://example.com/octo/hello').type).toBe('other');
  });
});

describe('parseGitHubUrl – tree pages', () => {
  it('extracts the ref, including slashes', () => {
    expect(parseGitHubUrl('https://github.com/octo/hello/tree/feature/login')).toEqual({
      type: 'tree', owner: 'octo', repo: 'hello', ref: 'feature/login',
    });
  });
});
