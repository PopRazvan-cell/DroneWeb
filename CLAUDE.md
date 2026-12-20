# agridrone-web

Aplicația web (React + TS + MapLibre) pentru AgriDrone CV: hărți, dashboard-uri, upload, planificator de misiuni. Backend-ul e în repo-ul separat `agridrone-api`.

- Contracte obligatorii: [docs/dev-plan/00-contracts.md](docs/dev-plan/00-contracts.md)
- Planul de implementare pe faze W0–W8 (DoD + teste de gate): [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- Pașii expliciți W01–W19: [docs/dev-plan/00-README.md](docs/dev-plan/00-README.md)
- Contractul API: `src/api/openapi.json`. Nu inventa endpoint-uri; actualizezi cu `npm run api:sync`.

Faza curentă: dezvoltare cu MSW (`VITE_USE_MOCKS=true`), apoi contra `agridrone-api` local pe :8000.

Comenzi: `npm run dev` · `npm run lint && npm test` · `npm run e2e`

Git: după fiecare prompt (după ce verificările trec), dă commit și push direct pe `main`; fără branch-uri per pas.
