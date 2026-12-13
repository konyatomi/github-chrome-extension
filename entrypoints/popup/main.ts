import { browser } from 'wxt/browser';
import { parseGitHubUrl } from '@/src/lib/github-page';
import { hasHostAccess } from '@/src/lib/permissions';
import { getToken } from '@/src/lib/settings';

async function init() {
  const status = document.querySelector<HTMLParagraphElement>('#status')!;
  const tokenInfo = document.querySelector<HTMLParagraphElement>('#token')!;
  document.querySelector('#settings')!.addEventListener('click', () => browser.runtime.openOptionsPage());

  tokenInfo.textContent = (await getToken())
    ? 'GitHub token: set (private repos supported)'
    : 'GitHub token: not set (public repos only)';

  if (!(await hasHostAccess())) {
    status.textContent = 'GitHub site access is off. Open Settings to allow it.';
    return;
  }

  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.startsWith('https://github.com/')) {
    status.textContent = 'Open a github.com repository to see its line counts.';
    return;
  }

  const page = parseGitHubUrl(tab.url);
  status.textContent =
    page.owner && page.repo
      ? `${page.owner}/${page.repo} · ${page.type}`
      : `GitHub page · ${page.type}`;
}

void init();
