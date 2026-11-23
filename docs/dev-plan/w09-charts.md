# W09: Grafice (ECharts)

| | |
|---|---|
| **Scop** | Evoluția în timp și comparațiile, ca grafice clare și consecvente |
| **Fază** | W2 |
| **Depinde de** | W08; datele vin cu **H4** (până atunci, fixtures) |
| **Model AI** | Implementare: **mediu** · Review: **mare** (corectitudinea seriilor) |
| **Durată** | 2–3 zile |

## Endpoint-uri folosite

- `GET /parcels/{id}/stats?metric=&from=&to=`
- `GET /farms/{id}/weather?from=&to=`
- `GET /farms/{id}/summary`

## Ce se construiește

1. **`<Chart>`** (`src/components/chart/`): wrapper ECharts încărcat leneș, cu redimensionare automată, temă comună (fonturi, culori din `/meta/classes`, temă întunecată) și `dispose()` la unmount.
2. **Funcții pure care construiesc opțiunile** (`src/features/charts/*.ts`), testabile fără randare:
   - `evolutionOptions`: `water_pct` / `gap_pct` în timp + precipitațiile ca bare pe axa secundară;
   - `retreatCurveOptions`: ore de la ploaie față de `water_pct`, pentru zborurile post-ploaie;
   - `zoneHistogramOptions`: distribuția suprafețelor zonelor detectate;
   - `parcelComparisonOptions`: bare orizontale cu KPI-ul pe toate parcelele fermei.
3. **Integrare:** primele două în detaliul parcelei (W08), al patrulea pe harta fermei (W07), histograma sub tabelul de detecții (W13).
4. **Accesibilitate:** fiecare grafic are un titlu, o descriere text și un tabel de date ascuns vizual, dar citit de screen reader.

## Criterii de acceptanță

- [ ] `src/features/charts/evolution.test.ts`: seriile sunt sortate după timp; precipitațiile sunt pe axa secundară; punctele lipsă nu sunt unite cu linie.
- [ ] `src/features/charts/retreatCurve.test.ts`: axa X în ore față de ploaie, calculată corect din fixtures (24/48/72 h).
- [ ] `src/components/chart/Chart.test.tsx`: `dispose()` apelat la unmount.
- [ ] Valorile din tooltip = valorile din API (fără rotunjiri ascunse).

## Prompt de start

```
Implementezi pasul W09 din docs/dev-plan/w09-charts.md. Separă strict construirea opțiunilor ECharts (funcții
pure, testate) de componenta care randează. Culorile din /meta/classes. Fiecare grafic are alternativă text.
```

## Capcane

- ECharts întreg e mare. Importă numai componentele folosite (`echarts/core` + tipurile de grafic necesare).
- Datele cu timp vin în UTC. Afișarea se face în `Europe/Bucharest`, dar calculele (ore de la ploaie) se fac în UTC.
