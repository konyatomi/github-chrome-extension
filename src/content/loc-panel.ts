import { formatBytes, formatNumber, formatPercent } from '@/src/lib/format';
import type { LocErrorCode, LocResult } from '@/src/lib/messages';

export type PanelState =
  | { kind: 'loading'; bytes?: number }
  | { kind: 'result'; result: LocResult }
  | { kind: 'error'; code: LocErrorCode; message: string; repoSizeKb?: number };

export interface PanelActions {
  recount(): void;
  countAnyway(): void;
  openSettings(): void;
}

export const PANEL_ATTR = 'data-ghx-loc';

/** How many languages are listed before the rest is folded into "Other". */
const MAX_LISTED = 8;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { className?: string } = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function swatch(className: string, color: string, width?: number): HTMLSpanElement {
  const span = el('span', { className });
  span.style.backgroundColor = color;
  if (width !== undefined) span.style.width = `${width}%`;
  return span;
}

function linkButton(label: string, onClick: () => void): HTMLButtonElement {
  return el('button', { type: 'button', className: 'ghx-loc-link', textContent: label, onclick: onClick });
}

export function createPanel(sectionClass: string, headingModel: HTMLElement | null, classic: boolean): HTMLElement {
  // Shallow clone keeps the model's classes and data-* attributes, not its content.
  const heading = (headingModel?.cloneNode(false) as HTMLElement | undefined) ?? el('h2', { className: 'h4 mb-3' });
  heading.removeAttribute('id');
  heading.textContent = 'Lines of code';
  const body = el('div', { className: 'ghx-loc-body' });

  if (classic) {
    const row = el('div', { className: sectionClass || 'BorderGrid-row' }, [
      el('div', { className: 'BorderGrid-cell' }, [heading, body]),
    ]);
    row.setAttribute(PANEL_ATTR, '');
    return row;
  }
  const section = el('div', { className: `${sectionClass} ghx-loc` }, [heading, body]);
  section.setAttribute(PANEL_ATTR, '');
  return section;
}

export function renderPanel(panel: HTMLElement, state: PanelState, actions: PanelActions): void {
  const body = panel.querySelector<HTMLElement>('.ghx-loc-body');
  if (!body) return;
  body.replaceChildren(...renderBody(state, actions));
}

function renderBody(state: PanelState, actions: PanelActions): Node[] {
  switch (state.kind) {
    case 'loading':
      return [
        el('p', {
          className: 'ghx-loc-muted',
          textContent: state.bytes ? `Counting… ${formatBytes(state.bytes)} read` : 'Counting lines…',
        }),
      ];
    case 'result':
      return renderResult(state.result, actions);
    case 'error':
      return renderError(state, actions);
  }
}

function renderResult(result: LocResult, actions: PanelActions): Node[] {
  const { totalLines, totalFiles, languages } = result;
  if (totalLines === 0) {
    return [el('p', { className: 'ghx-loc-muted', textContent: 'No source files recognised.' })];
  }

  const listed = languages.slice(0, MAX_LISTED);
  const rest = languages.slice(MAX_LISTED);
  if (rest.length) {
    listed.push({
      name: 'Other',
      color: '#8b949e',
      lines: rest.reduce((s, l) => s + l.lines, 0),
      files: rest.reduce((s, l) => s + l.files, 0),
    });
  }

  const total = el('p', { className: 'ghx-loc-total' }, [
    el('strong', { textContent: formatNumber(totalLines) }),
    ` lines · ${formatNumber(totalFiles)} files`,
  ]);

  const bar = el(
    'div',
    { className: 'ghx-loc-bar' },
    listed.map((l) =>
      Object.assign(swatch('ghx-loc-segment', l.color, (l.lines / totalLines) * 100), {
        title: `${l.name}: ${formatNumber(l.lines)} lines`,
      }),
    ),
  );

  const list = el(
    'ul',
    { className: 'ghx-loc-list' },
    listed.map((l) =>
      el('li', { title: `${formatNumber(l.files)} files` }, [
        swatch('ghx-loc-dot', l.color),
        el('span', { className: 'ghx-loc-name', textContent: l.name }),
        el('span', { className: 'ghx-loc-lines', textContent: formatNumber(l.lines) }),
        el('span', { className: 'ghx-loc-pct', textContent: formatPercent(l.lines, totalLines) }),
      ]),
    ),
  );

  const footer = el('p', { className: 'ghx-loc-footer ghx-loc-muted' }, [
    `${result.ref} @ ${result.sha.slice(0, 7)}${result.cached ? ' (cached)' : ''} · `,
    linkButton('Recount', actions.recount),
  ]);

  return [total, bar, list, footer];
}

function renderError(state: Extract<PanelState, { kind: 'error' }>, actions: PanelActions): Node[] {
  const message = el('p', { className: 'ghx-loc-muted', textContent: state.message });
  switch (state.code) {
    case 'auth_required':
    case 'bad_token':
      return [message, linkButton('Open extension settings', actions.openSettings)];
    case 'too_large':
      return [
        el('p', {
          className: 'ghx-loc-muted',
          textContent: `Repository is ${formatBytes((state.repoSizeKb ?? 0) * 1024)}; counting downloads all of it.`,
        }),
        linkButton('Count anyway', actions.countAnyway),
      ];
    default:
      return [message, linkButton('Try again', actions.recount)];
  }
}
