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
3. **`release.yml`** (pe tag `vX.Y.Z`): build `linux/amd64` și push `ghcr.io/<org>/agridrone-web:vX.Y.Z`.
4. **`ci/docker-smoke.sh`:** pornește containerul și verifică `/` și `/parcels/x` (ambele 200).
5. **Scriptul `gate:w0`** în `package.json`: rulează toate verificările de mai sus local.

## Criterii de acceptanță

- [ ] Un PR cu o eroare de lint sau un test picat e blocat de CI.
- [ ] Tag-ul `v0.0.1` publică imaginea în GHCR.
- [ ] `docker run -p 8080:8080 <imagine>`: `/` și un deep link (`/parcels/123`) întorc 200.
- [ ] Bundle-ul principal < 500 kB gzip (verificat în CI cu un script simplu pe `dist/assets`).

## Prompt de start

```
Ești inginer DevOps cu experiență în frontend. Implementezi pasul W02 din docs/dev-plan/w02-ci-docker.md.
Imaginea finală e nginx:alpine non-root pe portul 8080, cu fallback SPA. Build-ul se face în CI pe linux/amd64.
Nu folosi acțiuni GitHub de la terți în afara celor oficiale (actions/*, docker/*) fără justificare.
```

## Capcane

- Imaginea se construiește în CI, nu pe Mac-ul arm64: serverul de producție e x86_64.
- Variabilele `VITE_*` sunt „coapte” în build. Imaginea de producție nu are `VITE_API_URL` (apelurile sunt relative, `/api`), deci aceeași imagine merge pe orice server.
