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

| Script              | Ce face                                                         |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | Pornește serverul de dezvoltare Vite pe `:5173`                 |
| `npm run build`     | Verifică tipurile și construiește build-ul de producție         |
| `npm run preview`   | Servește local build-ul din `dist/`                             |
| `npm run lint`      | Rulează ESLint                                                  |
| `npm run format`    | Formatează codul cu Prettier                                    |
| `npm run typecheck` | Verifică tipurile (`tsc --noEmit`)                              |
| `npm test`          | Rulează testele Vitest + Testing Library                        |
| `npm run e2e`       | Construiește aplicația și rulează testele Playwright (Chromium) |
| `npm run gate:w0`   | Rulează toate verificările fazei W0 (inclusiv Docker smoke)     |

Pentru `npm run e2e`, instalează mai întâi browserul: `npx playwright install chromium`.

## Docker și deploy local

Imaginea se construiește în două stagii (`node:22-alpine` → `nginx:alpine`), rulează ca utilizator
non-root `nginx` pe portul intern `8080` și servește build-ul cu fallback SPA, cache lung pentru
`/assets/*`, fără cache pentru `index.html`, gzip și headere de securitate.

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
  `test`, `build`, verificarea bundle-ului (< 500 kB gzip), Playwright pe build (cu raportul urcat
  ca artifact la eșec), smoke test Docker și `gitleaks`.
- `.github/workflows/release.yml` (pe tag `vX.Y.Z`): construiește imaginea `linux/amd64` și o
  publică în GHCR ca `ghcr.io/poprazvan-cell/agridrone-web:vX.Y.Z`.
- `.github/workflows/deploy.yml`: rulează `deploy.sh` pe server după push-urile pe `main`.

## Variabile de mediu

Vezi [`.env.example`](.env.example):

| Variabilă        | Exemplu                 | Rol                                         |
| ---------------- | ----------------------- | ------------------------------------------- |
| `VITE_API_URL`   | `http://localhost:8000` | URL-ul API-ului (gol în producție → `/api`) |
| `VITE_USE_MOCKS` | `true`                  | `true` = MSW, `false` = API real            |
| `VITE_DEV_TOKEN` | `dev-token`             | Token-ul de dezvoltare (`Authorization`)    |

## Structură

```
src/
├── api/        # contractul OpenAPI, schema generată, clientul HTTP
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
