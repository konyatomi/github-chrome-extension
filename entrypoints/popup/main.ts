import { parseGitHubUrl } from '@/src/lib/github-page';
import { getToken } from '@/src/lib/settings';

async function init() {
  const status = document.querySelector<HTMLParagraphElement>('#status')!;
  const tokenInfo = document.querySelector<HTMLParagraphElement>('#token')!;
  document.querySelector('#settings')!.addEventListener('click', () => chrome.runtime.openOptionsPage());

  tokenInfo.textContent = (await getToken())
    ? 'GitHub token: set (private repos supported)'
    : 'GitHub token: not set (public repos only)';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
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
