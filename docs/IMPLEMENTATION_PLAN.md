# AgriDrone CV — Web Implementation Plan (frontend developer)

Phased plan for the **`agridrone-web`** repo: the browser app for agronomists (maps, dashboards, upload, mission planner).
The backend has its own plan: [agridrone-api/docs/IMPLEMENTATION_PLAN.md](../../agridrone-api/docs/IMPLEMENTATION_PLAN.md).

Each phase ends with a **gate**: a Definition of Done (DoD) plus tests that must pass. A phase is complete only when `npm run gate:wN` is green in CI and the manual checks are ticked in the phase's last PR.

- Explicit steps W01–W19 (what to build, acceptance criteria, starter prompts, pitfalls): [dev-plan/00-README.md](dev-plan/00-README.md)
- Contracts for this repo: [dev-plan/00-contracts.md](dev-plan/00-contracts.md)
- API contract: `src/api/openapi.json`, synced from a tagged api release (`npm run api:sync`)

---

## Overview

| Phase | Name | Steps | Weeks | Needs from api | Exit demo |
|---|---|---|---|---|---|
| **W0** | Foundations | [W01](dev-plan/w01-repo-skeleton.md), [W02](dev-plan/w02-ci-docker.md) | 1 | H0 `v0.0.1` | Empty app builds, CI green, Docker image published |
| **W1** | App shell & mock layer | [W03](dev-plan/w03-api-client.md)–[W06](dev-plan/w06-map-base.md) | 1–2 | H0 | Navigation, farm selector, class legend from `/meta/classes`, all on MSW |
| **W2** | Maps & parcel dashboard | [W07](dev-plan/w07-farm-map.md)–[W09](dev-plan/w09-charts.md) | 3–4 | H1 `v0.1.0`, H2 fixtures | Farm map + parcel detail with ortho, water layer, KPIs, timeline, charts (mocks) |
| **W3** | Parcel data & mission planner | [W10](dev-plan/w10-parcel-import.md), [W11](dev-plan/w11-mission-planner.md) | 4–5 | H1 | Import/draw a parcel; plan a mission and export KML |
| **W4** | Upload & analyses | [W12](dev-plan/w12-flight-upload.md), [W13](dev-plan/w13-analyses-jobs.md) | 5–6 | H3 `v0.2.0` | Resumable folder upload (Uppy + tus) with progress; live job progress |
| **W5** | Compare, gallery, reports | [W14](dev-plan/w14-compare.md)–[W16](dev-plan/w16-reports-exports.md) | 6–7 | H4 `v0.3.0` | Swipe compare; photo/video gallery; PDF and SHP downloads |
| **W6** | Real-backend integration & quality | [W17](dev-plan/w17-real-api-quality.md) | 7–8 | `v0.3.x` real endpoints | Every screen works with `VITE_USE_MOCKS=false`; a11y and tablet checks pass |
| **W7** | End-to-end demo | [W18](dev-plan/w18-e2e-demo.md) | 8 | H5 `v0.4.0` | Playwright demo suite green in CI against the real api |
| **W8** | Production & login | [W19](dev-plan/w19-auth-production.md) | 9 | H6 auth, `v1.0.0` | Login works on staging; prod image deployed |

```
W0 ─► W1 ─► W2 ─► W3 ─► W4 ─► W5 ─► W6 ─► W7 ─► W8
              (W2–W5 run on MSW first, then switch to real endpoints as api tags land)
```

**Rules**

- A phase starts only when the previous phase's gate is green **and** the handoff it needs exists (at least as OpenAPI stubs).
- `npm run gate:wN` is added in the phase's first PR and stays in CI permanently.
- **Never invent endpoints.** If something is missing in `openapi.json`, open an issue in `agridrone-api` labelled `api-request` and mock it only in MSW, marked `// TODO api-request #<n>`.
- Every screen is built **mock-first** (MSW), then verified against the real api once its tag lands.

---

## What the web developer gets from the api developer

