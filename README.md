# AgriDrone Web

Aplicația web pentru AgriDrone CV: hărți, dashboard-uri, upload și planificator de misiuni.
Backend-ul trăiește în repo-ul separat `agridrone-api`.

## Cerințe

- Node 22 LTS (vezi [`.nvmrc`](.nvmrc))
- npm

## Pornire rapidă

```bash
npm ci
# copiază .env.example în .env și ajustează valorile dacă e nevoie
npm run dev
```

Aplicația pornește implicit pe `http://localhost:5173`.

## Scripturi

| Script                      | Ce face                                                              |
| --------------------------- | -------------------------------------------------------------------- |
| `npm run dev`               | Pornește serverul de dezvoltare Vite pe `:5173`                      |
| `npm run build`             | Verifică tipurile și construiește build-ul de producție              |
| `npm run build:mock`        | Construiește un build cu MSW activ (mod `mock`, fără backend)        |
| `npm run preview`           | Servește local build-ul din `dist/`                                  |
| `npm run lint`              | Rulează ESLint                                                       |
| `npm run format`            | Formatează codul cu Prettier                                         |
| `npm run typecheck`         | Verifică tipurile (`tsc --noEmit`)                                   |
| `npm test`                  | Rulează testele Vitest + Testing Library                             |
| `npm run e2e`               | Construiește build-ul mock (MSW) și rulează testele Playwright       |
| `npm run api:sync`          | Copiază `openapi.json` (local sau `API_REF`) și regenerează tipurile |
| `npm run api:types`         | Generează `src/api/schema.d.ts` din `src/api/openapi.json`           |
| `npm run api:check`         | Verifică schema generată și `api-version.txt` (rulează în CI)        |
| `npm run check:prod-bundle` | Verifică că build-ul de producție nu conține MSW                     |
| `npm run gate:w0`           | Rulează toate verificările fazei W0 (inclusiv Docker smoke)          |
| `npm run gate:w1`           | Rulează toate verificările fazei W1 (lint, teste, build, e2e)        |
| `npm run gate:w2`           | Rulează verificările fazei W2 (aceleași etape ca `gate:w1`)          |

Pentru `npm run e2e`, instalează mai întâi browserul: `npx playwright install chromium`.

## Contractul API și clientul HTTP

- `src/api/openapi.json` este copia contractului din repo-ul API; `src/api/schema.d.ts` este generat
  din el cu `openapi-typescript` și nu se editează de mână.
- `npm run api:sync` fără argumente copiază `openapi.json` din repo-ul API local
  (`../agridrone-api/openapi/openapi.json`, sau `../DroneAPI/...`, sau `API_DIR`). Cu
  `API_REF=vX.Y.Z` descarcă fișierul de la tag-ul respectiv (bază configurabilă cu
  `API_REPO_RAW_BASE`) și scrie tag-ul în `api-version.txt`. La final regenerează `schema.d.ts`.
- `src/api/client.ts` folosește `openapi-fetch` cu `VITE_API_URL` ca `baseUrl` (gol în producție →
  cereri relative), adaugă `Authorization: Bearer <VITE_DEV_TOKEN>` doar în dezvoltare și transformă
  răspunsurile `problem+json` în `ApiError { status, title, detail, type }`, respectiv erorile de
  rețea în `NetworkError`. Componentele nu apelează direct clientul, ci prin hook-uri TanStack Query
  (cheile sunt în `src/api/queryKeys.ts`; primul hook este `useClasses()`).

## Interfață și navigare

- **UI:** [Mantine](https://mantine.dev/) (`@mantine/core`, `@mantine/hooks`,
  `@mantine/notifications`), alegere fixată în W05 și consemnată în
  `docs/dev-plan/00-contracts.md` §1.
