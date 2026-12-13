export type GitHubPageType =
  | 'repo'
  | 'tree'
  | 'pull-request'
  | 'issue'
  | 'file'
  | 'other';

export interface GitHubPageInfo {
  type: GitHubPageType;
  owner?: string;
  repo?: string;
  number?: number;
  /** Branch, tag or commit for `tree` pages. May contain slashes. */
  ref?: string;
}

const RESERVED = new Set([
  'settings', 'notifications', 'marketplace', 'explore', 'topics',
  'login', 'orgs', 'organizations', 'sponsors', 'features', 'pulls', 'issues',
]);

/** Parse a github.com URL into a page descriptor. Pure function: easy to test. */
export function parseGitHubUrl(input: string | URL): GitHubPageInfo {
  const url = typeof input === 'string' ? new URL(input) : input;
  if (url.hostname !== 'github.com') return { type: 'other' };

  const [owner, repo, section, id, ...rest] = url.pathname.split('/').filter(Boolean);
  if (!owner || !repo || RESERVED.has(owner)) return { type: 'other' };

  const base = { owner, repo };
  const num = id ? Number(id) : NaN;

  if (section === 'pull' && Number.isInteger(num)) return { type: 'pull-request', ...base, number: num };
  if (section === 'issues' && Number.isInteger(num)) return { type: 'issue', ...base, number: num };
  if (section === 'blob') return { type: 'file', ...base };
  if (section === 'tree' && id) {
    return { type: 'tree', ...base, ref: decodeURIComponent([id, ...rest].join('/')) };
  }
  if (!section) return { type: 'repo', ...base };
  return { type: 'other', ...base };
}
