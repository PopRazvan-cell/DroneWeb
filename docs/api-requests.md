# Cereri către DroneAPI (`api-request`)

> Nu am putut deschide automat issue-uri pe GitHub din acest mediu (lipsă `gh`/token).
> Acestea trebuie deschise manual în `PopRazvan-cell/DroneAPI` cu eticheta `api-request`.

## 1. Sumar fermă pentru harta fermei (W07)

- **Endpoint cerut:** `GET /api/v1/farms/{farm_id}/summary`
- **Necesar pentru:** W07 — harta fermei, colorarea parcelelor după ultimul `water_pct` / `gap_pct`,
  afișarea valorii KPI în popup și în lista laterală, sortarea după KPI.
- **Răspuns propus (per parcelă):**
  ```json
  {
    "farm_id": "uuid",
    "items": [
      {
        "parcel_id": "uuid",
        "water_pct": 8.4,
        "water_trend_pct": -2.1,
        "gap_pct": 1.2,
        "gap_trend_pct": 0.4
      }
    ]
  }
  ```
  `water_pct` / `gap_pct` sunt `number | null`; `*_trend_pct` sunt diferența față de analiza
  anterioară (opțional).
- **Până la livrare:** web-ul folosește fixture-ul `src/mocks/fixtures/farm-summary.json`
  (marcat `TODO api-request` în `src/features/farm-map/farmSummary.ts`).

## 2. Tilejson și tile-uri raster (W06/W08, H4)

- **Endpoint-uri cerute:** `GET /api/v1/orthomosaics/{orthomosaic_id}/tilejson?layer=ortho|dsm|mask|prob_water`
  și tile-urile raster indicate de `tiles` din răspuns (`{z}/{x}/{y}.png`). `tilejson` trebuie să
  conțină `tiles`, `minzoom`, `maxzoom`, `bounds`, `attribution`; web-ul afișează ortomozaicul și
  DSM-ul exclusiv prin aceste tile-uri (niciodată COG-ul sau o imagine întreagă).
- **Până la livrare:** `/dev/map` folosește `src/mocks/handlers/tiles.ts`, iar pagina parcelei
  folosește `src/mocks/handlers/parcel-detail.ts`; ambele sunt marcate `TODO api-request`.

## 3. Timeline parcelă (W08, H4)

- **Endpoint cerut:** `GET /api/v1/parcels/{parcel_id}/timeline`
- **Necesar pentru:** W08 — bara de timp cu toate zborurile parcelei, ortomozaicul și analiza/KPI
  fiecăruia, diferențele KPI față de zborul anterior și starea „ortomozaic fără analiză încă în
  procesare”.
- **Răspuns propus:**
  ```json
  {
    "parcel_id": "uuid",
    "items": [
      {
        "flight": {
          "id": "uuid",
          "parcel_id": "uuid",
          "flown_at": "2026-05-23T09:00:00Z",
          "type": "post_rain",
          "altitude_m": 80,
          "status": "succeeded",
          "notes": null,
          "created_at": "2026-05-23T12:00:00Z"
        },
        "orthomosaic_id": "uuid | null",
        "analysis_status": "pending | processing | succeeded | failed",
        "analysis": {
          "id": "uuid",
          "status": "succeeded",
          "water_pct": 8.4,
          "water_area_m2": 2965.2,
          "water_zones": 5,
          "gap_pct": 1.2,
          "veg_cover_pct": 72.3,
          "weed_pct": 1.5
        }
      }
    ]
  }
  ```
  `analysis` este `null` cât timp analiza nu există/încă se procesează; câmpurile KPI sunt
  `number | null` și se afișează numai cele existente.
- **Până la livrare:** fixture-ul `src/mocks/fixtures/parcel-timeline.json`, servit de
  `TODO api-request` în `src/mocks/handlers/parcel-detail.ts`.

## 4. GeoJSON detecții pe analiză (W08, H4)

- **Endpoint cerut:** `GET /api/v1/analyses/{analysis_id}/detections.geojson?class={class_name}`
  (`class` opțional; fără el întoarce toate clasele).
- **Necesar pentru:** W08 — straturi comutabile apă / sol ud / goluri / buruieni, colorate din
  `GET /api/v1/meta/classes` și popup cu clasă, suprafață și încredere.
- **Răspuns propus:** `FeatureCollection` GeoJSON EPSG:4326 cu proprietăți pe fiecare feature:
  `class_code` (codul din `/meta/classes`), `area_m2` (calculată de API, nu de web) și
  `confidence` (0..1).
- **Până la livrare:** fixture-ul `src/mocks/fixtures/detections.json`, servit cu
  `Content-Type: application/geo+json` de `TODO api-request` în
  `src/mocks/handlers/parcel-detail.ts`.
