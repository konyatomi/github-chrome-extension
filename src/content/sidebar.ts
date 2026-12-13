/**
 * Locates the repository sidebar's "About" section. GitHub ships two layouts
 * (React "PageLayout" with hashed class names and the classic "BorderGrid"),
 * so this relies on structure and the visible heading text, not on classes.
 */
export interface AboutSection {
  section: HTMLElement;
  heading: HTMLElement;
  /** Classic layout: sections are `.BorderGrid-row > .BorderGrid-cell`. */
  classic: boolean;
}

function isVisible(el: HTMLElement): boolean {
  return el.offsetParent !== null || el.getClientRects().length > 0;
}

/**
 * True if the heading's own label is "About". For repository owners GitHub puts
 * an "edit" gear button inside the heading, so the full textContent is longer.
 */
function isAboutHeading(h: HTMLElement): boolean {
  if (h.textContent?.trim() === 'About') return true;
  const walker = h.ownerDocument.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('button, a')) continue;
    const text = node.textContent?.trim();
    if (text) return text === 'About';
  }
  return false;
}

export function findAboutSection(doc: Document = document): AboutSection | null {
  const headings = [...doc.querySelectorAll<HTMLElement>('h2, h3')].filter(
    (h) => isAboutHeading(h) && isVisible(h),
  );

  for (const heading of headings) {
    const classicRow = heading.closest<HTMLElement>('.BorderGrid-row');
    if (classicRow) return { section: classicRow, heading, classic: true };

    // React layout: <div sidebarSection><h2>About</h2>…</div> followed by sibling sections.
    let section = heading.parentElement;
    while (section && section.parentElement && section.parentElement.children.length < 2) {
      section = section.parentElement;
    }
    if (section) return { section, heading, classic: false };
  }
  return null;
}

/** Class names for a new section that should look like the others. */
export function sectionClassName(about: AboutSection): string {
  const model = (about.section.nextElementSibling as HTMLElement | null) ?? about.section;
  return [...model.classList].filter((c) => !/HideWhenNarrow|NarrowOnly/i.test(c)).join(' ');
}

/**
 * Heading of a regular sidebar section, used as a style model. The About heading
 * is styled larger, and Primer styles headings via data-* attributes too.
 */
export function headingModel(about: AboutSection): HTMLElement {
  const next = about.section.nextElementSibling;
  return next?.querySelector<HTMLElement>('h2, h3') ?? about.heading;
}