- **Rute:** React Router cu încărcare leneșă per ecran (`src/app/router.tsx`): `/` →
  `/farms/:farmId/map`, plus `/farms/:farmId/parcels`, `/farms/:farmId/flights`,
  `/parcels/import`, `/parcels/:parcelId`, `/parcels/:parcelId/compare`,
  `/flights/:flightId/upload`, `/flights/:flightId/media`, `/analyses`, `/reports`,
  `/missions/new`, `/login` și `*` (NotFound). Ecranele neatinse încă sunt placeholder cu
  `PageHeader` până în pașii lor.
- **Layout:** `AppShell` cu sidebar (Ferme · Parcele · Zboruri · Analize · Rapoarte), header cu
  selector de fermă și conținut; sub 768 px sidebar-ul devine meniu (`Burger`). Ferma selectată
  este în URL pe rutele `/farms/:farmId/*` și reținută în `localStorage`
  (`agridrone.selectedFarmId`, cu `try/catch`).
- **Componente comune** (`src/components/`): `PageHeader`, `Loading`, `EmptyState`, `ErrorState`,
  `RouteErrorBoundary` (per rută), `ConfirmDialog`, `Toast`, `FarmSelector`. Toate textele și
  funcțiile de formatare (`formatPct`, `formatArea`, `formatDate` în `Europe/Bucharest`) sunt în
  `src/lib/i18n.ts`.
- **Hartă:** `MapLibre GL` (încărcat leneș) în `src/components/map/`: `<MapView>` cu `fitBounds`,
  scală metrică și atribute, `<RasterLayer tilejsonUrl opacity visible>` (sursele se construiesc
  numai din tilejson-ul primit de la API), `<GeoJsonLayer data paint visible onClick>` (GeoJSON
  4326 trece direct în MapLibre, fără transformări), `useTileJson`, `classPaint` (culori din
  `/meta/classes`) și `<ClassLegend>`. Ruta internă `/dev/map` (doar în dev / `build:mock`)
  afișează ortomozaicul și stratul de apă din fixture-uri pentru testarea componentei.
- **Harta fermei (`/farms/:farmId/map`):** parcele colorate după pragurile KPI din
  `src/features/farm-map/colorScale.ts` (Apă/Goluri), listă laterală sortabilă, click pe parcelă
  sau pe rând cu zoom, popup cu nume, cultură, suprafață, KPI și data ultimului zbor. Până la
  `GET /farms/{id}/summary` (cerut în [docs/api-requests.md](docs/api-requests.md)) sumarul KPI
  vine din `src/mocks/fixtures/farm-summary.json`.
- **Detaliul parcelei (`/parcels/:parcelId`):** hartă `<MapView>` încadrată pe parcelă cu
  ortomozaicul zborului selectat exclusiv prin tile-uri (`/orthomosaics/{id}/tilejson?layer=ortho`)
  și straturi comutabile cu opacitate — apă, sol ud, goluri, buruieni, depresiuni (DSM din
  `?layer=dsm`) și conturul parcelei. Culorile claselor vin numai din `/meta/classes`; click pe o
  zonă detectată deschide popup-ul cu clasă, suprafață și încredere. Bara de timp listează toate
  zborurile, iar selecția actualizează URL-ul (`?flight=<id>&layers=<listă>`) fără a recrea harta —
  link-ul deschide exact aceeași vedere. Cardurile KPI afișează valorile existente și diferența
  față de zborul anterior; un zbor cu ortomozaic dar fără analiză are o stare clară de procesare.
  Sub KPI sunt graficele ECharts: **evoluția în timp** (`water_pct` / `gap_pct` + precipitații pe
  axa secundară) și **curba de retragere după ploaie** (ore UTC de la ultima ploaie față de
  `water_pct`). Acțiunile „Compară”, „Galerie”, „Export” și „Zbor nou” duc la rutele pașilor
  W14/W15/W16/W12.
