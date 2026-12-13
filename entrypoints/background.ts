import { browser } from 'wxt/browser';
import { countRepository } from '@/src/lib/count-repo';
import { GitHubApiError } from '@/src/lib/github-api';
import { LOC_PORT, type CountRequest, type CountResponse, type RuntimeMessage } from '@/src/lib/messages';
import { getToken } from '@/src/lib/settings';

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(({ reason }) => {
    console.log('[github-ext] installed:', reason);
  });

  browser.runtime.onMessage.addListener((message: RuntimeMessage) => {
    if (message?.type === 'open-options') void browser.runtime.openOptionsPage();
    return false;
  });

  // Line counting runs over a long-lived port: progress messages keep the
  // service worker alive while a large tarball is downloading.
  browser.runtime.onConnect.addListener((port) => {
    if (port.name !== LOC_PORT) return;
    let open = true;
    port.onDisconnect.addListener(() => (open = false));

    const send = (msg: CountResponse) => {
      if (open) port.postMessage(msg);
    };

    port.onMessage.addListener(async (req: CountRequest) => {
      if (req?.type !== 'count') return;
      try {
        const token = await getToken();
        const result = await countRepository(req, {
          token,
          onProgress: (bytes) => send({ type: 'progress', bytes }),
        });
        send({ type: 'result', result });
      } catch (err) {
        if (err instanceof GitHubApiError) {
          const repoSizeKb = (err as GitHubApiError & { repoSizeKb?: number }).repoSizeKb;
          send({ type: 'error', code: err.code, message: err.message, repoSizeKb });
        } else {
          console.error('[github-ext] count failed', err);
          send({ type: 'error', code: 'unknown', message: String(err) });
        }
      }
    });
  });
});
