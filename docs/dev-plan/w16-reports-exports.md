# W16: Rapoarte și exporturi

| | |
|---|---|
| **Scop** | Agronomul scoate datele din aplicație: PDF pentru oameni, fișiere GIS pentru utilaje și alte programe |
| **Fază** | W5 |
| **Depinde de** | W08; **H4** (exports, reports) |
| **Model AI** | Implementare: **mic** · Review: **mediu** |
| **Durată** | 2 zile |

## Endpoint-uri folosite

- `GET /analyses/{id}/export?format=geojson|shp|kml|csv`
- `POST /reports` (PDF per parcelă)
- `GET /missions/{id}/export` (deja folosit în W11)

## Ce se construiește

1. **Meniu de export** pe detaliul parcelei și pe detaliul analizei: GeoJSON, Shapefile (zip), KML, CSV, cu numele fișierului construit din parcelă + dată + tip.
2. **Ecranul Rapoarte:**
   - generare PDF pentru o parcelă și un interval (sau o analiză);
   - dacă generarea durează, starea apare ca job (refolosește W13);
   - lista rapoartelor generate, cu descărcare.
3. **Descărcări** prin URL-uri semnate, cu indicator de progres pentru fișierele mari.

## Criterii de acceptanță

- [ ] `src/features/reports/Exports.test.tsx`: fiecare format apelează endpoint-ul corect și primește numele de fișier așteptat.
- [ ] `e2e/reports.spec.ts` (MSW): descărcările PDF și SHP pornesc, cu tipul de conținut corect.
- [ ] Manual, contra api-ului real: Shapefile-ul descărcat se deschide în QGIS.

## Prompt de start

```
Implementezi pasul W16 din docs/dev-plan/w16-reports-exports.md. Fișierele se generează pe server;
web-ul doar le cere și le descarcă. Refolosește infrastructura de job-uri din W13 pentru rapoartele lente.
```

## Capcane

- Nu genera PDF-uri în browser. Raportul oficial e cel de pe server, ca să fie identic indiferent de browser.
