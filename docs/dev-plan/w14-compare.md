# W14: Comparația între zboruri

| | |
|---|---|
| **Scop** | Ce s-a schimbat între două zboruri: unde a apărut, unde a dispărut și unde a rămas apa sau golurile |
| **Fază** | W5 |
| **Depinde de** | W08; **H4** (`/parcels/{id}/compare`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 2–3 zile |

## Endpoint-uri folosite

- `GET /parcels/{id}/compare?a={analysis_id}&b={analysis_id}`
- `GET /orthomosaics/{id}/tilejson` (pentru ambele zboruri)
- `POST /parcels/{id}/risk-map` (harta de risc pe toate analizele de apă)

## Ce se construiește

1. **Selector A / B:** două zboruri ale parcelei (implicit: ultimele două). Selecția e în URL (`?a=&b=`).
2. **Swipe** (`maplibre-gl-compare`): ortomozaicul A în stânga, B în dreapta, cu straturile de clasă sincronizate.
3. **Straturi de diferență:** apărut, dispărut, persistent, fiecare cu culoare proprie și comutator.
4. **Tabel de diferențe:** suprafață și număr de zone per categorie, plus diferența KPI (ex. `water_pct` 8,2% → 3,1%).
5. **Harta de risc:** buton pe detaliul parcelei care pornește `POST /parcels/{id}/risk-map` și afișează stratul de frecvență (de câte ori a fost apă în fiecare loc).

## Criterii de acceptanță

- [ ] `src/features/compare/diffTable.test.tsx`: suprafețele și numerele vin exact din răspuns.
- [ ] `src/features/compare/useCompareParams.test.ts`: URL ↔ selecție, în ambele sensuri; A = B e refuzat.
- [ ] `e2e/compare.spec.ts` (MSW): swipe-ul funcționează; straturile apărut/dispărut se comută.
- [ ] Cele două hărți rămân sincronizate la zoom și deplasare.

## Prompt de start

```
Implementezi pasul W14 din docs/dev-plan/w14-compare.md. Diferențele (poligoane, suprafețe) vin de la API;
web-ul nu face operații geometrice. Folosește <MapView> pentru ambele hărți din swipe.
```

## Capcane

- Două instanțe MapLibre consumă mult GPU. La ieșirea din ecran, ambele trebuie distruse.
- Zborurile pot avea ortomozaice cu extinderi ușor diferite. Swipe-ul se încadrează pe parcelă, nu pe ortomozaic.
