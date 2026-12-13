import { getCached, putCached } from './cache';
import { getRepo, GitHubApiError, resolveSha, streamTarball } from './github-api';
import { LocAggregator } from './loc-stats';
import type { CountRequest, LocResult } from './messages';
import { TarStreamReader } from './tar-stream';

/** Repositories larger than this are only counted on explicit request. */
export const AUTO_COUNT_LIMIT_KB = 300 * 1024;

export interface CountOptions {
  token?: string;
  onProgress?: (bytes: number) => void;
}

export async function countRepository(req: CountRequest, opts: CountOptions = {}): Promise<LocResult> {
  const { owner, repo, force } = req;
  const { token, onProgress } = opts;

  const info = await getRepo(owner, repo, token);
  const ref = req.ref ?? info.defaultBranch;
  const sha = await resolveSha(owner, repo, ref, token).catch(async (err) => {
    // A "tree" URL may contain a path after the branch name; fall back to the default branch.
    if (req.ref && err instanceof GitHubApiError && err.code !== 'rate_limit') {
      return resolveSha(owner, repo, info.defaultBranch, token);
    }
    throw err;
  });

  if (!force) {
    const cached = await getCached(owner, repo, sha);
    if (cached) return { ...cached, cached: true };
    if (info.sizeKb > AUTO_COUNT_LIMIT_KB) {
      const error = new GitHubApiError('too_large', 'Large repository: counting needs to download it.');
      Object.assign(error, { repoSizeKb: info.sizeKb });
      throw error;
    }
  }

  const aggregator = new LocAggregator();
  const tar = new TarStreamReader(aggregator.onFile);
  let bytes = 0;
  let lastReport = 0;

  await streamTarball(owner, repo, sha, token, (chunk) => {
    tar.push(chunk);
    bytes += chunk.length;
    if (onProgress && bytes - lastReport > 2 * 1024 * 1024) {
      lastReport = bytes;
      onProgress(bytes);
    }
  });

  const result: LocResult = {
    ...aggregator.result(),
    owner,
    repo,
    ref,
    sha,
    countedAt: Date.now(),
    cached: false,
  };
  await putCached(result);
  return result;
}
