export type KpiBucketKey = 'low' | 'medium' | 'high' | 'critical';

export interface KpiBucket {
  key: KpiBucketKey;
  /** Limita superioară inclusivă pentru bucket; `null` = fără limită. */
  max: number | null;
  color: string;
}

/**
 * Praguri fixe de produs pentru KPI-urile de parcelă (procente, 0–100):
 * 0–2%, 2–5%, 5–10%, > 10%.
 */
export const KPI_COLOR_BUCKETS: readonly KpiBucket[] = [
  { key: 'low', max: 2, color: '#2E7D32' },
  { key: 'medium', max: 5, color: '#F9A825' },
  { key: 'high', max: 10, color: '#EF6C00' },
  { key: 'critical', max: null, color: '#C62828' },
];

export const NO_ANALYSIS_COLOR = '#BDBDBD';
export const NO_ANALYSIS_OUTLINE_COLOR = '#757575';

export function kpiBucket(value: number | null | undefined): KpiBucket | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  for (const bucket of KPI_COLOR_BUCKETS) {
    if (bucket.max === null || value <= bucket.max) {
      return bucket;
    }
  }

  return null;
}

export function kpiColor(value: number | null | undefined): string {
  return kpiBucket(value)?.color ?? NO_ANALYSIS_COLOR;
}
