import { LineCounter } from './line-counter';

/** Notebooks larger than this are counted as plain text instead of being parsed. */
const MAX_NOTEBOOK_BYTES = 20 * 1024 * 1024;

interface NotebookCell {
  cell_type?: string;
  source?: string | string[];
}

const textLines = (text: string) => new TextEncoder().encode(text);

/**
 * Lines of code in a Jupyter notebook: only the source of code cells counts.
 * Outputs, markdown cells and the JSON structure are ignored.
 * Returns null if the text is not a valid notebook.
 */
export function countNotebookCodeLines(text: string): number | null {
  let nb: { cells?: NotebookCell[] };
  try {
    nb = JSON.parse(text);
  } catch {
    return null;
  }
  if (!nb || !Array.isArray(nb.cells)) return null;

  let lines = 0;
  for (const cell of nb.cells) {
    if (cell?.cell_type !== 'code') continue;
    const source = Array.isArray(cell.source) ? cell.source.join('') : (cell.source ?? '');
    const counter = new LineCounter();
    counter.push(textLines(source));
    lines += counter.lines;
  }
  return lines;
}

/** Same interface as LineCounter, but parses the notebook at the end. */
export class NotebookLineCounter {
  private parts: Uint8Array[] = [];
  private size = 0;
  private fallback = new LineCounter();

  push(chunk: Uint8Array): void {
    this.fallback.push(chunk);
    if (this.size <= MAX_NOTEBOOK_BYTES) this.parts.push(chunk.slice());
    this.size += chunk.length;
  }

  get isBinary(): boolean {
    return this.fallback.isBinary;
  }

  get lines(): number {
    if (this.isBinary) return 0;
    if (this.size > MAX_NOTEBOOK_BYTES) return this.fallback.lines;
    const bytes = new Uint8Array(this.size);
    let offset = 0;
    for (const p of this.parts) {
      bytes.set(p, offset);
      offset += p.length;
    }
    return countNotebookCodeLines(new TextDecoder().decode(bytes)) ?? this.fallback.lines;
  }
}
