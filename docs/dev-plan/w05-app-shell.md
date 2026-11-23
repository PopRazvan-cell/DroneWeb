# W05: Layout, navigare și componente de bază

| | |
|---|---|
| **Scop** | Scheletul în care intră toate ecranele: navigare, fermă selectată, stări de încărcare și eroare, texte |
| **Fază** | W1 |
| **Depinde de** | W03, W04 |
| **Model AI** | Arhitectură: **mare** · Implementare: **mediu** · Stiluri: **mic** |
| **Durată** | 2 zile |

## Ce se construiește

1. **Alegerea bibliotecii de UI** (Tailwind, Mantine sau shadcn/ui), notată în [00-contracts.md](00-contracts.md) §1. Nu se mai schimbă după acest pas.
2. **Rutare** (React Router), cu încărcare leneșă pe fiecare ecran:

| Rută | Ecran | Pas |
|---|---|---|
| `/` → `/farms/:farmId/map` | Hartă fermă | W07 |
| `/parcels/:parcelId` | Detaliu parcelă | W08 |
| `/parcels/:parcelId/compare` | Comparație | W14 |
| `/parcels/import` | Import parcele | W10 |
| `/flights/:flightId/upload` | Upload zbor | W12 |
| `/flights/:flightId/media` | Galerie | W15 |
| `/analyses` | Analize | W13 |
| `/reports` | Rapoarte | W16 |
| `/missions/new` | Planificator | W11 |
| `/login` | Autentificare | W19 |

3. **Layout:** sidebar (Ferme · Parcele · Zboruri · Analize · Rapoarte), header cu selectorul de fermă, zonă de conținut. Pe < 768 px sidebar-ul devine meniu.
4. **Ferma selectată:** în URL (sursa de adevăr) și reținută în `localStorage` pentru următoarea vizită (cu `try/catch`).
5. **Componente comune** (`src/components/`): `PageHeader`, `Loading`, `EmptyState`, `ErrorState` (afișează `title` + `detail` din `ApiError`), `ErrorBoundary` per rută, `ConfirmDialog`, `Toast`.
6. **Texte:** toate în `src/lib/i18n.ts` (română), cu funcții de formatare: procente, m², ha, date (`Europe/Bucharest`).
7. **Login de dev:** niciun ecran; token-ul vine din `VITE_DEV_TOKEN`. Ecranul real e în W19.

## Criterii de acceptanță

- [ ] `e2e/navigation.spec.ts` (MSW): fiecare intrare din sidebar duce la pagina ei; ferma selectată se păstrează între pagini și după reload.
- [ ] `src/lib/i18n.test.ts`: `formatPct(12.345)` → `12,3%`, `formatArea(15000)` → `1,50 ha`, date în fus orar București.
- [ ] `ErrorState` afișează corect un `ApiError` și un `NetworkError` (test).
- [ ] Layout-ul e utilizabil la 768 px și la 390 px (fără scroll orizontal).

## Prompt de start

```
Ești senior frontend engineer. Implementezi pasul W05 din docs/dev-plan/w05-app-shell.md.
Propune întâi biblioteca de UI (Tailwind / Mantine / shadcn) cu argumente pentru o aplicație cu hărți și tabele,
apoi structura de rute. După confirmare, implementează. Toate textele în src/lib/i18n.ts.
```

## Capcane

- Starea globală minimă: ferma selectată și utilizatorul. Datele de pe server stau numai în TanStack Query, nu în store-uri globale.
- Nu construi ecranele aici, doar rutele și pagini goale cu `PageHeader`.
