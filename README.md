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

Pentru `npm run e2e`, instalează mai întâi browserul: `npx playwright install chromium`.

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
