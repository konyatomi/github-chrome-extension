import { detectLanguage } from './languages';
import { LineCounter } from './line-counter';
import { NotebookLineCounter } from './notebook';
import type { OnTarFile } from './tar-stream';

export interface LanguageStat {
  name: string;
  color: string;
  lines: number;
  files: number;
}

export interface LocStats {
  totalLines: number;
  totalFiles: number;
  languages: LanguageStat[];
}

/** Collects per-language line counts from tar entries. */
export class LocAggregator {
  private byLanguage = new Map<string, LanguageStat>();

  /** GitHub tarballs wrap everything in a "<owner>-<repo>-<sha>/" folder. */
  static stripRoot(path: string): string {
    const slash = path.indexOf('/');
    return slash === -1 ? path : path.slice(slash + 1);
  }

  readonly onFile: OnTarFile = (rawPath) => {
    const language = detectLanguage(LocAggregator.stripRoot(rawPath));
    if (!language) return null;

    // Notebooks: count only code-cell lines, not outputs or JSON structure.
    const counter = rawPath.toLowerCase().endsWith('.ipynb') ? new NotebookLineCounter() : new LineCounter();
    return {
      data: (chunk) => counter.push(chunk),
      end: () => {
        if (counter.isBinary) return;
        const stat = this.byLanguage.get(language.name) ?? {
          name: language.name,
          color: language.color,
          lines: 0,
          files: 0,
        };
        const lines = counter.lines;
        stat.lines += lines;
        stat.files += 1;
        this.byLanguage.set(language.name, stat);
      },
    };
  };

  result(): LocStats {
    const languages = [...this.byLanguage.values()]
      .filter((l) => l.lines > 0)
      .sort((a, b) => b.lines - a.lines);
    return {
      totalLines: languages.reduce((sum, l) => sum + l.lines, 0),
      totalFiles: languages.reduce((sum, l) => sum + l.files, 0),
      languages,
    };
  }
}