- **Grafice ECharts (`src/components/chart/`, `src/features/charts/`):** `echarts@6` este încărcat
  leneș și modular (`echarts/core`, doar `LineChart`, `BarChart`, grid/legend/tooltip, canvas),
  cu redimensionare automată și `dispose()` la unmount. `<Chart>` oferă tema comună (fonturi,
  paleta din `/meta/classes`, temă întunecată) și fiecare grafic are titlu, descriere și un tabel de
  date ascuns vizual pentru cititoarele de ecran. Funcțiile pure `evolutionOptions`,
  `retreatCurveOptions`, `zoneHistogramOptions` și `parcelComparisonOptions` construiesc opțiunile
  fără randare; tooltipurile păstrează valorile brute din API. Pe harta fermei, comparația KPI
  între parcele este un grafic cu bare orizontale; histograma zonelor este pregătită pentru W13.
  Până la H4, `GET /parcels/{id}/stats` și `GET /farms/{id}/weather` sunt servite din fixture-uri
  MSW și documentate în [docs/api-requests.md](docs/api-requests.md).
- **Login dev:** fără ecran; token-ul vine din `VITE_DEV_TOKEN`; `/login` este stub pentru W19.

## Docker și deploy local

Imaginea se construiește în două stagii (`node:22-alpine` → `nginx:alpine`), rulează ca utilizator
non-root `nginx` pe portul intern `8080` și servește build-ul cu fallback SPA, cache lung pentru
`/assets/*`, fără cache pentru `index.html`, gzip și headere de securitate. Fișierele `.mjs`
(worker-ul MapLibre) sunt mapate explicit la `application/javascript`, ca browserul să accepte
Worker-ul de tip module.

```bash
docker compose up -d --build
# aplicația e disponibilă pe http://localhost:7110
```

- `docker-compose.yml` publică serviciul `web` pe host portul **`7110`** (`7110:8080`); orice
  serviciu auxiliar adăugat folosește porturi de host de la **`7111`** în sus.
- `bash ci/docker-smoke.sh` pornește stack-ul pe `7110` și verifică `/` și `/parcels/x` (ambele 200,
  fallback SPA), plus headerele de cache și securitate.
- `Dockerfile` acceptă și build direct: `docker build -t agridrone-web:local .`.

## CI/CD

- `.github/workflows/ci.yml` (pe PR și push pe `main`): `npm ci` cu cache, `lint`, `typecheck`,
  `api:check`, `test`, `build`, verificarea bundle-ului (< 500 kB gzip), Playwright pe build (cu
  raportul urcat ca artifact la eșec), smoke test Docker și `gitleaks`.
- `.github/workflows/release.yml` (pe tag `vX.Y.Z`): construiește imaginea `linux/amd64` și o
  publică în GHCR ca `ghcr.io/poprazvan-cell/agridrone-web:vX.Y.Z`.
- `.github/workflows/deploy.yml`: rulează `deploy.sh` pe server după push-urile pe `main`.

## Mock-uri MSW

> În development, `npm run dev` folosește implicit **API-ul real** (`https://api.agridrone.binarysquad.club`).
> MSW rămâne disponibil pentru teste/e2e și ca opțiune offline (`VITE_USE_MOCKS=true`).

- MSW pornește **numai când `VITE_USE_MOCKS=true`**:
  - în browser: `src/main.tsx` importă dinamic `src/mocks/browser.ts` și pornește worker-ul
    (`mockServiceWorker.js` este servit de pluginul `msw/vite` doar când mock-urile sunt active);
  - în Vitest: `src/test/setup.ts` pornește `src/mocks/server.ts`.
- În producție (`npm run build`), `.env.production` fixează `VITE_USE_MOCKS=false` și
  `VITE_API_URL=`, deci codul MSW și worker-ul sunt eliminate din `dist/` (verificat de
  `npm run check:prod-bundle`). Când `VITE_USE_MOCKS=false`, `main.tsx` dezînregistrează explicit
  un eventual worker `mockServiceWorker.js` rămas din dezvoltare.
