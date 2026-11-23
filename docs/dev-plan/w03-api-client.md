# W03: Contractul API și clientul HTTP

| | |
|---|---|
| **Scop** | Web-ul vorbește cu API-ul numai prin tipuri generate din `openapi.json`, cu erori tratate uniform |
| **Fază** | W1 |
| **Depinde de** | W01; **H0** (`agridrone-api` tag `v0.0.1`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 1–2 zile |

## Ce se construiește

1. **`npm run api:sync`** (`scripts/api-sync.ts`):
   - fără argumente: copiază `../agridrone-api/openapi/openapi.json` în `src/api/openapi.json`;
   - cu `API_REF=vX.Y.Z`: descarcă fișierul de la acel tag din repo-ul api și scrie tag-ul în `api-version.txt`;
   - apoi rulează `api:types`.
2. **`npm run api:types`:** `openapi-typescript src/api/openapi.json -o src/api/schema.d.ts`.
3. **`npm run api:check`:** pică dacă `schema.d.ts` nu corespunde cu `openapi.json` sau dacă `api-version.txt` lipsește. Intră în CI.
4. **`src/api/client.ts`:**
   - `openapi-fetch` cu `baseUrl` din `VITE_API_URL` (gol în prod → relativ);
   - middleware care adaugă `Authorization: Bearer <VITE_DEV_TOKEN>` în dev;
   - erorile `application/problem+json` devin `ApiError { status, title, detail, type }`;
   - erorile de rețea devin `NetworkError`.
5. **TanStack Query** (`src/lib/queryClient.ts`):
   - `retry`: numai pe erori de rețea și 5xx, maxim 2;
   - `staleTime` implicit 30 s;
   - chei de query centralizate în `src/api/queryKeys.ts`.
6. **Primul hook:** `useClasses()` pe `GET /meta/classes`, cu `staleTime: Infinity`.

## Criterii de acceptanță

- [ ] `npm run api:sync` funcționează în ambele moduri (local și `API_REF=v0.0.1`).
- [ ] `src/api/client.test.ts`: header-ul de autorizare e adăugat; un 404 problem+json devine `ApiError` cu `title` și `detail`.
- [ ] `src/lib/useClasses.test.tsx`: culorile vin din răspuns.
- [ ] Un test (sau o regulă de lint) verifică că în `src/` nu există o tabelă de clase scrisă de mână.
- [ ] Contra api-ului local (`make up` în `agridrone-api`), `useClasses()` întoarce clasele reale.

## Prompt de start

```
Implementezi pasul W03 din docs/dev-plan/w03-api-client.md respectând docs/dev-plan/00-contracts.md.
Toate tipurile vin din src/api/schema.d.ts generat; nu scrie tipuri de răspuns de mână.
Arată-mi întâi forma lui ApiError și a cheilor de query.
```

## Capcane

- Nu edita niciodată `schema.d.ts` de mână; se suprascrie la sync.
- Componentele nu apelează `fetch` sau `client` direct, ci numai prin hook-uri TanStack Query.
