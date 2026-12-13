import { browser } from 'wxt/browser';
import type { LocResult } from './messages';

const PREFIX = 'loc:';

/**
 * Bump whenever the counting rules change (languages, ignore lists, notebook
 * handling…). Results cached by an older version are then ignored automatically.
 */
export const COUNTER_VERSION = 2;
const INDEX_KEY = 'loc-index';
const MAX_ENTRIES = 50;

const keyOf = (owner: string, repo: string, sha: string) =>
  `${PREFIX}v${COUNTER_VERSION}:${owner}/${repo}@${sha}`.toLowerCase();

export async function getCached(owner: string, repo: string, sha: string): Promise<LocResult | undefined> {
  const key = keyOf(owner, repo, sha);
  const stored = await browser.storage.local.get(key);
  return stored[key] as LocResult | undefined;
}

export async function putCached(result: LocResult): Promise<void> {
  const key = keyOf(result.owner, result.repo, result.sha);
  const stored = await browser.storage.local.get(INDEX_KEY);
  const index = ((stored[INDEX_KEY] as string[] | undefined) ?? []).filter((k) => k !== key);
  index.push(key);
  const evicted = index.splice(0, Math.max(0, index.length - MAX_ENTRIES));
  if (evicted.length) await browser.storage.local.remove(evicted);
  await browser.storage.local.set({ [key]: result, [INDEX_KEY]: index });
}

export async function clearCache(): Promise<number> {
  const all = await browser.storage.local.get(null);
  const keys = Object.keys(all).filter((k) => k.startsWith(PREFIX) || k === INDEX_KEY);
  await browser.storage.local.remove(keys);
  return keys.length - (keys.includes(INDEX_KEY) ? 1 : 0);
}
