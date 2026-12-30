import { describe, expect, it } from 'vitest';
import { buildSummaryByParcel } from './farmSummary';

describe('buildSummaryByParcel', () => {
  it('potrivește sumarul după ID-urile din fixture pentru ferma demo', () => {
    const result = buildSummaryByParcel('11111111-1111-4111-8111-111111111111', [
      { id: '22222222-2222-4222-8222-222222222221' },
      { id: '22222222-2222-4222-8222-222222222223' },
    ]);

    expect(result.get('22222222-2222-4222-8222-222222222221')).toMatchObject({
      water_pct: 8.4,
      gap_pct: 1.2,
    });
    expect(result.get('22222222-2222-4222-8222-222222222223')).toMatchObject({
      water_pct: 0.8,
      gap_pct: 13.2,
    });
  });

  it('folosește valorile demo în ordinea parcelor când API-ul are alte ID-uri', () => {
    const result = buildSummaryByParcel('farm-real', [{ id: 'real-1' }, { id: 'real-2' }]);

    expect(result.get('real-1')).toMatchObject({ parcel_id: 'real-1', water_pct: 8.4 });
    expect(result.get('real-2')).toMatchObject({ parcel_id: 'real-2', water_pct: 3.2 });
  });

  it('potrivește numele cunoscute din API-ul demo la valorile corespunzătoare', () => {
    const result = buildSummaryByParcel('farm-real', [
      { id: 'real-1', name: 'Parcela gaps_dense 3' },
      { id: 'real-2', name: 'Parcela gaps_rows 2' },
      { id: 'real-3', name: 'Parcela water 1' },
    ]);

    expect(result.get('real-1')).toMatchObject({ water_pct: 0.8, gap_pct: 13.2 });
    expect(result.get('real-2')).toMatchObject({ water_pct: 3.2, gap_pct: 7.5 });
    expect(result.get('real-3')).toMatchObject({ water_pct: 8.4, gap_pct: 1.2 });
  });

  it('nu produce valori pentru listă goală de parcele', () => {
    expect(buildSummaryByParcel('farm', []).size).toBe(0);
  });
});
