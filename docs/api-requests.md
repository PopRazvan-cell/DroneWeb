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

- **Endpoint-uri cerute:** `GET /orthomosaics/{id}/tilejson?layer=ortho|dsm|mask|prob_water` și
  tile-urile raster indicate de tilejson.
- **Până la livrare:** `/dev/map` folosește handlere MSW marcate `TODO api-request` în
  `src/mocks/handlers/tiles.ts`.
