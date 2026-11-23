# W17: Integrarea cu API-ul real și calitatea

| | |
|---|---|
| **Scop** | Toate ecranele merg pe datele reale ale api-ului, nu doar pe mock-uri, și ating ținta de calitate |
| **Fază** | W6 |
| **Depinde de** | W07–W16; api cu endpoint-urile reale (`v0.3.x`, faza A5 a api-ului) |
| **Model AI** | Implementare: **mediu** · Review: **mare** · Debugging greu: **mare** |
| **Durată** | 3–4 zile |

## Ce se construiește

1. **Rulare pe date reale:** în `agridrone-api`, `make up` + `agridrone demo run`; în web, `VITE_USE_MOCKS=false`. Fiecare ecran se parcurge și diferențele se repară:
   - bug în web → se repară aici;
   - răspunsul API e greșit sau incomplet → `api-request` în `agridrone-api`;
   - fixtures-urile nu mai corespund → se regenerează (H2).
2. **Teste Playwright pe API-ul real** (`e2e/real-api/`), rulate în CI:
   - job-ul face checkout la `agridrone-api` pe tag-ul din `api-version.txt`, rulează `make demo-ci`, apoi testele.
3. **Accesibilitate:** navigare completă din tastatură, focus vizibil, contrast, etichete pe controalele hărții, `prefers-reduced-motion`.
4. **Performanță:** code splitting pe rute; MapLibre, ECharts, Uppy și hls.js încărcate numai unde sunt folosite; imagini cu `loading="lazy"`.
5. **Responsive:** toate ecranele MVP utilizabile la 768 px; la 390 px, harta fermei și detaliul parcelei (hartă + KPI) utilizabile.

## Criterii de acceptanță

- [ ] `e2e/real-api/*.spec.ts`: harta fermei, detaliul parcelei, upload, analize, comparație, galerie și rapoarte trec contra api-ului real.
- [ ] `e2e/real-api/kpi-parity.spec.ts`: cardurile KPI = valorile din `GET /parcels/{id}/stats`.
- [ ] `npm run test:a11y` (Lighthouse CI): accesibilitate ≥ 90, performanță ≥ 80 pe detaliul parcelei.
- [ ] `e2e/responsive.spec.ts`: 768 px și 390 px, fără scroll orizontal.
- [ ] `scripts/mock-todos.test.ts`: niciun `TODO api-request` rămas în `src/mocks/` pentru ecranele MVP.

## Prompt de start

```
Implementezi pasul W17 din docs/dev-plan/w17-real-api-quality.md. Pentru fiecare diferență între mock și API-ul real,
spune întâi cine are dreptate conform openapi.json, apoi repară în web sau formulează api-request-ul.
Nu modifica fixtures-urile ca să „treacă” testele.
```

## Capcane

- Diferențele mock ↔ real sunt aproape mereu de format: date (UTC vs. local), `null` vs. câmp lipsă, paginare. Verifică întâi acestea.
- Testele pe API-ul real sunt mai lente și mai fragile. Ele verifică integrarea; logica rămâne testată în Vitest.
