# W19: Autentificare și producție

| | |
|---|---|
| **Scop** | Aplicația rulează pe server, în spatele unui login real, cu build-ul de producție |
| **Fază** | W8 |
| **Depinde de** | W18; **H6** (endpoint-urile de autentificare); serverul de staging din faza A8 a api-ului |
| **Model AI** | Implementare: **mediu** · Review: **mare** (securitate) |
| **Durată** | 2–3 zile |

## Endpoint-uri folosite

Numele exacte vin cu H6. Forma așteptată: `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, cu sesiune în cookie HttpOnly.

## Ce se construiește

1. **Ecranul de login** (`/login`): email și parolă, erori clare, blocarea butonului în timpul cererii.
2. **Sesiune:**
   - cookie HttpOnly setat de API (web-ul nu vede și nu stochează token-uri);
   - `GET /auth/me` la pornire; utilizatorul și organizația în header;
   - la 401 pe orice cerere: redirecționare la `/login?next=<ruta curentă>`, o singură dată, fără bucle; după login, întoarcere la ruta inițială.
3. **Logout** din header.
4. **Build de producție:**
   - `VITE_API_URL` gol (apeluri relative `/api`), fără `VITE_DEV_TOKEN`, fără MSW;
   - tag `v1.0.0` → imaginea publicată → deploy pe staging prin `deploy/` din `agridrone-api`; serviciul web este expus pe host portul `7110` (`7110:8080`), cu porturile auxiliare de la `7111` în sus.

## Criterii de acceptanță

- [ ] `src/features/auth/Login.test.tsx`: date greșite → mesajul API; succes → întoarcere la ruta inițială.
- [ ] `src/api/client.test.ts` (extins): 401 → redirecționare la login o singură dată, fără buclă.
- [ ] `scripts/prod-bundle.test.ts`: bundle-ul de producție nu conține `dev-token` și nici `msw`.
- [ ] `e2e/staging-smoke.spec.ts` (URL-ul de staging): login → harta fermei → detaliul parcelei încarcă tile-uri → logout.

## Prompt de start

```
Ești senior frontend engineer cu experiență în securitate. Implementezi pasul W19 din docs/dev-plan/w19-auth-production.md.
Sesiunea e numai în cookie HttpOnly gestionat de API; web-ul nu stochează token-uri în localStorage.
```

## Capcane

- Nu stoca token-uri în `localStorage`: orice XSS le poate citi. Cookie-ul HttpOnly e gestionat de API.
- Cu cookie-uri, cererile care modifică date au nevoie de protecție CSRF (`SameSite` + header custom sau token CSRF). Se convine cu dezvoltatorul api.
