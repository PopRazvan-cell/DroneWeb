# Starea implementării

**Ultima actualizare:** 2027-01-01
**Pas curent:** **W10 — Import și desen parcele** (următorul)

Se bifează un pas numai după ce criteriile lui de acceptanță sunt îndeplinite. După fiecare pas:
commit + push, apoi actualizarea acestui fișier.

## Faze

| Fază | Nume                               | Pași    | Stare        |
| ---- | ---------------------------------- | ------- | ------------ |
| W0   | Foundations                        | W01–W02 | ✅ Completat |
| W1   | App shell & mock layer             | W03–W06 | ✅ Completat |
| W2   | Maps & parcel dashboard            | W07–W09 | ✅ Completat |
| W3   | Parcel data & mission planner      | W10–W11 | ☐            |
| W4   | Upload & analyses                  | W12–W13 | ☐            |
| W5   | Compare, gallery, reports          | W14–W16 | ☐            |
| W6   | Real-backend integration & quality | W17     | ☐            |
| W7   | End-to-end demo                    | W18     | ☐            |
| W8   | Production & login                 | W19     | ☐            |

## Pași

| Pas | Componentă                                                      | Stare        |
| --- | --------------------------------------------------------------- | ------------ |
| W01 | [Scheletul repo-ului](w01-repo-skeleton.md)                     | ✅ Completat |
| W02 | [CI și imaginea Docker](w02-ci-docker.md)                       | ✅ Completat |
| W03 | [Contractul API și clientul HTTP](w03-api-client.md)            | ✅ Completat |
| W04 | [Mock-uri MSW](w04-msw-mocks.md)                                | ✅ Completat |
| W05 | [Layout, navigare, componente de bază](w05-app-shell.md)        | ✅ Completat |
| W06 | [Componenta de hartă și legenda](w06-map-base.md)               | ✅ Completat |
| W07 | [Harta fermei](w07-farm-map.md)                                 | ✅ Completat |
| W08 | [Detaliul parcelei](w08-parcel-detail.md)                       | ✅ Completat |
| W09 | [Grafice](w09-charts.md)                                        | ✅ Completat |
| W10 | [Import și desen parcele](w10-parcel-import.md)                 | ⏳ Următorul |
| W11 | [Planificatorul de misiuni](w11-mission-planner.md)             | ☐            |
| W12 | [Upload zbor (Uppy + tus)](w12-flight-upload.md)                | ☐            |
| W13 | [Analize și progres live](w13-analyses-jobs.md)                 | ☐            |
| W14 | [Comparația între zboruri](w14-compare.md)                      | ☐            |
| W15 | [Galeria de poze și video](w15-media-gallery.md)                | ☐            |
| W16 | [Rapoarte și exporturi](w16-reports-exports.md)                 | ☐            |
| W17 | [Integrare cu API-ul real și calitate](w17-real-api-quality.md) | ☐            |
| W18 | [Demo end-to-end](w18-e2e-demo.md)                              | ☐            |
| W19 | [Autentificare și producție](w19-auth-production.md)            | ☐            |

## Note

