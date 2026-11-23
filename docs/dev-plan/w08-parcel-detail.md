# W08: Detaliul parcelei

| | |
|---|---|
| **Scop** | Ecranul principal: unde e apa și unde sunt golurile, pe ortomozaic, cu evoluția în timp |
| **Fază** | W2 |
| **Depinde de** | W06, W07; **H1**, **H2**; endpoint-urile de rezultate vin cu **H4** (până atunci, fixtures) |
| **Model AI** | Implementare: **mare** · Review: **mare** |
| **Durată** | 4–5 zile |

## Endpoint-uri folosite

- `GET /parcels/{id}`
- `GET /parcels/{id}/timeline`: zboruri + analize + KPI pe fiecare
- `GET /orthomosaics/{id}/tilejson?layer=ortho|dsm|mask|prob_water`
- `GET /analyses/{id}/detections.geojson?class=`

## Ce se construiește

1. **Harta parcelei** (`<MapView>`), încadrată pe parcelă:
   - ortomozaicul zborului selectat (tile-uri);
   - straturi comutabile, fiecare cu opacitate: apă, sol ud, goluri, buruieni, depresiuni (DSM), conturul parcelei;
   - click pe o zonă detectată → popup cu clasă, suprafață, încredere.
2. **Bara de timp:** toate zborurile parcelei, pe o axă de timp. Selecția unui zbor schimbă ortomozaicul și straturile. Zborul selectat e în URL (`?flight=`).
3. **Carduri KPI** pentru analiza selectată: `water_pct`, `water_area_m2`, `water_zones`, `gap_pct`, `veg_cover_pct`, `weed_pct` (numai cele existente). Fiecare card arată și diferența față de zborul anterior.
4. **Zona de grafice:** loc rezervat pentru W09.
5. **Acțiuni:** „Compară” (W14), „Galerie” (W15), „Export” (W16), „Zbor nou” (W12).

## Criterii de acceptanță

- [ ] `src/features/parcel-detail/LayerToggle.test.tsx`: comutarea arată și ascunde stratul; opacitatea schimbă proprietatea de paint.
- [ ] `src/features/parcel-detail/Timeline.test.tsx`: selecția unui zbor actualizează URL-ul și straturile.
- [ ] `src/features/parcel-detail/KpiCards.test.tsx`: format românesc; diferența față de zborul anterior; stare goală fără analiză.
- [ ] `e2e/parcel-detail.spec.ts` (MSW): tile-urile se încarcă, stratul de apă e vizibil, KPI-urile = fixtures, bara de timp schimbă zborul.
- [ ] În tab-ul Network nu apare nicio descărcare de imagine întreagă (numai tile-uri).

## Prompt de start

```
Ești senior frontend engineer (React + MapLibre). Implementezi pasul W08 din docs/dev-plan/w08-parcel-detail.md.
Starea ecranului (zbor selectat, straturi vizibile) stă în URL, ca un link să deschidă exact aceeași vedere.
Propune întâi împărțirea în componente și hook-uri; apoi implementează. Culorile claselor numai din /meta/classes.
```

## Capcane

- Schimbarea zborului nu trebuie să recreeze harta, doar sursele de straturi.
- Ortomozaicele mari se afișează numai prin tile-uri. Nu descărca niciodată COG-ul în browser.
- Un zbor poate avea ortomozaic fără analiză (încă în procesare). Starea asta trebuie să fie clară, nu o eroare.
