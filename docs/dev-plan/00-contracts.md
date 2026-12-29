# 00: Contracte pentru `agridrone-web`

> Atașează fișierul ăsta la **fiecare** sesiune cu un asistent AI în acest repo.
> Contractele complete ale proiectului sunt în `agridrone-api/docs/dev-plan/00-contracts.md`. Aici e doar ce privește web-ul.

## 1. Stack

| Ce             | Alegere                                                                                 |
| -------------- | --------------------------------------------------------------------------------------- |
| Runtime        | Node 22 LTS, `npm`                                                                      |
| Framework      | React 18 + TypeScript (strict) + Vite                                                   |
| Rutare și date | React Router, TanStack Query                                                            |
| Client API     | `openapi-fetch`, cu tipuri generate de `openapi-typescript` din `src/api/openapi.json`  |
| Hărți          | MapLibre GL, `terra-draw` pentru desen, `maplibre-gl-compare` pentru swipe              |
| Grafice        | ECharts                                                                                 |
| UI             | **Mantine** (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`), fixat în W05 |
| Mock API       | MSW (Mock Service Worker)                                                               |
| Upload         | Uppy (`@uppy/core`, `@uppy/dashboard`, `@uppy/tus`)                                     |
| Teste          | Vitest + Testing Library; Playwright pentru e2e                                         |
| Lint / format  | ESLint + Prettier                                                                       |

## 2. Structura repo-ului

```
agridrone-web/
├── CLAUDE.md
├── package.json  vite.config.ts  tsconfig.json  .env.example
├── Dockerfile  docker-compose.yml   # web pe host:7110 → container:8080; restul serviciilor de la 7111+
├── api-version.txt               # tag-ul agridrone-api cu care e compatibil (ex. v0.3.0)
├── src/
│   ├── api/openapi.json          # copie din agridrone-api, actualizată cu `npm run api:sync`
│   ├── api/schema.d.ts           # generat, nu se editează de mână
│   ├── api/client.ts
│   ├── mocks/                    # handlere MSW + fixtures/ (exportate din api)
│   ├── features/                 # câte un folder pe ecran: farm-map/, parcel-detail/, compare/ ...
│   ├── components/               # componente comune (Map, KpiCard, Chart ...)
│   └── lib/
├── e2e/                          # Playwright
└── docs/
    ├── IMPLEMENTATION_PLAN.md    # fazele W0–W8, DoD și teste de gate
    └── dev-plan/
        ├── 00-README.md          # pașii W01–W19 și dependențele
        ├── 00-contracts.md       # acest fișier
        └── w01-*.md … w19-*.md
```

## 3. Reguli de contract cu API-ul

- **Nu inventezi endpoint-uri.** Dacă lipsește ceva în `openapi.json`, îl listezi ca cerere pentru `agridrone-api`.
- `npm run api:sync`:
  - local, copiază `../agridrone-api/openapi/openapi.json`;
  - cu `API_REF=vX.Y.Z`, ia fișierul de la acel tag și actualizează `api-version.txt`;
  - apoi regenerează `schema.d.ts`.
- **Clasele și culorile** vin la rulare din `GET /api/v1/meta/classes`. Nu se scriu în cod. Excepție: fixture-ul MSW.
- **Geometrii:** GeoJSON EPSG:4326. Tile-urile sunt Web Mercator. Web-ul nu calculează arii; le primește de la API.
- **Ortomozaicele** se afișează numai prin tile-uri (tilejson de la API), niciodată ca imagine întreagă.
- **Fișierele** (poze, thumbnail-uri, video, exporturi) vin numai prin URL-urile semnate primite de la API. Web-ul nu construiește singur căi de fișiere.
- **Upload-ul** merge prin tus: întâi `POST /flights/{id}/upload-session`, apoi Uppy trimite la `tus_endpoint` primit, cu `upload_token` în metadate.
- **Erori:** `application/problem+json`; afișezi `title` + `detail`.
- **Paginare:** `limit` / `offset`, cu răspuns `{ items, total }`.
- **Autentificare (dev):** `Authorization: Bearer dev-token`.

## 4. Configurare

| Variabilă        | Exemplu                                  |
| ---------------- | ---------------------------------------- |
| `VITE_API_URL`   | `https://api.agridrone.binarysquad.club` |
| `VITE_USE_MOCKS` | `true` (MSW) sau `false` (API real)      |
| `VITE_DEV_TOKEN` | `dev-token`                              |

**În producție:** `VITE_API_URL` e gol, iar web-ul apelează `/api/...` relativ (același domeniu, în spatele Caddy). Așa aceeași imagine merge pe orice server. `VITE_DEV_TOKEN` nu există în build-ul de producție; autentificarea reală vine din API.

**Deploy:** imaginea `agridrone-web` (nginx cu fișiere statice), pornită de `docker compose` pe server. Repo-ul trebuie să conțină un `docker-compose.yml` care publică serviciul `web` pe portul de host **`7110`** (`7110:8080`); orice alte servicii locale din compose folosesc porturi de host de la **`7111` în sus**. În producție, Caddy face proxy către `127.0.0.1:7110`. Detalii în `agridrone-api/docs/dev-plan/16-deploy.md`.

## 5. Reguli pentru codul scris de asistenți AI

- Componente funcționale + hooks. Datele de pe server trec numai prin TanStack Query, fără `fetch` direct în componente.
- Fiecare componentă cu logică primește un test Vitest.
- Nu se adaugă dependențe noi fără justificare în PR.
- Textele din UI sunt în română, dar adunate într-un singur loc (`src/lib/i18n.ts`), ca să se poată traduce mai târziu.