- **W01:** proiect Vite + React 18 + TypeScript 6 strict (`strict`, `noUncheckedIndexedAccess`,
  `noImplicitOverride`), alias `@/` → `src/`; ESLint 9 flat config (`typescript-eslint`,
  `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `eslint-config-prettier`), cu `no-console`
  interzis global și permis doar pentru `console.error` în `src/components/ErrorBoundary.tsx`;
  Prettier; Vitest + Testing Library + jsdom (`src/test/setup.ts`); Playwright cu Chromium pe
  `vite preview` (`e2e/smoke.spec.ts`). Scripturi npm: `dev`, `build`, `preview`, `lint`, `format`,
  `typecheck`, `test`, `e2e`. Textele UI sunt în `src/lib/i18n.ts`, iar `ErrorBoundary` are test
  propriu. Fără biblioteci de UI (alegerea rămâne pentru W05) și fără MapLibre, ECharts, Uppy sau
  clientul API (intră în pașii lor).
- **Verificări W01:** `npm run lint`, `npm run typecheck`, `npm test` (3 teste în 2 fișiere),
  `npm run build` și `npm run e2e` (1 test Chromium pe build-ul din `dist/`) trec.
  `npm run e2e` necesită în prealabil `npx playwright install chromium`.
- **W02:** `Dockerfile` multi-stage (`node:22-alpine` → `nginx:alpine`), imagine finală non-root
  (`USER nginx`) pe portul `8080`, cu `nginx.conf` propriu: fallback SPA (`try_files $uri
/index.html`), cache `immutable` pentru `/assets/*`, fără cache pentru `index.html`, gzip și
  headere `X-Content-Type-Options` + `Referrer-Policy`. `docker-compose.yml` publică serviciul `web`
  pe host `7110:8080` (fără servicii auxiliare momentan). `ci/docker-smoke.sh` pornește stack-ul pe
  `7110` și verifică `/` și `/parcels/x` (200 + fallback SPA + headere). `scripts/check-bundle-size.mjs`
  verifică bundle-ul principal < 500 kB gzip; scriptul `gate:w0` leagă toate verificările.
  Workflow-uri: `.github/workflows/ci.yml` (lint, typecheck, test, build, bundle, Playwright pe
  build cu artefact la eșec, Docker smoke, Gitleaks), `.github/workflows/release.yml` (tag
  `vX.Y.Z` → build `linux/amd64` + push `ghcr.io/poprazvan-cell/agridrone-web:vX.Y.Z`).
  Singura acțiune terță este `gitleaks/gitleaks-action@v2` (acțiunea oficială a proiectului
  Gitleaks, justificată în workflow; nu există echivalent `actions/*`).
- **Verificări W02:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`,
  `node scripts/check-bundle-size.mjs` și `npm run e2e` trec local; YAML-urile workflow-urilor și
  `docker-compose.yml` sunt validate cu Prettier, iar `ci/docker-smoke.sh` cu `bash -n` (sintaxă).
  Mediul local nu are Docker/`bash` în PATH, deci `docker compose up -d --build` și smoke-ul pe
  portul `7110` nu au putut fi rulate aici; rulează în jobul `docker` din CI, pe host cu Docker.
- **W03:** dependențe noi: `@tanstack/react-query`, `openapi-fetch`, `openapi-typescript`, `tsx`.
  TypeScript a fost coborât de la `^6.0.3` la `^5.9.3` pentru că `openapi-typescript@7.13.0`
  declară peer `typescript@^5.x` (altfel `npm ci`/`npm install` eșuează cu ERESOLVE).
  `src/api/openapi.json` este copiat din `../DroneAPI/openapi/openapi.json` (repo-ul local al
  API-ului; scriptul caută întâi `../agridrone-api`, apoi `../DroneAPI` și acceptă `API_DIR`),
  `api-version.txt` = `v0.0.1`, iar `src/api/schema.d.ts` este generat cu `openapi-typescript` și
  exclus din ESLint/Prettier. `api:sync` acceptă și `API_REF=vX.Y.Z` (descarcă de la
  `API_REPO_RAW_BASE`, implicit `https://raw.githubusercontent.com/PopRazvan-cell/DroneAPI`);
  `api:check` verifică schema generată și existența/formatul `api-version.txt` și a intrat în
  `ci.yml` și `gate:w0`. `src/api/client.ts`: `openapi-fetch` cu `VITE_API_URL` (gol în producție →
  cereri relative), `Authorization: Bearer <VITE_DEV_TOKEN>` doar în `import.meta.env.DEV` (fără
  token hardcodat), `unwrap()` care aruncă `ApiError { status, title, detail, type }` pentru
  răspunsuri non-2xx / `problem+json` și `NetworkError` pentru eșecuri de rețea; `src/api/queryKeys.ts`
  centralizează cheile (`meta.classes()`); `src/lib/queryClient.ts` are `staleTime` 30 s și `retry`
  doar pe `NetworkError` / 5xx, max 2; `useClasses()` (`staleTime: Infinity`) și
  `QueryClientProvider` în `main.tsx`. Teste noi: `client.test.ts`, `useClasses.test.tsx` (inclusiv
  testul că în `src/` nu există culori/tabele de clase hardcodate), `queryClient.test.ts`,
  `scripts/api-check.test.ts` (schema învechită, `api-version.txt` lipsă, sync local, sync cu
  `API_REF` pe fetch simulat).
- **Verificări W03:** `npm run api:sync` (mod local) a copiat `openapi.json` și a regenerat
  `schema.d.ts` identic cu cel generat de CLI; `npm run api:check`, `npm run lint`,
  `npm run typecheck`, `npm test` (20 teste în 6 fișiere), `npm run build` (bundle principal
  ~54 kB gzip, `check-bundle-size` OK) și `npm run e2e` (1 test Chromium) trec. Modul `API_REF=v0.0.1` este
  acoperit de testul cu fetch simulat, dar tag-ul `v0.0.1` nu există încă în remote-ul `DroneAPI`
  (repo-ul API nu are niciun tag), deci descărcarea reală de la tag nu a putut fi rulată; când
  tag-ul va fi publicat, `API_REF=v0.0.1 npm run api:sync` va funcționa fără modificări.
  `make up` în repo-ul API nu a putut fi rulat local (lipsă Docker), deci `useClasses()` împotriva
  API-ului real rămâne de verificat pe hostul cu Docker; forma răspunsului vine din `schema.d.ts`
  generat din `openapi.json`-ul API-ului.
- **W04:** dependențe dev noi: `msw@^3.0.13`, `ajv@^8.21.0`, `ajv-formats@^3.0.1`; `resolveJsonModule`
  activat în `tsconfig.json`. MSW pornește numai la `VITE_USE_MOCKS=true`: în browser prin import
  dinamic în `src/main.tsx` + `src/mocks/browser.ts` (worker-ul `mockServiceWorker.js` este servit
  de pluginul `msw/vite`, activ doar cu mock-uri; în modul fără mock-uri, `main.tsx` dezînregistrează
  explicit un worker rămas), iar în Vitest prin `src/test/setup.ts` + `src/mocks/server.ts`.
  `.env.production` fixează `VITE_USE_MOCKS=false` și `VITE_API_URL=` (chiar dacă `.env` local are
  mock-urile pornite), iar `.env.mock` + `npm run build:mock` produc un build cu MSW.
  `scripts/check-prod-bundle.mjs` verifică în CI și `gate:w0` că build-ul de producție nu conține
  `msw` (nici fișierul worker, nici codul bibliotecii). Handlere tipate din `schema.d.ts` în
  `src/mocks/handlers/`: `meta` (classes, healthz), `farms`, `parcels` (inclusiv crops), `flights`
  (inclusiv capture-summary); toate folosesc căi care există în `openapi.json`, cu wildcard de host
  `*/api/v1/...` ca să meargă și cu `VITE_API_URL` către alt origin. `missions` și tile-urile nu au
  fost adăugate pentru că endpoint-urile lor nu există încă în `openapi.json` (nu se inventează
  endpoint-uri; se adaugă când apar în contract sau cu `// TODO api-request #<n>`).
  Fixtures JSON în `src/mocks/fixtures/` (o fermă, 3 parcele, 3 zboruri, culturi, clase, health,
  capture summary) sunt validate în `src/mocks/fixtures.test.ts` contra schemelor de răspuns din
  OpenAPI cu Ajv (JSON Schema 2020-12 + `ajv-formats`). Scenariile `?mock=empty`, `?mock=error`,
  `?mock=slow` sunt implementate în `src/mocks/scenario.ts` și aplicate tuturor handlerelor
  (`respondWithScenario`). În `useClasses.test.tsx`, testul de culori hardcodate scanează acum și
  JSON-urile, cu excepția explicită a `src/mocks/fixtures/` (permisă de contracte).
- **Verificări W04:** `npm run lint`, `npm run typecheck`, `npm run api:check`, `npm test`
  (42 teste în 9 fișiere) și `npm test` cu `VITE_USE_MOCKS=true` trec; `npm run build` +
  `check-bundle-size` (~54 kB gzip) + `check-prod-bundle` trec; `npm run build:mock` produce
  `mockServiceWorker.js` + chunk-ul MSW (~160 kB gzip) și este respins corect de
  `check-prod-bundle`. Build-ul mock a fost verificat manual în Chromium: `/api/v1/meta/classes` →
  200 cu 9 clase, `/api/v1/farms` → 200 cu 1 fermă, `?mock=error` → 500 `problem+json`,
  `?mock=empty` → listă goală. Scenariul `slow` este verificat în teste cu întârziere redusă.
- **W05:** UI ales și fixat în `docs/dev-plan/00-contracts.md` §1: **Mantine** (`@mantine/core`,
  `@mantine/hooks`, `@mantine/notifications` 8.3.18 — ultima linie compatibilă cu React 18; Mantine
  9 cere React 19) + `react-router-dom` 7.18.8. `src/app/router.tsx` are rutele cu încărcare leneșă
  per ecran (`lazy: () => import(...)`, fiecare modul exportă `Component`): `/` (redirect),
  `/farms/:farmId/map`, `/farms/:farmId/parcels`, `/farms/:farmId/flights`, `/parcels/import`,
  `/parcels/:parcelId`, `/parcels/:parcelId/compare`, `/flights/:flightId/upload`,
  `/flights/:flightId/media`, `/analyses`, `/reports`, `/missions/new`, `/login` (fără AppShell),
  `*` (NotFound). Rutele `/farms/:farmId/parcels` și `/farms/:farmId/flights` au fost adăugate ca
  stub-uri pentru intrările din sidebar. `AppShellLayout` folosește Mantine `AppShell` (sidebar
  Ferme · Parcele · Zboruri · Analize · Rapoarte, header cu `Burger` + selector fermă; sub 768 px
  sidebar-ul devine meniu), `useFarms()` pe `GET /api/v1/farms`, ferma selectată în URL pe rutele
  `/farms/:farmId/*` și în `localStorage` (`agridrone.selectedFarmId`, cu `try/catch`,
  `src/lib/farmStorage.ts`); `RootRedirect` alege ferma salvată dacă există altfel prima fermă și
  are stări `Loading`/`EmptyState`/`ErrorState`. Componente comune: `PageHeader`, `Loading`,
  `EmptyState`, `ErrorState`, `RouteErrorBoundary` (atașat fiecărei rute), `ConfirmDialog`, `Toast`
  (Mantine Notifications), `FarmSelector`. Toate textele și formatările (`formatPct`, `formatArea`,
  `formatHa`, `formatM2`, `formatDate`, `formatDateTime` în `Europe/Bucharest`) sunt în
  `src/lib/i18n.ts`. A doua fermă din `src/mocks/fixtures/farms.json` a fost adăugată pentru e2e.
  `e2e` rulează acum pe `build:mock` (MSW activ) pentru toate testele Playwright; `gate:w0`
  verifică build-ul de producție fără MSW, apoi face `build:mock` pentru `e2e/smoke.spec.ts`.
- **API real în development (2026-12-29):** `npm run dev` folosește acum API-ul real
  `https://api.agridrone.binarysquad.club` (`VITE_USE_MOCKS=false`, `VITE_DEV_TOKEN=dev-token` în
  `.env.development` și `.env.example`). `src/api/openapi.json` și `src/api/schema.d.ts` au fost
  resincronizate din `https://api.agridrone.binarysquad.club/openapi.json` (25 rute, 47 scheme,
  inclusiv `missions`, `missions/plan`, `missions/{id}/export`, `mission-runs`; contractul vechi
  avea 17 rute din clone-ul local `DroneAPI`, în urmă). `api-version.txt` rămâne `v0.0.1`. Am șters
  override-ul local `.env.development.local` care trimitea la `localhost:7100`. Verificat în
  Chromium pe `:5173`: `GET /api/v1/farms?limit=200` → 200 de la API-ul real, redirect la
  `/farms/<id>/map`, selector „Ferma Bărăgan (demo)”, zero erori în consolă. MSW rămâne doar pentru
  teste/e2e (`.env.mock`) și ca opțiune offline (`.env.development.local` cu `VITE_USE_MOCKS=true`).
- **Fix dev după W05 (istoric):** fără `.env` local, `npm run dev` nu avea `VITE_USE_MOCKS=true`,
  deci MSW nu pornea și cererile `/api/v1/...` ajungeau la serverul Vite (HTML în loc de JSON) →
  `NetworkError` („Nu s-a putut contacta API-ul.”). S-a adăugat `.env.development`, încărcat automat
  de Vite în development; acum conține configurația API-ului real de mai sus.
- **Verificări W05:** `npm run lint`, `npm run typecheck`, `npm run api:check`, `npm test`
  (57 teste în 17 fișiere), `npm run build` (bundle principal ~142 kB gzip + CSS ~29 kB gzip,
  `check-bundle-size` și `check-prod-bundle` OK) și `npm run e2e` (5 teste Playwright: smoke +
  sidebar, fermă persistentă între pagini/reload, rute directe, responsive 768/390 fără scroll
  orizontal) trec.
- **W06:** dependență nouă: `maplibre-gl@^6.23.1` (încărcat leneș, doar în chunk-ul hărții; în
  build-ul de producție actual nu intră deloc, pentru că `/dev/map` e exclus și încă niciun ecran de
  producție nu folosește `MapView`). `src/components/map/` conține `MapView` (import dinamic
  MapLibre, stil de bază configurabil `osm` / `none` / `StyleSpecification` / URL, `fitBounds` pe
  GeoJSON 4326 sau bbox, `ScaleControl` metric, atribute, `ResizeObserver`, `map.remove()` la
  unmount și curățare corectă în StrictMode, worker MapLibre v6 încărcat cu `setWorkerUrl` +
  `maplibre-gl-worker.mjs?url`), `RasterLayer` (sursă raster construită exclusiv din tilejson-ul
  primit prin `useTileJson`, opacitate prin `setPaintProperty`, `visible` scoate/readaugă stratul),
  `GeoJsonLayer` (datele 4326 trec direct în MapLibre, fără transformări; `setData` pe același
  obiect; `paint` și `onClick`), `classPaint` (expresie `match` pe `class_code` cu exact codurile și
  culorile primite), `useTileJson` (query cu token dev și rezolvare URL față de `VITE_API_URL`) și
  `getGeoJsonBounds`. `ClassLegend` folosește `useClasses()` și afișează doar clasele vizibile.
  Pagina internă `/dev/map` (rută inclusă doar când `import.meta.env.DEV` sau
  `VITE_USE_MOCKS=true`) afișează ortomozaicul și stratul de apă din fixture-uri + conturul
  parcelelor și legenda; pentru ea există fixture-uri `ortho-tilejson.json`, `water-tilejson.json`
  și tile-uri PNG mici în `src/mocks/fixtures/tiles/` la z15/x18850/y11844–11845, servite de
  `src/mocks/handlers/tiles.ts` (marcat `// TODO api-request`, endpoints de tilejson/tile-uri
  absente din `openapi.json`; `handlers.test.ts` le raportează separat). Am adăugat scriptul
  `gate:w1` (lint, typecheck, api:check, test, build + verificări bundle/prod, build:mock + toate
  testele Playwright).
- **Verificări W06:** `npm run gate:w1` trece: `lint`, `typecheck`, `api:check`, **71 teste în 22
  fișiere**, `build` (bundle principal ~143 kB gzip, fără MSW și fără MapLibre), `build:mock`
  (chunk leneș `maplibre-gl` ~273 kB gzip + worker ~507 kB + `DevMapPage`), **6 teste Playwright**
  (inclusiv `e2e/dev-map.spec.ts`: tile-urile din fixtures se cer la 200, harta e centrată pe
  lat ~44.551 / lon ~27.101, punctul (27.10, 44.55) se proiectează în canvas, legenda arată
  `water` + `wet_soil`, zero erori în consolă). Avertismentul Vite despre chunk > 500 kB se referă
  la chunk-ul leneș MapLibre, exclus din bugetul de bundle principal.
- **W07:** harta fermei refolosește `<MapView>` din W06 (o singură instanță de hartă) cu
  `<GeoJsonLayer>` pentru umplere colorată după KPI și contururi (solid pentru parcele analizate,
  punctat pentru cele fără analiză). `colorScale.ts` centralizează pragurile de produs
  `0–2% / 2–5% / 5–10% / > 10%` (culori verde/galben/portocaliu/roșu, gri pentru valoare lipsă);
  legenda afișează aceleași praguri. `ParcelList` e sortabilă pe nume, suprafață, KPI (indicatorul
  activ) și ultimul zbor, cu valorile lipsă la final; click pe rând apelează `fitBounds` pe
  bounding box-ul parcelei (fără transformări de coordonate). Popup-ul de pe hartă arată nume,
  cultură (din `GET /parcels/{id}/crops`), suprafață (`area_ha` din API, formatat ha), KPI-ul activ
  și data ultimului zbor, plus buton „Deschide parcela”. Comutatorul Apă/Goluri recolorează parcelele
  prin `setData` pe același strat. Datele vin din API-urile existente (`GET /parcels?farm_id=`,
  `GET /flights`, `GET /parcels/{id}/crops`); `GET /farms/{id}/summary` **nu există încă în
  `openapi.json`** (nici pe API-ul live), așa că sumarul KPI vine din fixture-ul nou
  `src/mocks/fixtures/farm-summary.json` (`src/features/farm-map/farmSummary.ts`, marcat
  `TODO api-request`; pentru ID-uri reale diferite de fixture se face fallback demo în ordinea
  parcelor). Cererea `api-request` este documentată în `docs/api-requests.md` (nu am putut deschide
  issue pe GitHub din acest mediu — lipsește `gh`/token). Stările fermă fără parcele (cu link la
  `/parcels/import`), eroare și încărcare sunt tratate în pagină.
- **Verificări W07:** `npm run lint`, `npm run typecheck`, `npm run api:check`, `npm test`
  (**81 teste în 25 fișiere**, inclusiv `colorScale.test.ts`, `ParcelList.test.tsx`,
  `farmSummary.test.ts`), `npm run build` (bundle principal ~143 kB gzip + chunk leneș MapLibre
  ~273 kB gzip + worker; fără MSW în producție) și `npm run e2e` (**7 teste Playwright**, inclusiv
  `e2e/farm-map.spec.ts`: 3 parcele randate/colorate pe hartă după pragurile așteptate, click pe
  parcelă → popup cu „sunflower”, `3,53 ha`, `8,4%`, `23.05.2026`, comutatorul Apă/Goluri schimbă
  culorile și KPI-ul la `1,2%`, butonul „Deschide parcela” navighează la `/parcels/<id>`, zero erori
  în consolă).
- **Verificare producție (2026-12-30):** pe `https://agridrone.binarysquad.club/` a ajuns build-ul
  nou (`index-BMjGDEEq.js`, W07): pagina hărții fermei afișează legenda, lista cu valorile reale din
  API (`gaps_dense 1,05 ha 0,8%`, `gaps_rows 0,59 ha 3,2%`, `water 5,04 ha 8,4%`), popup-ul
  (cultură `sunflower`, suprafață `5,04 ha`, ultimul zbor `23.05.2026`) și comutatorul
  Apă/Goluri (valorile devin `13,2%`, `7,5%`, `1,2%`). S-a găsit însă o problemă de deploy:
  worker-ul MapLibre `.mjs` era servit de nginx cu `Content-Type: application/octet-stream` +
  `X-Content-Type-Options: nosniff`, iar browserul refuza modulul Worker (`Worker failed to load`),
  deci harta nu randa straturile. Fix: `nginx.conf` mapează explicit `application/javascript mjs;`
  (în `http`, lângă `mime.types`), iar `ci/docker-smoke.sh` verifică acum că orice `.mjs` din
  `/assets/` este servit cu Content-Type JavaScript. Necesită un nou deploy pentru a fi activ în
  producție.
- **W08:** ecranul `/parcels/:parcelId` folosește `<MapView>` din W06 și păstrează starea în URL:
  `?flight=<id>&layers=<listă>`; link-ul deschide aceeași vedere, iar schimbarea zborului actualizează
  doar sursele/straturile, nu recrea harta. Harta afișează ortomozaicul zborului selectat exclusiv
  prin tile-uri (`GET /api/v1/orthomosaics/{id}/tilejson?layer=ortho`) și șase straturi comutabile cu
  opacitate — apă, sol ud, goluri, buruieni, depresiuni (DSM din `?layer=dsm`) și conturul parcelei.
  Stratul vectorial folosește `classPaint(classes)` cu codurile/culorile din `GET /meta/classes`;
  click pe o detecție deschide popup cu clasă, suprafață (`area_m2` din API) și încredere. Bara de
  timp listează toate zborurile, cardurile KPI afișează numai valorile existente (`water_pct`,
  `water_area_m2`, `water_zones`, `gap_pct`, `veg_cover_pct`, `weed_pct`) cu diferența față de
  zborul anterior, iar un zbor cu ortomozaic fără analiză are stare clară de procesare (nu eroare).
  Zona de grafice este rezervată pentru W09, iar acțiunile „Compară / Galerie / Export / Zbor nou”
  duc la stub-urile W14/W15/W16/W12. `GET /parcels/{id}/timeline`,
  `GET /analyses/{id}/detections.geojson` și tilejson-ul nu există încă în `openapi.json` (H4): sunt
  simulate în `src/mocks/handlers/parcel-detail.ts` (`TODO api-request`) din fixture-urile
  `parcel-timeline.json` și `detections.json`, iar cererile sunt documentate în `docs/api-requests.md`.
  Pe API-ul real fără aceste endpoint-uri, pagina afișează starea de eroare până la H4.
- **Verificări W08:** `npm run gate:w1` trece: `lint`, `typecheck`, `api:check`, **93 teste în 28
  fișiere** (inclusiv `LayerToggle.test.tsx`, `Timeline.test.tsx`, `KpiCards.test.tsx`, test nou în
  `fixtures.test.ts` și `handlers.test.ts`), `build` (bundle principal 144,33 kB gzip + chunk leneș
  MapLibre 272,90 kB gzip + worker; fără MSW), `build:mock` și **8 teste Playwright** (inclusiv
  `e2e/parcel-detail.spec.ts`: tilejson + tile-uri PNG încărcate, numai URL-uri de tile în Network,
  stratul de apă randat, popup detecție cu `water`, `1.180,4 m²`, `94%`, KPI identice cu fixture-urile,
  bara de timp schimbă zborul/ortomozaicul/detecțiile fără a recrea harta, comutatorul actualizează
  URL-ul, zero erori în consolă).
- **W09:** dependență nouă: `echarts@^6.1.0`, încărcat leneș și modular în
  `src/components/chart/echarts.ts` (`echarts/core` + `LineChart`, `BarChart`, `GridComponent`,
  `LegendComponent`, `TooltipComponent`, `CanvasRenderer`), deci într-un chunk separat. `<Chart>`
  (`src/components/chart/Chart.tsx`) inițializează ECharts după importul dinamic, redimensionează
  cu `ResizeObserver`, aplică tema comună din `chartTheme.ts` (fonturi, paleta din `/meta/classes`,
  temă deschisă/întunecată prin `useComputedColorScheme`) și apelează `dispose()` la unmount.
  Fiecare grafic are titlu, descriere vizibilă și tabel de date ascuns vizual (`VisuallyHidden`)
  pentru cititoarele de ecran; canvas-ul ECharts este `aria-hidden`. Funcțiile pure din
  `src/features/charts/` construiesc opțiunile și tabelele: `evolutionOptions` (linii
  `water_pct`/`gap_pct` sortate după timp, `connectNulls: false`, precipitații pe axa Y secundară),
  `retreatCurveOptions` (ore UTC de la ultima ploaie față de `water_pct`, doar zboruri `post_rain`),
  `zoneHistogramOptions` (distribuția suprafețelor `area_m2` din detecții, bare stivuite pe clase)
  și `parcelComparisonOptions` (bare orizontale cu KPI pe toate parcelele fermei). Culorile
  seriilor și ale barelor vin numai din `/meta/classes`; tooltipurile folosesc `formatRawNumber`
  (toate zecimalele din API, fără rotunjire ascunsă). Integrare: evoluția + curba de retragere în
  detaliul parcelei, comparația pe harta fermei; histograma este pregătită pentru W13. Datele vin
  din `GET /parcels/{id}/stats` și `GET /farms/{id}/weather` (ambele absente încă din
  `openapi.json`/H4): handlere MSW `TODO api-request` în `src/mocks/handlers/charts.ts`, stats
  derivate din `parcel-timeline.json`, vremea din `weather.json`; cererile sunt documentate în
  `docs/api-requests.md`. Am adăugat scriptul `gate:w2` (rulează `gate:w1`).
- **Verificări W09:** `npm run gate:w2` trece: `lint`, `typecheck`, `api:check`, **119 teste în 34
  fișiere** (inclusiv `evolution.test.ts`, `retreatCurve.test.ts`, `zoneHistogram.test.ts`,
  `parcelComparison.test.ts`, `Chart.test.tsx`, `ParcelCharts.test.tsx`), `build` (bundle principal
  145,00 kB gzip + chunk leneș `echarts` 184,18 kB gzip + MapLibre 272,90 kB gzip + worker; fără
  MSW), `build:mock` și **9 teste Playwright** (inclusiv `e2e/charts.spec.ts`: canvas ECharts randat
  pentru evoluție, curbă de retragere și comparația pe fermă, tabelele alternative conțin valorile
  din fixtures `8,4%`, `10,5%`, `22,8 mm`, `24 h`, `72 h`, iar comutatorul Apă/Goluri actualizează
  comparația la `13,2% / 7,5% / 1,2%`; zero erori în consolă).
- **Mediu:** `.nvmrc` fixează Node 22 LTS (conform contractelor); verificările locale au fost rulate
  cu Node 24.22.1 și npm 11, iar în CI se va folosi Node 22.
- **Aliniere cu API-ul:** pașii web depind de handoff-urile H0–H6 din `agridrone-api`. W05 folosește
  mock-urile din W04; endpoint-urile lipsă din `openapi.json` rămân neinventate.
