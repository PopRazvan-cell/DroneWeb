# AgriDrone CV — pașii pentru `agridrone-web`

Pașii W01–W19 construiesc aplicația web **mock-first**: fiecare ecran merge întâi pe MSW (date mock), apoi pe API-ul real, pe măsură ce `agridrone-api` publică tag-uri.

- Fazele W0–W8, Definition of Done și testele de gate: [../IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md)
- Contractele acestui repo: [00-contracts.md](00-contracts.md)
- Planul backend-ului (pentru context și handoff-uri): [agridrone-api/docs/IMPLEMENTATION_PLAN.md](../../../agridrone-api/docs/IMPLEMENTATION_PLAN.md)

## Cum folosești un pas cu un asistent AI

1. Dai asistentului [00-contracts.md](00-contracts.md) și fișierul pasului.
2. Folosești promptul din „Prompt de start”.
3. Ceri întâi un plan, apoi implementarea.
4. Pasul e gata când toate criteriile de acceptanță trec. Faza e gata când trece `npm run gate:wN`.
5. Review cu un model egal sau mai mare; un branch per pas (ex. `feat/w08-parcel-detail`).

## Pașii

| Pas | Ce | Fază | Depinde de | Handoff api | Model (impl. / review) | Durată |
|---|---|---|---|---|---|---|
| W01 | [Scheletul repo-ului](w01-repo-skeleton.md) | W0 | — | — | Mic / Mediu | 1 zi |
| W02 | [CI și imaginea Docker](w02-ci-docker.md) | W0 | W01 | — | Mediu / Mare | 1 zi |
| W03 | [Contractul API și clientul HTTP](w03-api-client.md) | W1 | W01 | H0 | Mediu / Mare | 1–2 zile |
| W04 | [Mock-uri MSW](w04-msw-mocks.md) | W1 | W03 | H0 | Mediu / Mediu | 1–2 zile |
| W05 | [Layout, navigare, componente de bază](w05-app-shell.md) | W1 | W03, W04 | — | Mediu / Mare | 2 zile |
| W06 | [Componenta de hartă și legenda](w06-map-base.md) | W1 | W03, W05 | — | **Mare** / Mare | 2 zile |
| W07 | [Harta fermei](w07-farm-map.md) | W2 | W06 | H1, H2 | Mediu / Mare | 2 zile |
| W08 | [Detaliul parcelei](w08-parcel-detail.md) | W2 | W06, W07 | H1, H2 | **Mare** / Mare | 4–5 zile |
| W09 | [Grafice](w09-charts.md) | W2 | W08 | (H4) | Mediu / Mare | 2–3 zile |
| W10 | [Import și desen parcele](w10-parcel-import.md) | W3 | W06 | H1 | Mediu / Mare | 2–3 zile |
| W11 | [Planificatorul de misiuni](w11-mission-planner.md) | W3 | W06, W10 | H1 | Mediu / Mare | 3 zile |
| W12 | [Upload zbor (Uppy + tus)](w12-flight-upload.md) | W4 | W05 | H3 | **Mare** / Mare | 3–4 zile |
| W13 | [Analize și progres live](w13-analyses-jobs.md) | W4 | W08, W12 | H3 | Mediu / Mare | 2–3 zile |
| W14 | [Comparația între zboruri](w14-compare.md) | W5 | W08 | H4 | Mediu / Mare | 2–3 zile |
| W15 | [Galeria de poze și video](w15-media-gallery.md) | W5 | W06 | H4 | Mediu / Mediu | 3 zile |
| W16 | [Rapoarte și exporturi](w16-reports-exports.md) | W5 | W08 | H4 | Mic / Mediu | 2 zile |
| W17 | [Integrare cu API-ul real și calitate](w17-real-api-quality.md) | W6 | W07–W16 | A5 gata | Mediu / Mare | 3–4 zile |
| W18 | [Demo end-to-end](w18-e2e-demo.md) | W7 | W17 | H5 | Mediu / Mare | 2 zile |
| W19 | [Autentificare și producție](w19-auth-production.md) | W8 | W18 | H6 | Mediu / Mare | 2–3 zile |

Total: aproximativ 9 săptămâni pentru un dezvoltator.

## Ordinea pe săptămâni

```
Săpt. 1      W01 ─► W02 ─► W03 ─► W04
Săpt. 2      W05 ─► W06
Săpt. 3      W07 ─► W08 (pe fixtures scrise de mână până la H2)
Săpt. 4      W08 ─► W09 ─► W10
Săpt. 5      W11 ─► W12
Săpt. 6      W12 ─► W13 ─► W14
Săpt. 7      W15 ─► W16 ─► W17
Săpt. 8      W17 ─► W18
Săpt. 9      W19
```

## Handoff-urile de la api (rezumat)

| ID | Tag api | Ce aduce |
|---|---|---|
| H0 | `v0.0.1` | `healthz`, `meta/classes`, erori problem+json, `docker compose` cu `tusd` |
| H1 | `v0.1.0` | ferme, parcele, culturi, zboruri, misiuni |
| H2 | — | fixtures din `agridrone mock export-frontend-fixtures` |
| H3 | `v0.2.0` | upload-session, media, capture summary, analize, job-uri, `/ws/jobs` |
| H4 | `v0.3.0` | tile-uri, detecții, statistici, timeline, comparație, risc, exporturi, rapoarte, meteo, HLS |
| H5 | `v0.4.0` | `make demo-ci` |
| H6 | auth, `v1.0.0` | login / logout / me |

Detalii complete în [../IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md).
