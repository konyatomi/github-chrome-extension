import type { LocErrorCode } from './messages';

const API = 'https://api.github.com';

export class GitHubApiError extends Error {
  constructor(
    readonly code: LocErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export interface RepoInfo {
  defaultBranch: string;
  /** Repository size in KB, as reported by GitHub. */
  sizeKb: number;
  isPrivate: boolean;
}

function headers(token: string | undefined, accept = 'application/vnd.github+json'): HeadersInit {
  const h: Record<string, string> = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function request(path: string, token: string | undefined, accept?: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { headers: headers(token, accept) });
  } catch (err) {
    throw new GitHubApiError('network', `Network error: ${String(err)}`);
  }
  if (res.ok) return res;

  if (res.status === 401) {
    throw new GitHubApiError('bad_token', 'GitHub rejected the token (expired or revoked?).');
  }
  if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
    const when = reset ? new Date(reset).toLocaleTimeString() : 'later';
    throw new GitHubApiError(
      'rate_limit',
      token
        ? `GitHub API rate limit reached. Try again at ${when}.`
        : `GitHub API rate limit reached (60/hour without a token). Add a token or try again at ${when}.`,
    );
  }
  if (res.status === 404 || res.status === 403) {
    // GitHub answers 404 for private repos you cannot see.
    throw token
      ? new GitHubApiError('bad_token', 'Repository not found, or the token has no access to it.')
      : new GitHubApiError('auth_required', 'This looks like a private repository. Add a GitHub token in the extension settings.');
  }
  throw new GitHubApiError('unknown', `GitHub API error ${res.status}`);
}

const repoPath = (owner: string, repo: string) =>
  `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

export async function getRepo(owner: string, repo: string, token?: string): Promise<RepoInfo> {
  const res = await request(repoPath(owner, repo), token);
  const data = (await res.json()) as { default_branch: string; size: number; private: boolean };
  return { defaultBranch: data.default_branch, sizeKb: data.size, isPrivate: data.private };
}

/** Resolve a branch/tag/sha to a full commit SHA. */
export async function resolveSha(owner: string, repo: string, ref: string, token?: string): Promise<string> {
  const res = await request(
    `${repoPath(owner, repo)}/commits/${encodeURIComponent(ref)}`,
    token,
    'application/vnd.github.sha',
  );
  return (await res.text()).trim();
}

/**
 * Stream the repository tarball at `sha`, gunzipped, chunk by chunk.
 * GitHub redirects to codeload.github.com with a short-lived URL that already
 * carries access for private repositories.
 */
export async function streamTarball(
  owner: string,
  repo: string,
  sha: string,
  token: string | undefined,
  onChunk: (chunk: Uint8Array) => void,
): Promise<void> {
  const res = await request(`${repoPath(owner, repo)}/tarball/${sha}`, token);
  if (!res.body) throw new GitHubApiError('unknown', 'Empty tarball response.');

  const reader = res.body.pipeThrough(new DecompressionStream('gzip')).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(value);
  }
}

export async function getAuthenticatedLogin(token: string): Promise<string> {
  const res = await request('/user', token);
  return ((await res.json()) as { login: string }).login;
}
