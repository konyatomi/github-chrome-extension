/** Builds small tar archives for tests (ustar headers, optional pax path). */
const enc = new TextEncoder();

function header(name: string, size: number, type: string): Uint8Array {
  const h = new Uint8Array(512);
  h.set(enc.encode(name.slice(0, 100)), 0);
  h.set(enc.encode('0000644\0'), 100);
  h.set(enc.encode(size.toString(8).padStart(11, '0') + '\0'), 124);
  h.set(enc.encode('        '), 148); // checksum placeholder
  h[156] = type.charCodeAt(0);
  h.set(enc.encode('ustar\0' + '00'), 257);
  let sum = 0;
  for (const b of h) sum += b;
  h.set(enc.encode(sum.toString(8).padStart(6, '0') + '\0 '), 148);
  return h;
}

function padded(data: Uint8Array): Uint8Array {
  const out = new Uint8Array(Math.ceil(data.length / 512) * 512);
  out.set(data);
  return out;
}

function paxRecord(key: string, value: string): string {
  const body = ` ${key}=${value}\n`;
  let len = body.length + 1;
  while (`${len}${body}`.length !== len) len++;
  return `${len}${body}`;
}

export interface TarFile {
  path: string;
  content: string | Uint8Array;
  /** Store the path in a pax header (like GitHub does for long paths). */
  pax?: boolean;
}

export function buildTar(files: TarFile[], { globalPax = true } = {}): Uint8Array {
  const blocks: Uint8Array[] = [];
  if (globalPax) {
    const g = enc.encode(paxRecord('comment', 'abc123'));
    blocks.push(header('pax_global_header', g.length, 'g'), padded(g));
  }
  blocks.push(header('repo-abc123/', 0, '5'));
  for (const f of files) {
    const data = typeof f.content === 'string' ? enc.encode(f.content) : f.content;
    if (f.pax) {
      const x = enc.encode(paxRecord('path', f.path));
      blocks.push(header('PaxHeader', x.length, 'x'), padded(x));
      blocks.push(header('truncated-name', data.length, '0'));
    } else {
      blocks.push(header(f.path, data.length, '0'));
    }
    if (data.length) blocks.push(padded(data));
  }
  blocks.push(new Uint8Array(1024));

  const total = blocks.reduce((s, b) => s + b.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const b of blocks) {
    out.set(b, o);
    o += b.length;
  }
  return out;
}

/** Split into irregular chunks to exercise the streaming code paths. */
export function* chunked(data: Uint8Array, sizes = [1, 7, 300, 513, 1024, 4096]): Generator<Uint8Array> {
  let o = 0;
  let i = 0;
  while (o < data.length) {
    const size = sizes[i++ % sizes.length]!;
    yield data.subarray(o, o + size);
    o += size;
  }
}
