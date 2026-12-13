const numberFormat = new Intl.NumberFormat('en-US');

export const formatNumber = (n: number): string => numberFormat.format(n);

export function formatPercent(part: number, total: number): string {
  if (total === 0) return '0%';
  const pct = (part / total) * 100;
  return pct > 0 && pct < 0.1 ? '<0.1%' : `${pct.toFixed(1)}%`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
