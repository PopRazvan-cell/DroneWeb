import type { ExpressionSpecification } from 'maplibre-gl';

export const CLASS_PAINT_PROPERTY = 'class_code';
const FALLBACK_COLOR = 'transparent';

export interface ClassPaintEntry {
  code: number;
  color: string | null;
}

export function classPaint(
  classes: readonly ClassPaintEntry[],
  property = CLASS_PAINT_PROPERTY,
): ExpressionSpecification {
  const match: unknown[] = ['match', ['get', property]];

  for (const classInfo of classes) {
    match.push(classInfo.code, classInfo.color ?? FALLBACK_COLOR);
  }

  match.push(FALLBACK_COLOR);
  return match as unknown as ExpressionSpecification;
}
