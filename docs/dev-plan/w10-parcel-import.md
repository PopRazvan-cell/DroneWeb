# W10: Importul și desenarea parcelelor

| | |
|---|---|
| **Scop** | Parcelele ajung în sistem din fișiere existente sau desenate direct pe hartă |
| **Fază** | W3 |
| **Depinde de** | W06; **H1** (`v0.1.0`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 2–3 zile |

## Endpoint-uri folosite

- `POST /parcels/import` (GeoJSON, KML, Shapefile zip)
- `POST /parcels`, `PATCH /parcels/{id}`, `DELETE /parcels/{id}`
- `GET/POST /parcels/{id}/crops`

## Ce se construiește

1. **Import din fișier:** drag & drop sau selecție → upload la `POST /parcels/import` → previzualizare pe hartă a parcelelor detectate, cu nume și suprafață (calculate de API) → bifare → confirmare.
2. **Desen manual** cu `terra-draw`: poligon nou sau editarea unuia existent; rezultatul e GeoJSON 4326 cu inel închis.
3. **Formular de parcelă:** nume, cultură, an agricol, note. Erorile de validare de la API (geometrie invalidă, > 2000 ha, în afara României) apar lângă câmpul sau pe hartă, cu `detail` din problem+json.
4. **Ștergere** cu confirmare.

## Criterii de acceptanță

- [ ] `src/features/parcel-import/ImportPreview.test.tsx`: previzualizarea afișează geometriile; eroarea API apare cu `detail`.
- [ ] `src/features/parcel-import/Draw.test.tsx`: poligonul desenat iese ca GeoJSON 4326, cu inel închis.
- [ ] `e2e/import-parcel.spec.ts` (MSW): import GeoJSON → parcela apare pe harta fermei.
- [ ] Testat manual contra api-ului real `v0.1.0`, cu un fișier GeoJSON, un KML și un Shapefile zip.

## Prompt de start

```
Implementezi pasul W10 din docs/dev-plan/w10-parcel-import.md respectând docs/dev-plan/00-contracts.md.
Web-ul nu parsează Shapefile/KML și nu calculează suprafețe: trimite fișierul la API și afișează ce primește.
```

## Capcane

- Nu parsa fișierele în browser „ca să fie mai rapid”: ar duplica logica (inclusiv Stereo70) care există deja în API.
- `terra-draw` și MapLibre trebuie să folosească aceeași instanță de hartă din `<MapView>`.