| ID | Tag | Contents | Unblocks |
|---|---|---|---|
| **H0** | `v0.0.1` | `healthz`, `meta/classes`, problem+json errors, dev auth; `docker compose` with `tusd` for local runs | W0, W1 |
| **H1** | `v0.1.0` | Farms, parcels (incl. import), crops, flights, missions (`plan`, CRUD, export) | W2, W3 |
| **H2** | fixtures | `agridrone mock export-frontend-fixtures` output: JSON + small tile PNGs, 3 demo parcels, 3 post-rain flights → committed in `src/mocks/fixtures/` | W2 |
| **H3** | `v0.2.0` stubs → `v0.2.x` | upload-session, tus flow, media, capture summary, analyses, jobs, `/ws/jobs` | W4 |
| **H4** | `v0.3.0` stubs → `v0.3.x` | tiles/tilejson, detections, stats, timeline, farm summary, compare, risk map, exports, reports, weather, media/HLS | W5, W6 |
| **H5** | `v0.4.0` | `make demo-ci` for Playwright in web CI | W7 |
| **H6** | auth tag, `v1.0.0` | login / logout / me; same-origin prod setup | W8 |

---

## Global Definition of Done (every phase)

- [ ] Follows [dev-plan/00-contracts.md](dev-plan/00-contracts.md): no invented endpoints, class colours only from `/meta/classes`, GeoJSON 4326 only, rasters only via tiles, files only via signed URLs.
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` pass.
- [ ] `npm run api:check` passes: `schema.d.ts` matches `src/api/openapi.json`, and `api-version.txt` names an existing api tag.
- [ ] Every component with logic has a Vitest test; every new screen has at least one Playwright test.
- [ ] UI texts live in `src/lib/i18n.ts`; no hard-coded strings in components.
- [ ] Works at ≥ 768 px width (tablet); no horizontal scroll on phone.
- [ ] Loading, empty and error states exist for every data view (error shows problem+json `title` + `detail`).
- [ ] Review by an equal-or-larger model, comments resolved or answered.
- [ ] This phase's gate and all previous gates pass in CI.

---

## W0 — Foundations

**Goal:** the repo builds, tests and ships an image.
**Steps:** W01, W02. **Needs:** H0 (for the first `api:sync`).

**Deliverables**
- Vite + React 18 + TS (strict), ESLint + Prettier, Vitest + Testing Library, Playwright, `.env.example`.
- Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `e2e`, `api:sync`, `api:types`, `api:check`, `gate:w0`.
- `Dockerfile` (build → `nginx:alpine`, SPA fallback) și `docker-compose.yml` care publică web-ul pe host portul `7110` (`7110:8080`); alte servicii locale folosesc porturi de la `7111` în sus. CI publishes `ghcr.io/<org>/agridrone-web:<tag>` (linux/amd64) on tags.
- UI library chosen (Tailwind, Mantine or shadcn) and recorded in the contracts; it does not change afterwards.

**Definition of Done**
- [ ] Global DoD.
- [ ] `npm run api:sync` copies `openapi.json` from `../agridrone-api` and from tag `v0.0.1`.
- [ ] Image `v0.0.1` published; `docker compose up -d --build` serves the app on host port `7110`, and deep links (e.g. `/parcels/123`) don't 404; any auxiliary service uses host ports `7111+`.

**Gate tests — `npm run gate:w0`**

| Test | Pass criterion |
|---|---|
| `src/App.test.tsx` | App renders without crashing |
| `scripts/api-check.test.ts` | Fails when `schema.d.ts` is stale or `api-version.txt` is missing |
| `npm run build` | Production build succeeds; main bundle < 500 kB gzip (excluding MapLibre/ECharts chunks) |
| `e2e/smoke.spec.ts` (against `vite preview`) | Home page loads, no console errors |
| `ci/docker-smoke.sh` | Container serves `/` and `/parcels/x` with 200 on host port `7110` |
| `docker-compose.yml` | Web published on host `7110:8080`; any other service uses host ports from `7111` upwards |

---

## W1 — App shell & mock layer

**Goal:** the skeleton every screen plugs into, running fully on mocks.
**Steps:** W03, W04, W05, W06. **Needs:** H0.

**Deliverables**
- Router with sidebar (Farms · Parcels · Flights · Analyses · Reports), farm selector, dev login (`VITE_DEV_TOKEN`).
- `openapi-fetch` client with auth header, problem+json error mapping, TanStack Query setup (retry, stale times).
- MSW wired behind `VITE_USE_MOCKS`, with handlers typed from `schema.d.ts`; hand-written fixtures until H2 arrives.
- `useClasses()` hook from `/meta/classes`; shared `ClassLegend`; `i18n.ts`; shared `Map` component (MapLibre wrapper) with base layer.

**Definition of Done**
- [ ] Global DoD.
- [ ] Switching `VITE_USE_MOCKS` between true and false changes nothing in the code paths of components.
- [ ] With the real api from `make up` (H0), the class legend renders from `/meta/classes`.

**Gate tests — `npm run gate:w1`**

| Test | Pass criterion |
|---|---|
| `src/api/client.test.ts` | Adds `Authorization`; maps a problem+json 404 to a typed error with `title`/`detail` |
| `src/lib/useClasses.test.tsx` | Colours come from the API response; no hard-coded class table in `src/` (lint rule or grep test) |
| `src/mocks/handlers.test.ts` | Every MSW handler path exists in `openapi.json` |
| `src/components/Map.test.tsx` | Map mounts and unmounts without leaking (MapLibre `remove()` called) |
| `e2e/navigation.spec.ts` (MSW) | Each sidebar entry routes to its page; farm selector persists across pages |

---

## W2 — Maps & parcel dashboard

**Goal:** the core value: see where the water and gaps are, and how they change.
**Steps:** W07, W08, W09. **Needs:** H1, H2.

**Deliverables**
- Farm map: parcels coloured by latest `water_pct` / `gap_pct` (toggle), popup with KPIs, sortable side list.
- Parcel detail: ortho via tilejson; toggleable layers (water, wet soil, gaps, weeds, depressions) with opacity; flight timeline bar; KPI cards; ECharts evolution chart (`water_pct` + rainfall bars on a secondary axis); retreat curve after rain.
- Fixtures from H2 committed under `src/mocks/fixtures/`.

**Definition of Done**
- [ ] Global DoD.
- [ ] KPI values shown equal the fixture values exactly (no rounding drift beyond the display format).
- [ ] Ortho is shown only via tiles; no full-image download in the network tab.
- [ ] Charts follow the class colours from `/meta/classes`.

**Gate tests — `npm run gate:w2`**

| Test | Pass criterion |
|---|---|
| `src/features/farm-map/colorScale.test.ts` | `water_pct` / `gap_pct` → colour buckets as specified |
| `src/features/parcel-detail/LayerToggle.test.tsx` | Toggling a layer shows/hides it; opacity updates the paint property |
| `src/features/parcel-detail/Timeline.test.tsx` | Selecting a flight switches the ortho and layers to that flight |
| `src/features/parcel-detail/KpiCards.test.tsx` | Formats %, m², ha in Romanian locale; empty state when no analysis |
| `src/features/charts/evolution.test.ts` | Series built from fixtures: sorted by time, rainfall on the secondary axis |
| `e2e/farm-map.spec.ts` (MSW) | 3 parcels coloured; click → popup with KPIs; list sorts |
| `e2e/parcel-detail.spec.ts` (MSW) | Ortho tiles load, water layer visible, KPI cards match fixtures, timeline switches flights |

---

## W3 — Parcel data & mission planner

**Goal:** get parcels into the system and plan flights over them.
**Steps:** W10, W11. **Needs:** H1.

**Deliverables**
- Import GeoJSON / KML / zipped SHP → preview on map → confirm; manual polygon drawing (`terra-draw`); validation errors from the API shown inline.
- Planner: pick parcel, altitude/overlaps/speed, call `POST /missions/plan` (preview), show lines + photo points + estimates (time, photos, batteries), save, export JSON / KML / Litchi CSV.

**Definition of Done**
- [ ] Global DoD.
- [ ] Both screens tested against the real api `v0.1.0`, not only mocks.
- [ ] The web never computes areas or flight lines itself; it shows what the API returns.

**Gate tests — `npm run gate:w3`**

| Test | Pass criterion |
|---|---|
| `src/features/parcel-import/ImportPreview.test.tsx` | Preview renders the uploaded geometry; API validation error shown with its `detail` |
| `src/features/parcel-import/Draw.test.tsx` | Drawn polygon emitted as GeoJSON 4326 with a closed ring |
| `src/features/planner/PlannerForm.test.tsx` | Parameter changes trigger a debounced preview request |
| `e2e/import-parcel.spec.ts` (MSW) | Import GeoJSON → parcel appears on the farm map |
| `e2e/planner.spec.ts` (MSW) | Plan → lines and points visible, estimates shown → KML download starts |
| `e2e/real-api/parcels.spec.ts` (local api `v0.1.0`, manual or nightly) | Import + plan work against the real api |

---

## W4 — Upload & analyses

**Goal:** bring a flight's photos in and watch them being processed.
**Steps:** W12, W13. **Needs:** H3 (stubs are enough to start).

**Deliverables**
- Upload: folder drag & drop with Uppy (`@uppy/tus`); flow `POST /flights/{id}/upload-session` → tus to the returned endpoint with `upload_token`; per-file progress; resume after a network drop or page reload; capture summary afterwards.
- Analyses: run list with status, live progress via `/ws/jobs` (auto-reconnect), detections table with zoom-to-feature, "re-run with other parameters".

**Definition of Done**
- [ ] Global DoD.
- [ ] Upload of 300 mock photos to the local `tusd` (from api `docker compose`) works; killing the network mid-way and restoring it resumes without re-sending finished files.
- [ ] WebSocket drop is handled: reconnects and refreshes state without a page reload.

**Gate tests — `npm run gate:w4`**

| Test | Pass criterion |
|---|---|
| `src/features/upload/uploadSession.test.ts` | Session requested once per flight; token passed in tus metadata |
| `src/features/upload/UploadList.test.tsx` | Per-file progress, error and retry states render correctly |
| `src/features/analyses/useJobsSocket.test.ts` | Parses job events per the schema; reconnects with backoff |
| `src/features/analyses/DetectionsTable.test.tsx` | Row click calls zoom-to-feature with the right bounds |
| `e2e/upload.spec.ts` (MSW + local tusd) | Folder upload → progress → capture summary |
| `e2e/upload-resume.spec.ts` (local tusd) | Network cut at ~50 % → restored → upload completes, no duplicate files |
| `e2e/analyses.spec.ts` (MSW) | Job progresses to `succeeded` live; detections listed |

---

## W5 — Compare, gallery, reports

**Goal:** the remaining MVP screens.
**Steps:** W14, W15, W16. **Needs:** H4 (stubs are enough to start).

**Deliverables**
- Compare: swipe between two flights (`maplibre-gl-compare`); appeared / disappeared / persistent layers; difference table.
- Gallery: photo points on the map → lightbox; HLS video player (`hls.js`) with poster; paging for 300+ photos; optional video track synced with the map (SRT).
- Reports: generate PDF; download GeoJSON / SHP / KML / CSV; risk map layer on parcel detail.

**Definition of Done**
- [ ] Global DoD.
- [ ] All media loads via signed URLs from the API; an expired URL is refreshed transparently.
- [ ] Gallery with 300 photos scrolls smoothly (no more than one page of thumbnails loaded ahead).

**Gate tests — `npm run gate:w5`**

| Test | Pass criterion |
|---|---|
| `src/features/compare/diffTable.test.tsx` | Areas and counts rendered from the compare response |
| `src/features/gallery/useSignedUrl.test.ts` | Refetches the URL on 403 once, then shows an error |
| `src/features/gallery/Gallery.test.tsx` | Paging loads the next page on scroll; lightbox keyboard navigation |
| `src/features/reports/Exports.test.tsx` | Each format triggers the right endpoint and filename |
| `e2e/compare.spec.ts` (MSW) | Swipe works; appeared/disappeared layers toggle |
| `e2e/gallery.spec.ts` (MSW) | Click photo point → lightbox; video plays (HLS fixture) |
| `e2e/reports.spec.ts` (MSW) | PDF and SHP downloads start with correct content type |

---

## W6 — Real-backend integration & quality

**Goal:** everything works against the real api, not just mocks, and meets the quality bar.
**Steps:** W17. **Needs:** `v0.3.x` with real endpoints (A5 done).

**Deliverables**
- Run the whole app with `VITE_USE_MOCKS=false` against `agridrone demo run` data; fix mismatches, filing `api-request` issues where the api is wrong.
- Accessibility pass, tablet and phone layouts, performance pass (code splitting for map and charts).

**Definition of Done**
- [ ] Global DoD.
- [ ] Parcel-detail KPIs equal the api's `parcel_stat` values exactly.
- [ ] Lighthouse accessibility ≥ 90 and performance ≥ 80 on parcel detail.
- [ ] No `TODO api-request` left in MSW handlers for MVP screens (all resolved in the api).

**Gate tests — `npm run gate:w6`**

| Test | Pass criterion |
|---|---|
| `e2e/real-api/*.spec.ts` (CI: api checked out at the pinned tag, `make demo-ci`) | Farm map, parcel detail, upload, analyses, compare, gallery, reports pass against the real api |
| `e2e/real-api/kpi-parity.spec.ts` | KPI cards = `GET /parcels/{id}/stats` values |
| `npm run test:a11y` (Lighthouse CI) | Accessibility ≥ 90, performance ≥ 80 on parcel detail |
| `e2e/responsive.spec.ts` | 768 px: all MVP screens usable; 390 px: map + KPIs usable, no horizontal scroll |
| `scripts/mock-todos.test.ts` | No `TODO api-request` in `src/mocks/` |

---

## W7 — End-to-end demo

**Goal:** the 5-minute demo runs automatically in CI and by hand.
**Steps:** W18. **Needs:** H5 `v0.4.0`.

**Deliverables**
- `e2e/demo.spec.ts` following `docs/demo.md` (written together with the api developer).
- Web CI job: checkout api at `api-version.txt` → `make demo-ci` → build web → Playwright.

**Definition of Done**
- [ ] Global DoD.
- [ ] Demo rehearsed once by hand with both developers.
- [ ] Architecture review findings (run on both repos in A7) that concern web are triaged; critical ones fixed.

**Gate tests — `npm run gate:w7`**

| Test | Pass criterion |
|---|---|
| `e2e/demo.spec.ts` (real api `v0.4.0`) | Farm map → water parcel (layers, KPIs, 24→72 h evolution, swipe) → maize parcel (gaps, SHP export) → live upload → planner KML export |
| All previous gates | `gate:w0` … `gate:w6` still green |

---

## W8 — Production & login

**Goal:** the production build runs on the server behind real authentication.
**Steps:** W19. **Needs:** H6 (auth endpoints), api A8 staging.

**Deliverables**
- Login / logout screens, session-expired handling (redirect to login, then back to the original page), "me" in the header.
- Prod build: same-origin `/api`, no `VITE_DEV_TOKEN`, MSW excluded from the bundle.
- Tag `v1.0.0` image deployed to staging via the api repo's `deploy/`.

**Definition of Done**
- [ ] Global DoD.
- [ ] Prod bundle contains no dev token and no MSW code (checked by test).
- [ ] Smoke test passes against the staging URL.

**Gate tests — `npm run gate:w8`**

| Test | Pass criterion |
|---|---|
| `src/features/auth/Login.test.tsx` | Wrong credentials show the API error; success redirects to the original route |
| `src/api/client.test.ts` (extended) | 401 → redirect to login, once, without a loop |
| `scripts/prod-bundle.test.ts` | Built bundle contains neither `dev-token` nor `msw` |
| `e2e/staging-smoke.spec.ts` (staging URL) | Login → farm map → parcel detail loads tiles → logout |

---

## Coordination with the api developer

- **Weekly sync (30 min):** check handoff dates, raise `api-request` issues, agree on the next tag.
- **Shared timeline** (weeks are indicative):

| Week | Web (this plan) | API | Handoff |
|---|---|---|---|
| 1 | W0, W1 | A0, A1 | H0 `v0.0.1` |
| 2 | W1 | A1 | — |
| 3 | W2 on hand-written mocks | A2 ║ A3 | — |
| 4 | W2, W3 | A2 ║ A3 → A4 stubs | H1 `v0.1.0`, H2 fixtures, H3 `v0.2.0` |
| 5 | W4 | A4 → A5 stubs | H4 `v0.3.0` |
| 6–7 | W5, W6 | A5 ║ A6 | `v0.3.x` real endpoints |
| 8 | W7 | A7 | H5 `v0.4.0` |
| 9 | W8 | A8 | H6 auth, `v1.0.0` |

- **Blocked rule:** if a screen is blocked for more than a day on a missing endpoint, ask for a stub; meanwhile mock it in MSW with a `TODO api-request #<n>` marker.
