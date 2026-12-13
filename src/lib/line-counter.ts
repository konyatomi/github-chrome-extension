/** Number of leading bytes inspected for NUL bytes when deciding if a file is binary. */
const BINARY_SNIFF_BYTES = 8000;
const NEWLINE = 0x0a;

/**
 * Counts lines of a file that arrives in chunks.
 * A trailing line without "\n" still counts; an empty file has 0 lines.
 */
export class LineCounter {
  private newlines = 0;
  private bytes = 0;
  private lastByte = -1;
  private binary = false;

  push(chunk: Uint8Array): void {
    if (this.binary || chunk.length === 0) return;

    if (this.bytes < BINARY_SNIFF_BYTES) {
      const end = Math.min(chunk.length, BINARY_SNIFF_BYTES - this.bytes);
      if (chunk.subarray(0, end).includes(0)) {
        this.binary = true;
        return;
      }
    }

    for (let i = 0; i < chunk.length; i++) {
      if (chunk[i] === NEWLINE) this.newlines++;
    }
    this.bytes += chunk.length;
    this.lastByte = chunk[chunk.length - 1]!;
  }

  get isBinary(): boolean {
    return this.binary;
  }

  get lines(): number {
    if (this.binary || this.bytes === 0) return 0;
    return this.newlines + (this.lastByte === NEWLINE ? 0 : 1);
  }
}

export function countLines(content: Uint8Array): number {
  const counter = new LineCounter();
  counter.push(content);
  return counter.lines;
}
