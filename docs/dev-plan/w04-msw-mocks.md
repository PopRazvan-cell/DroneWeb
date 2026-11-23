# W04: Stratul de mock-uri (MSW)

| | |
|---|---|
| **Scop** | Toată aplicația merge fără backend, cu date realiste, iar mock-urile nu se pot abate de la contract |
| **Fază** | W1 |
| **Depinde de** | W03 |
| **Model AI** | Implementare: **mediu** · Review: **mediu** · Fixtures: **mic** |
| **Durată** | 1–2 zile |

## Ce se construiește

1. **MSW** pornit numai când `VITE_USE_MOCKS=true` (în browser și în Vitest). În build-ul de producție, codul MSW nu ajunge în bundle (import dinamic, eliminat de tree-shaking).
2. **Handlere tipate** din `schema.d.ts` (`src/mocks/handlers/*.ts`), câte un fișier pe resursă: `meta`, `farms`, `parcels`, `flights`, `missions`, apoi cele noi în pașii următori.
3. **Fixtures:**
   - acum: scrise de mână în `src/mocks/fixtures/`, minim: o fermă, 3 parcele, 3 zboruri;
   - după **H2**: înlocuite cu ieșirea `agridrone mock export-frontend-fixtures` (JSON + tile-uri PNG mici) din `agridrone-api`, comise ca atare.
4. **Tile-uri mock:** handler pentru URL-urile din tilejson care servește PNG-urile din fixtures (sau un PNG gol în afara zonei).
5. **Scenarii:** `?mock=empty`, `?mock=error`, `?mock=slow` în URL, ca stările goale, de eroare și de încărcare să poată fi văzute și testate.
6. **Convenție pentru endpoint-uri lipsă:** handler marcat `// TODO api-request #<n>`, cu issue deschis în `agridrone-api`.

## Criterii de acceptanță

- [ ] `src/mocks/handlers.test.ts`: fiecare cale de handler există în `openapi.json` (excepție: cele marcate `TODO api-request`, raportate separat).
- [ ] `src/mocks/fixtures.test.ts`: fixtures-urile validează contra schemelor de răspuns din OpenAPI (ex. cu `ajv`).
- [ ] Scenariile `empty`, `error`, `slow` funcționează pe orice pagină.
- [ ] Build-ul de producție nu conține `msw` (verificat cu grep pe `dist/`).

## Prompt de start

```
Implementezi pasul W04 din docs/dev-plan/w04-msw-mocks.md. Handlerele MSW sunt tipate din src/api/schema.d.ts.
Fixtures-urile trebuie să valideze contra schemelor OpenAPI. Nu adăuga handlere pentru endpoint-uri care nu există
în openapi.json fără marcajul TODO api-request.
```

## Capcane

- Mock-urile care „mint” (câmpuri care nu există în API) ascund probleme până la integrare. Validarea contra schemei e obligatorie.
- Service worker-ul MSW poate rămâne înregistrat în browser după ce oprești mock-urile. Dezînregistrează-l explicit când `VITE_USE_MOCKS=false`.
