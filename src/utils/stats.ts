export const mean = (values: number[]): number | null =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

export const median = (values: number[]): number | null => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export const minOf = (values: number[]): number | null => (values.length ? Math.min(...values) : null);
export const maxOf = (values: number[]): number | null => (values.length ? Math.max(...values) : null);

/** Sample standard deviation (N - 1). */
export const standardDeviation = (values: number[]): number | null => {
  if (values.length < 2) return null;
  const avg = mean(values)!;
  return Math.sqrt(values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / (values.length - 1));
};

export const successiveChanges = (values: number[]): number[] =>
  values.slice(1).map((v, i) => v - values[i]);

export const round = (value: number | null, digits = 2): number | null =>
  value === null ? null : Number(value.toFixed(digits));
