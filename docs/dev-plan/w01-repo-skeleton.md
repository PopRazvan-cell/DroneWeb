# W01: Scheletul repo-ului `agridrone-web`

| | |
|---|---|
| **Scop** | Un proiect React + TypeScript care pornește, are lint, teste și structura din contracte |
| **Fază** | W0 |
| **Depinde de** | — |
| **Model AI** | Implementare: **mic** · Review: **mediu** |
| **Durată** | 1 zi |

## Ce se construiește

1. **Proiect Vite** (`react-ts`), Node 22 LTS, `npm`. Fișierul `.nvmrc` fixează versiunea de Node.
2. **TypeScript strict:** `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`. Alias de import `@/` → `src/`.
3. **Structura de foldere** din [00-contracts.md](00-contracts.md) §2, cu `.gitkeep` în folderele goale:
   - `src/api/`, `src/mocks/`, `src/features/`, `src/components/`, `src/lib/`, `e2e/`.
4. **Lint și format:**
   - ESLint (flat config) cu `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`;
   - Prettier; regula `no-console` (excepție: `console.error` în boundary-ul de erori).
5. **Teste:**
   - Vitest + Testing Library + `jsdom`, cu `src/test/setup.ts`;
   - Playwright instalat, cu `playwright.config.ts` (Chromium; `webServer` = `vite preview`).
6. **Scripturi npm:** `dev`, `build`, `preview`, `lint`, `format`, `typecheck` (`tsc --noEmit`), `test`, `e2e`.
7. **`.env.example`** cu variabilele din contracte §4. `.gitignore`: `node_modules/`, `dist/`, `.env`, `playwright-report/`, `test-results/`.
8. **`README.md`:** cum se pornește, cu link la `docs/IMPLEMENTATION_PLAN.md` și `docs/dev-plan/00-README.md`.

## Criterii de acceptanță

- [ ] `npm ci && npm run dev` pornește aplicația pe `:5173`.
- [ ] `npm run lint`, `npm run typecheck`, `npm test` și `npm run build` trec.
- [ ] `src/App.test.tsx`: aplicația se randează fără erori.
- [ ] `e2e/smoke.spec.ts`: pagina principală se încarcă, fără erori în consolă.

## Prompt de start

```
Ești senior frontend engineer. Implementezi pasul W01 din docs/dev-plan/w01-repo-skeleton.md
respectând strict docs/dev-plan/00-contracts.md. Nu adăuga biblioteci de UI încă (alegerea e în W05).
Propune întâi lista de fișiere; după confirmare, implementează și rulează lint, typecheck, test, build.
```

## Capcane

- Nu instala MapLibre, ECharts sau Uppy aici. Fiecare intră în pasul care îl folosește, ca dependențele să fie justificate.
- `vite preview` servește build-ul; Playwright trebuie să ruleze pe build, nu pe `dev`, ca să prindă erorile de producție.
