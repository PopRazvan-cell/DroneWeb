# Starea implementării

**Ultima actualizare:** 2026-12-23
**Pas curent:** **W04 — Mock-uri MSW** (următorul)

Se bifează un pas numai după ce criteriile lui de acceptanță sunt îndeplinite. După fiecare pas:
commit + push, apoi actualizarea acestui fișier.

## Faze

| Fază | Nume                               | Pași    | Stare        |
| ---- | ---------------------------------- | ------- | ------------ |
| W0   | Foundations                        | W01–W02 | ✅ Completat |
| W1   | App shell & mock layer             | W03–W06 | ⏳ În lucru  |
| W2   | Maps & parcel dashboard            | W07–W09 | ☐            |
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
| W04 | [Mock-uri MSW](w04-msw-mocks.md)                                | ⏳ Următorul |
| W05 | [Layout, navigare, componente de bază](w05-app-shell.md)        | ☐            |
| W06 | [Componenta de hartă și legenda](w06-map-base.md)               | ☐            |
| W07 | [Harta fermei](w07-farm-map.md)                                 | ☐            |
| W08 | [Detaliul parcelei](w08-parcel-detail.md)                       | ☐            |
| W09 | [Grafice](w09-charts.md)                                        | ☐            |
| W10 | [Import și desen parcele](w10-parcel-import.md)                 | ☐            |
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
- **Mediu:** `.nvmrc` fixează Node 22 LTS (conform contractelor); verificările locale au fost rulate
  cu Node 24.22.1 și npm 11, iar în CI se va folosi Node 22.
- **Aliniere cu API-ul:** pașii web depind de handoff-urile H0–H6 din `agridrone-api`. W04 așteaptă
  H0 (`v0.0.1`) pentru mock-uri; până atunci nu se inventează endpoint-uri.
