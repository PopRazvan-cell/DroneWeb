# W02: CI și imaginea Docker

| | |
|---|---|
| **Scop** | Fiecare PR e verificat automat, iar fiecare tag publică o imagine gata de deploy |
| **Fază** | W0 |
| **Depinde de** | W01 |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 1 zi |

## Ce se construiește

1. **GitHub Actions `ci.yml`** (pe PR și pe `main`):
   - `npm ci` cu cache;
   - `lint`, `typecheck`, `test`, `build`;
   - Playwright pe build (`e2e/smoke.spec.ts`), cu raportul salvat ca artifact la eșec;
   - `gitleaks` (fără secrete în cod).
2. **`Dockerfile` multi-stage:**
   - stagiul 1: `node:22-alpine`, `npm ci`, `npm run build`;
   - stagiul 2: `nginx:alpine` cu `dist/` și un `nginx.conf` propriu:
     - fallback SPA: `try_files $uri /index.html`;
     - cache lung (`immutable`) pentru `/assets/*` (au hash în nume); fără cache pentru `index.html`;
     - `gzip` activ; headere de securitate de bază (`X-Content-Type-Options`, `Referrer-Policy`).
   - rulează ca utilizator non-root, pe portul `8080`.
3. **`docker-compose.yml` în rădăcina repo-ului** (obligatoriu pentru development și deploy local):
   - serviciul `web` pornește imaginea construită din `Dockerfile` și publică pe host portul **`7110`** către portul `8080` din container: `"7110:8080"`;
   - dacă stack-ul local mai are nevoie de servicii auxiliare (api, tusd, redis etc.), acestea primesc porturi pe host de la **`7111` în sus**, în ordine crescătoare; nu se folosesc porturi privilegiate sau porturi sub `7110`;
   - `docker compose up -d --build` pornește stack-ul, iar aplicația e disponibilă la `http://localhost:7110`;
   - `deploy.sh` de pe server folosește același `docker compose` (fără porturi hardcodate în afara intervalului `7110+`).
4. **`release.yml`** (pe tag `vX.Y.Z`): build `linux/amd64` și push `ghcr.io/<org>/agridrone-web:vX.Y.Z`.
5. **`ci/docker-smoke.sh`:** pornește containerul pe host portul `7110` (sau prin `docker compose up -d`) și verifică `/` și `/parcels/x` (ambele 200).
6. **Scriptul `gate:w0`** în `package.json`: rulează toate verificările de mai sus local.

## Criterii de acceptanță

- [ ] Un PR cu o eroare de lint sau un test picat e blocat de CI.
- [ ] Tag-ul `v0.0.1` publică imaginea în GHCR.
- [ ] `docker compose up -d --build` pornește aplicația pe host portul `7110`; `/` și un deep link (`/parcels/123`) întorc 200 la `http://localhost:7110`.
- [ ] Orice alt serviciu pornit local în compose folosește porturi de host de la `7111` în sus.
- [ ] Bundle-ul principal < 500 kB gzip (verificat în CI cu un script simplu pe `dist/assets`).

## Prompt de start

```
Ești inginer DevOps cu experiență în frontend. Implementezi pasul W02 din docs/dev-plan/w02-ci-docker.md.
Imaginea finală e nginx:alpine non-root pe portul 8080, cu fallback SPA. Creează și docker-compose.yml în rădăcină,
cu serviciul web publicat pe host portul 7110 (7110:8080); orice serviciu auxiliar folosește porturi de la 7111 în sus.
Build-ul se face în CI pe linux/amd64.
Nu folosi acțiuni GitHub de la terți în afara celor oficiale (actions/*, docker/*) fără justificare.
```

## Capcane

- Imaginea se construiește în CI, nu pe Mac-ul arm64: serverul de producție e x86_64.
- Variabilele `VITE_*` sunt „coapte” în build. Imaginea de producție nu are `VITE_API_URL` (apelurile sunt relative, `/api`), deci aceeași imagine merge pe orice server.
- Portul publicat pe host este `7110`, nu `8080`: `8080` rămâne portul intern al nginx din container. Convenția de porturi `7110+` se respectă și în development și în producție (Caddy face proxy către `127.0.0.1:7110`).
