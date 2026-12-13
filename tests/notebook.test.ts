import { describe, expect, it } from 'vitest';
import { countNotebookCodeLines, NotebookLineCounter } from '@/src/lib/notebook';

const notebook = JSON.stringify({
  cells: [
    { cell_type: 'markdown', source: ['# Title\n', 'Some text\n'] },
    { cell_type: 'code', source: ['import pandas as pd\n', 'df = pd.read_csv("x.csv")\n', 'df.head()'], outputs: [{ text: 'a\nb\nc\n' }] },
    { cell_type: 'code', source: 'print(1)\nprint(2)\n' },
    { cell_type: 'code', source: [] },
  ],
  metadata: {},
  nbformat: 4,
});

describe('countNotebookCodeLines', () => {
  it('counts only code cell source lines', () => {
    expect(countNotebookCodeLines(notebook)).toBe(5);
  });

  it('returns null for invalid notebooks', () => {
    expect(countNotebookCodeLines('not json')).toBeNull();
    expect(countNotebookCodeLines('{"foo": 1}')).toBeNull();
  });
});

describe('NotebookLineCounter', () => {
  it('works on a single-line (minified) notebook split into chunks', () => {
    const bytes = new TextEncoder().encode(notebook);
    const c = new NotebookLineCounter();
    c.push(bytes.subarray(0, 10));
    c.push(bytes.subarray(10));
    expect(c.lines).toBe(5);
  });

  it('falls back to plain line count for invalid JSON', () => {
    const c = new NotebookLineCounter();
    c.push(new TextEncoder().encode('a\nb\n'));
    expect(c.lines).toBe(2);
  });
});
