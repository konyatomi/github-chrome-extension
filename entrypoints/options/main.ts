import { clearCache } from '@/src/lib/cache';
import { getAuthenticatedLogin } from '@/src/lib/github-api';
import { clearToken, getToken, setToken } from '@/src/lib/settings';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

const form = $<HTMLFormElement>('#token-form');
const input = $<HTMLInputElement>('#token');
const tokenStatus = $<HTMLParagraphElement>('#token-status');
const cacheStatus = $<HTMLParagraphElement>('#cache-status');

async function showCurrent() {
  const token = await getToken();
  input.value = '';
  input.placeholder = token ? '•••••••• (saved)' : 'github_pat_…';
  tokenStatus.textContent = token ? 'A token is saved.' : 'No token saved: only public repositories can be counted.';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = input.value.trim();
  if (!token) return;
  tokenStatus.textContent = 'Testing…';
  try {
    const login = await getAuthenticatedLogin(token);
    await setToken(token);
    await showCurrent();
    tokenStatus.textContent = `Saved. Token works for @${login}.`;
  } catch (err) {
    tokenStatus.textContent = `Not saved: ${(err as Error).message}`;
  }
});

$('#remove').addEventListener('click', async () => {
  await clearToken();
  await showCurrent();
});

$('#clear-cache').addEventListener('click', async () => {
  const removed = await clearCache();
  cacheStatus.textContent = `Removed ${removed} cached result(s).`;
});

void showCurrent();
