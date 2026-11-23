# W06: Componenta de hartă și legenda claselor

| | |
|---|---|
| **Scop** | O singură componentă de hartă, refolosită de toate ecranele, care știe să afișeze tile-uri raster și GeoJSON |
| **Fază** | W1 |
| **Depinde de** | W03, W05 |
| **Model AI** | Implementare: **mare** · Review: **mare** |
| **Durată** | 2 zile |

## Ce se construiește

1. **`<MapView>`** (`src/components/map/`), wrapper peste MapLibre GL:
   - se încarcă leneș (MapLibre e mare); fond de hartă: un stil OSM raster sau un stil vectorial gratuit, configurabil;
   - creare și distrugere corectă (`map.remove()` la unmount);
   - API declarativ pentru straturi: `<RasterLayer tilejsonUrl opacity visible />`, `<GeoJsonLayer data paint visible onClick />`;
   - `fitBounds` pe o geometrie; control de scară; atribuire.
2. **Helperi:**
   - `useTileJson(url)`: citește tilejson-ul de la API;
   - `classPaint(classes)`: construiește expresii MapLibre de culoare din `/meta/classes`.
3. **`<ClassLegend>`:** clasele vizibile, cu culorile din `useClasses()`.
4. **Pagină de test internă** `/dev/map` (numai în dev): un ortomozaic din fixtures + un strat de apă, ca să se vadă componenta izolat.

## Criterii de acceptanță

- [ ] `src/components/map/MapView.test.tsx`: montare și demontare fără scurgeri (`remove()` apelat); straturile se adaugă și se scot la schimbarea props-urilor.
- [ ] `src/components/map/classPaint.test.ts`: expresia de culoare conține exact codurile primite.
- [ ] Pe `/dev/map` (MSW), tile-urile din fixtures apar la poziția corectă (lat 44.55, lon 27.10).
- [ ] Nicio geometrie nu e transformată în web: GeoJSON-ul primit (4326) merge direct în MapLibre.

## Prompt de start

```
Ești expert MapLibre GL + React. Implementezi pasul W06 din docs/dev-plan/w06-map-base.md.
Componenta trebuie să fie declarativă și să nu scurgă instanțe de hartă la navigare.
Rasterele se afișează numai din tilejson-ul primit de la API. Culorile claselor numai din /meta/classes.
```

## Capcane

- În React 18 cu `StrictMode`, efectele rulează de două ori în dev: harta se creează de două ori dacă nu e curățată corect.
- Testele cu MapLibre în `jsdom` nu au WebGL. Se mock-uiește `maplibre-gl` în teste unitare; comportamentul real se verifică în Playwright.
