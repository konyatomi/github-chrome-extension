/**
 * Minimal streaming tar reader (ustar + pax + GNU long names), enough for
 * GitHub's repository tarballs. Content is handed out chunk by chunk, so a
 * whole repository never has to be held in memory.
 */

export interface TarEntryHandler {
  data(chunk: Uint8Array): void;
  end(): void;
}

/** Return a handler to receive the file's content, or null to skip it. */
export type OnTarFile = (path: string, size: number) => TarEntryHandler | null;

const BLOCK = 512;
const decoder = new TextDecoder();

type State =
  | { kind: 'header' }
  | { kind: 'file'; remaining: number; padding: number; handler: TarEntryHandler | null }
  | { kind: 'meta'; type: 'x' | 'L'; remaining: number; padding: number; parts: Uint8Array[] }
  | { kind: 'skip'; remaining: number }
  | { kind: 'done' };

function readString(block: Uint8Array, offset: number, length: number): string {
  const slice = block.subarray(offset, offset + length);
  const nul = slice.indexOf(0);
  return decoder.decode(nul === -1 ? slice : slice.subarray(0, nul));
}

function readSize(block: Uint8Array): number {
  const field = block.subarray(124, 136);
  if (field[0]! & 0x80) {
    // GNU base-256 encoding for files > 8 GB
    let value = 0;
    for (let i = 1; i < field.length; i++) value = value * 256 + field[i]!;
    return value;
  }
  const text = readString(block, 124, 12).trim();
  return text ? parseInt(text, 8) : 0;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

function parsePaxPath(body: Uint8Array): string | undefined {
  // Records look like: "<len> <key>=<value>\n"
  const text = decoder.decode(body);
  for (const line of text.split('\n')) {
    const match = /^\d+ path=(.*)$/.exec(line);
    if (match) return match[1];
  }
  return undefined;
}

const padTo512 = (size: number) => (BLOCK - (size % BLOCK)) % BLOCK;

export class TarStreamReader {
  private state: State = { kind: 'header' };
  private headerBuf = new Uint8Array(BLOCK);
  private headerFill = 0;
  private nextPath: string | undefined;

  constructor(private readonly onFile: OnTarFile) {}

  get finished(): boolean {
    return this.state.kind === 'done';
  }

  push(chunk: Uint8Array): void {
    let offset = 0;
    while (offset < chunk.length && this.state.kind !== 'done') {
      const state = this.state;

      if (state.kind === 'header') {
        const take = Math.min(BLOCK - this.headerFill, chunk.length - offset);
        this.headerBuf.set(chunk.subarray(offset, offset + take), this.headerFill);
        this.headerFill += take;
        offset += take;
        if (this.headerFill === BLOCK) {
          this.headerFill = 0;
          this.handleHeader(this.headerBuf);
        }
        continue;
      }

      if (state.kind === 'skip') {
        const take = Math.min(state.remaining, chunk.length - offset);
        state.remaining -= take;
        offset += take;
        if (state.remaining === 0) this.state = { kind: 'header' };
        continue;
      }

      if (state.kind === 'file' || state.kind === 'meta') {
        const take = Math.min(state.remaining, chunk.length - offset);
        const piece = chunk.subarray(offset, offset + take);
        if (state.kind === 'file') state.handler?.data(piece);
        else state.parts.push(piece.slice());
        state.remaining -= take;
        offset += take;
        if (state.remaining === 0) this.finishEntry(state);
      }
    }
  }

  private handleHeader(block: Uint8Array): void {
    if (block.every((b) => b === 0)) {
      this.state = { kind: 'done' };
      return;
    }

    const size = readSize(block);
    const type = String.fromCharCode(block[156] ?? 0);
    const padding = padTo512(size);

    if (type === 'x' || type === 'L') {
      this.state = { kind: 'meta', type, remaining: size, padding, parts: [] };
      if (size === 0) this.finishEntry(this.state);
      return;
    }

    if (type === '0' || type === '\0') {
      const name = readString(block, 0, 100);
      const prefix = readString(block, 345, 155);
      const path = this.nextPath ?? (prefix ? `${prefix}/${name}` : name);
      this.nextPath = undefined;
      const handler = this.onFile(path, size);
      this.state = { kind: 'file', remaining: size, padding, handler };
      if (size === 0) this.finishEntry(this.state);
      return;
    }

    // Directories, links, global pax headers ('g') etc.: skip the body.
    this.nextPath = undefined;
    const skip = size + padding;
    this.state = skip > 0 ? { kind: 'skip', remaining: skip } : { kind: 'header' };
  }

  private finishEntry(state: Extract<State, { kind: 'file' | 'meta' }>): void {
    if (state.kind === 'file') {
      state.handler?.end();
    } else {
      const body = concat(state.parts);
      this.nextPath =
        state.type === 'x' ? parsePaxPath(body) : readString(body, 0, body.length);
    }
    this.state =
      state.padding > 0 ? { kind: 'skip', remaining: state.padding } : { kind: 'header' };
  }
}
