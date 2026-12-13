import { browser } from 'wxt/browser';

/**
 * Sites the extension needs: github.com for the content script, the REST API
 * (repo info, commit SHA, tarball) and the tarball download host.
 * Also used by wxt.config.ts as the manifest's host_permissions.
 */
export const HOST_ORIGINS = [
  'https://github.com/*',
  'https://api.github.com/*',
  'https://codeload.github.com/*',
];

/**
 * Chrome grants host_permissions at install. Firefox (MV3) lets the user
 * withhold or later revoke them, so the extension has to check and ask again.
 */
export async function hasHostAccess(): Promise<boolean> {
  return browser.permissions.contains({ origins: HOST_ORIGINS });
}

/** Must be called from a user gesture (e.g. a click handler). */
export async function requestHostAccess(): Promise<boolean> {
  return browser.permissions.request({ origins: HOST_ORIGINS });
}
