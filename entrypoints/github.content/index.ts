import './style.css';
import { browser, type Browser } from 'wxt/browser';
import { createPanel, PANEL_ATTR, renderPanel, type PanelState } from '@/src/content/loc-panel';
import { findAboutSection, headingModel, sectionClassName } from '@/src/content/sidebar';
import { parseGitHubUrl } from '@/src/lib/github-page';
import { LOC_PORT, type CountRequest, type CountResponse } from '@/src/lib/messages';

export default defineContentScript({
  matches: ['https://github.com/*'],
  runAt: 'document_idle',
  main(ctx) {
    let target: { owner: string; repo: string; ref?: string } | null = null;
    let state: PanelState = { kind: 'loading' };
    let panel: HTMLElement | null = null;
    let port: Browser.runtime.Port | null = null;

    const actions = {
      recount: () => startCount(true),
      countAnyway: () => startCount(true),
      openSettings: () => void browser.runtime.sendMessage({ type: 'open-options' }),
    };

    function startCount(force = false) {
      if (!target) return;
      port?.disconnect();
      port = browser.runtime.connect({ name: LOC_PORT });
      const current = port;
      setState({ kind: 'loading' });

      current.onMessage.addListener((msg: CountResponse) => {
        if (port !== current) return;
        if (msg.type === 'progress') setState({ kind: 'loading', bytes: msg.bytes });
        else if (msg.type === 'result') setState({ kind: 'result', result: msg.result });
        else setState({ kind: 'error', code: msg.code, message: msg.message, repoSizeKb: msg.repoSizeKb });
      });
      current.onDisconnect.addListener(() => {
        if (port === current) port = null;
      });

      const req: CountRequest = { type: 'count', ...target, force };
      current.postMessage(req);
    }

    function setState(next: PanelState) {
      state = next;
      if (panel) renderPanel(panel, state, actions);
    }

    /**
     * Keep the panel as the last sidebar section, so it does not take attention
     * from GitHub's own info. GitHub may re-render the sidebar or add sections
     * later (e.g. Languages), so this runs again on DOM changes.
     */
    function ensureMounted() {
      if (!target) return;
      if (panel?.isConnected) {
        const container = panel.parentElement;
        if (container && container.lastElementChild !== panel) container.append(panel);
        return;
      }
      const about = findAboutSection();
      const container = about?.section.parentElement;
      if (!about || !container) return;

      document.querySelectorAll(`[${PANEL_ATTR}]`).forEach((n) => n.remove());
      panel = createPanel(sectionClassName(about), headingModel(about), about.classic);
      container.append(panel);
      renderPanel(panel, state, actions);
    }

    function onLocation() {
      const page = parseGitHubUrl(location.href);
      const next =
        (page.type === 'repo' || page.type === 'tree') && page.owner && page.repo
          ? { owner: page.owner, repo: page.repo, ref: page.ref }
          : null;

      const same =
        next && target && next.owner === target.owner && next.repo === target.repo && next.ref === target.ref;
      if (same) return ensureMounted();

      target = next;
      port?.disconnect();
      port = null;
      panel?.remove();
      panel = null;
      if (!target) return;

      startCount();
      ensureMounted();
    }

    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled || !target) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        ensureMounted();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    ctx.addEventListener(window, 'wxt:locationchange', onLocation);
    ctx.onInvalidated(() => {
      observer.disconnect();
      port?.disconnect();
      panel?.remove();
    });

    onLocation();
  },
});