- `npm run build:mock` folosește `.env.mock` și produce un build cu MSW activ (util pentru demo/e2e
  fără backend): `npm run build:mock && npm run preview`.
- **Scenarii** în URL-ul paginii: `?mock=empty` (liste goale / 404 pe detalii), `?mock=error`
  (răspunsuri `500 problem+json`) și `?mock=slow` (întârziere de ~1,2 s, pentru stările de loading).
- **Handlere tipate** din `src/api/schema.d.ts` în `src/mocks/handlers/` (`meta`, `farms`,
  `parcels`, `flights`); fiecare cale există în `src/api/openapi.json` (test în
  `src/mocks/handlers.test.ts`). Endpoint-urile `missions`, tile-urile, timeline-ul, detecțiile,
  statisticile și vremea nu sunt încă în `openapi.json`, deci au handlere separate marcate
  `TODO api-request` (`tiles.ts` pentru `/dev/map`, `parcel-detail.ts` pentru W08 și `charts.ts`
  pentru W09).
- **Fixtures** în `src/mocks/fixtures/` (JSON: 2 ferme, 3 parcele, 3 zboruri, culturi, clase,
  health, capture summary, `farm-summary.json` pentru KPI pe parcelă, `parcel-timeline.json`,
  `detections.json` pentru W08 și `weather.json` pentru W09) sunt validate contra schemelor de
  răspuns din OpenAPI cu Ajv în `src/mocks/fixtures.test.ts` unde există schemă (sumarul de fermă,
  timeline-ul, detecțiile și vremea nu au încă schemă în OpenAPI, fiind endpoint-uri
  `TODO api-request`; testele verifică relațiile dintre ele). Pentru `/dev/map` și W08 există și
  fixture-uri de tilejson + tile-uri PNG mici (`src/mocks/fixtures/tiles/`), servite de
  `src/mocks/handlers/tiles.ts` și `src/mocks/handlers/parcel-detail.ts`.

## Variabile de mediu

Vezi [`.env.example`](.env.example):

| Variabilă        | Exemplu                                  | Rol                                         |
| ---------------- | ---------------------------------------- | ------------------------------------------- |
| `VITE_API_URL`   | `https://api.agridrone.binarysquad.club` | URL-ul API-ului (gol în producție → `/api`) |
| `VITE_USE_MOCKS` | `false`                                  | `true` = MSW, `false` = API real            |
| `VITE_DEV_TOKEN` | `dev-token`                              | Token-ul de dezvoltare (`Authorization`)    |

În plus, proiectul are:

- `.env.development` — folosit automat de `npm run dev`: API-ul real
  `https://api.agridrone.binarysquad.club` (`VITE_USE_MOCKS=false`, `VITE_DEV_TOKEN=dev-token`);
- `.env.production` — `VITE_USE_MOCKS=false`, `VITE_API_URL=`, folosit de `npm run build`;
- `.env.mock` — `VITE_USE_MOCKS=true`, folosit de `npm run build:mock` (teste Playwright/MSW).

Pentru a lucra local fără backend, creează `.env.development.local` (ignorat de git) cu
`VITE_USE_MOCKS=true` și `VITE_API_URL=`.

## Structură

```
src/
├── api/        # openapi.json, schema.d.ts generat, client.ts, queryKeys.ts
├── mocks/      # handlere MSW + fixtures
├── features/   # câte un folder pe ecran (farm-map/, parcel-detail/, ...)
├── components/ # componente comune
├── lib/        # utilitare, i18n
└── test/       # setup Vitest
e2e/            # teste Playwright
docs/           # planul de implementare și pașii W01–W19
```

## Documentație

- [Planul de implementare (faze W0–W8, DoD, gate-uri)](docs/IMPLEMENTATION_PLAN.md)
- [Pașii W01–W19 și dependențele](docs/dev-plan/00-README.md)
- [Contractele proiectului](docs/dev-plan/00-contracts.md)
- [Starea implementării](docs/dev-plan/STATUS.md)
