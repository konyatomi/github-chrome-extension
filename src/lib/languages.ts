/**
 * Maps file paths to a language name. Paths that should not count as
 * source code (dependencies, build output, lockfiles, minified files)
 * return `null`.
 */

export interface LanguageDef {
  name: string;
  color: string;
}

const L = (name: string, color: string): LanguageDef => ({ name, color });

const TS = L('TypeScript', '#3178c6');
const JS = L('JavaScript', '#f1e05a');
const PY = L('Python', '#3572A5');
const JAVA = L('Java', '#b07219');
const KT = L('Kotlin', '#A97BFF');
const GO = L('Go', '#00ADD8');
const RS = L('Rust', '#dea584');
const C = L('C', '#555555');
const CPP = L('C++', '#f34b7d');
const CS = L('C#', '#178600');
const PHP = L('PHP', '#4F5D95');
const RB = L('Ruby', '#701516');
const SWIFT = L('Swift', '#F05138');
const DART = L('Dart', '#00B4AB');
const SCALA = L('Scala', '#c22d40');
const HTML = L('HTML', '#e34c26');
const CSS = L('CSS', '#663399');
const SCSS = L('SCSS', '#c6538c');
const LESS = L('Less', '#1d365d');
const VUE = L('Vue', '#41b883');
const SVELTE = L('Svelte', '#ff3e00');
const ASTRO = L('Astro', '#ff5a03');
const SQL = L('SQL', '#e38c00');
const SH = L('Shell', '#89e051');
const PS = L('PowerShell', '#012456');
const LUA = L('Lua', '#000080');
const R = L('R', '#198CE7');
const ELIXIR = L('Elixir', '#6e4a7e');
const ERLANG = L('Erlang', '#B83998');
const HASKELL = L('Haskell', '#5e5086');
const OCAML = L('OCaml', '#ef7a08');
const FSHARP = L('F#', '#b845fc');
const CLOJURE = L('Clojure', '#db5855');
const ZIG = L('Zig', '#ec915c');
const PERL = L('Perl', '#0298c3');
const OBJC = L('Objective-C', '#438eff');
const GRAPHQL = L('GraphQL', '#e10098');
const PRISMA = L('Prisma', '#0c344b');
const TF = L('HCL', '#844FBA');
const DOCKER = L('Dockerfile', '#384d54');
const MAKE = L('Makefile', '#427819');
const JSON = L('JSON', '#292929');
const YAML = L('YAML', '#cb171e');
const TOML = L('TOML', '#9c4221');
const XML = L('XML', '#0060ac');
const MD = L('Markdown', '#083fa1');
const MDX = L('MDX', '#fcb32c');
const IPYNB = L('Jupyter Notebook', '#DA5B0B');

const BY_EXTENSION: Record<string, LanguageDef> = {
  ts: TS, tsx: TS, mts: TS, cts: TS,
  js: JS, jsx: JS, mjs: JS, cjs: JS,
  py: PY, pyi: PY,
  java: JAVA,
  kt: KT, kts: KT,
  go: GO,
  rs: RS,
  c: C, h: C,
  cc: CPP, cpp: CPP, cxx: CPP, hpp: CPP, hh: CPP, hxx: CPP,
  cs: CS,
  php: PHP,
  rb: RB, rake: RB,
  swift: SWIFT,
  dart: DART,
  scala: SCALA, sc: SCALA,
  html: HTML, htm: HTML,
  css: CSS,
  scss: SCSS, sass: SCSS,
  less: LESS,
  vue: VUE,
  svelte: SVELTE,
  astro: ASTRO,
  sql: SQL,
  sh: SH, bash: SH, zsh: SH,
  ps1: PS, psm1: PS,
  lua: LUA,
  r: R,
  ex: ELIXIR, exs: ELIXIR,
  erl: ERLANG, hrl: ERLANG,
  hs: HASKELL,
  ml: OCAML, mli: OCAML,
  fs: FSHARP, fsx: FSHARP,
  clj: CLOJURE, cljs: CLOJURE, cljc: CLOJURE,
  zig: ZIG,
  pl: PERL, pm: PERL,
  m: OBJC, mm: OBJC,
  graphql: GRAPHQL, gql: GRAPHQL,
  prisma: PRISMA,
  tf: TF, hcl: TF,
  json: JSON, jsonc: JSON,
  yml: YAML, yaml: YAML,
  toml: TOML,
  xml: XML,
  md: MD, markdown: MD,
  mdx: MDX,
  ipynb: IPYNB,
};

const BY_FILENAME: Record<string, LanguageDef> = {
  dockerfile: DOCKER,
  makefile: MAKE,
  gnumakefile: MAKE,
  gemfile: RB,
  rakefile: RB,
};

/** Directories whose content is never counted (dependencies, build output, caches). */
const IGNORED_DIRS = new Set([
  'node_modules', 'bower_components', 'vendor', 'third_party',
  'dist', 'build', 'out', '.output', '.next', '.nuxt', '.svelte-kit',
  'coverage', '.git', '__pycache__', '.venv', 'venv', 'target',
]);

/** Generated files that would distort the numbers. */
const IGNORED_FILES = new Set([
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock',
  'composer.lock', 'gemfile.lock', 'cargo.lock', 'poetry.lock', 'pipfile.lock',
  'go.sum', 'uv.lock',
]);

export function detectLanguage(path: string): LanguageDef | null {
  const parts = path.split('/').filter(Boolean);
  const file = parts.pop();
  if (!file) return null;
  if (parts.some((dir) => IGNORED_DIRS.has(dir.toLowerCase()))) return null;

  const lower = file.toLowerCase();
  if (IGNORED_FILES.has(lower)) return null;
  if (/\.min\.(js|css)$/.test(lower) || lower.endsWith('.map')) return null;

  const byName = BY_FILENAME[lower] ?? (lower.startsWith('dockerfile.') ? DOCKER : undefined);
  if (byName) return byName;

  const dot = lower.lastIndexOf('.');
  if (dot <= 0) return null;
  return BY_EXTENSION[lower.slice(dot + 1)] ?? null;
}
