import type { LocStats } from './loc-stats';

export const LOC_PORT = 'loc-count';

export type LocErrorCode =
  | 'auth_required'   // private repo (or not found) and no token
  | 'bad_token'       // token rejected or lacks access
  | 'not_found'
  | 'rate_limit'
  | 'too_large'       // over the auto-count limit; can be forced
  | 'network'
  | 'unknown';

export interface LocResult extends LocStats {
  owner: string;
  repo: string;
  ref: string;
  sha: string;
  countedAt: number;
  cached: boolean;
}

/** Content script → background (over the LOC_PORT port). */
export interface CountRequest {
  type: 'count';
  owner: string;
  repo: string;
  ref?: string;
  /** Ignore the cache and the size limit. */
  force?: boolean;
}

/** Background → content script. */
export type CountResponse =
  | { type: 'progress'; bytes: number }
  | { type: 'result'; result: LocResult }
  | { type: 'error'; code: LocErrorCode; message: string; repoSizeKb?: number };

/** One-off runtime messages. */
export type RuntimeMessage = { type: 'open-options' };
