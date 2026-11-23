# W12: Upload zbor (Uppy + tus)

| | |
|---|---|
| **Scop** | Pozele și video-urile unui zbor ajung pe server sigur, chiar și pe internet slab de la fermă |
| **Fază** | W4 |
| **Depinde de** | W05; **H3** (`v0.2.0`: stub-uri pentru upload-session, media, capture summary); `tusd` local din `docker compose` (api) |
| **Model AI** | Implementare: **mare** · Review: **mare** |
| **Durată** | 3–4 zile |

## Endpoint-uri folosite

- `POST /flights` (zbor nou: parcelă, dată, tip)
- `POST /flights/{id}/upload-session` → `{tus_endpoint, upload_token, max_file_size}`
- upload tus la `tus_endpoint` (local `http://localhost:8080/files/`, în prod `/uploads/`)
- `GET /flights/{id}/capture-summary`, `GET /flights/{id}/media`
- `POST /flights/{id}/process` (pornește procesarea)

## Ce se construiește

1. **Zbor nou:** parcela, data și ora, tipul (foto, video, mixt), note.
2. **Upload cu Uppy** (`@uppy/core`, `@uppy/dashboard` sau UI propriu, `@uppy/tus`):
   - drag & drop pe un folder întreg; filtrare locală pe tip (JPG, DNG, MP4, MOV, SRT) și dimensiune;
   - sesiune cerută o dată per zbor; `upload_token`, `flight_id` și `filename` trimise ca metadate tus;
   - 3 upload-uri în paralel; progres per fișier și total; viteza și timpul estimat;
   - **reluare:** după pierderea rețelei, continuă automat; după reîncărcarea paginii, reia fișierele neterminate (Uppy `resume`, cu amprentele tus în `localStorage`);
   - erorile per fișier (respins de API, prea mare) apar lângă fișier, cu motivul.
3. **Sumarul capturii** după upload: număr de poze, poze respinse și de ce, poze neclare, poze în afara parcelei, altitudinea medie, acoperirea estimată pe hartă.
4. **Buton „Procesează”** → `POST /flights/{id}/process` → redirecționare la analize (W13).

## Criterii de acceptanță

- [ ] `src/features/upload/uploadSession.test.ts`: sesiunea se cere o singură dată; token-ul ajunge în metadatele tus.
- [ ] `src/features/upload/UploadList.test.tsx`: stări per fișier (în așteptare, în curs, gata, eroare, reîncercare).
- [ ] `e2e/upload.spec.ts` (MSW + tusd local): folder → progres → sumarul capturii.
- [ ] `e2e/upload-resume.spec.ts` (tusd local): rețea oprită la ~50% → repornită → upload terminat, fără fișiere duplicate pe server.
- [ ] Manual: 300 de poze mock (`agridrone mock photos`) urcate în tusd-ul local.

## Prompt de start

```
Ești expert în upload-uri mari în browser. Implementezi pasul W12 din docs/dev-plan/w12-flight-upload.md.
Upload-ul folosește exclusiv protocolul tus (Uppy + @uppy/tus) spre tus_endpoint primit de la API.
Reluarea după reîncărcarea paginii e obligatorie. Propune întâi fluxul de stări al unui fișier.
```

## Capcane

- Nu citi fișierele în memorie (ex. pentru sha256) în browser: 300 × 8 MB blochează tab-ul. Deduplicarea o face serverul.
- `upload_token` expiră. La 401/403 de la tusd, se cere o sesiune nouă și se reia, fără să se piardă progresul.
- Pe Safari, selecția de folder (`webkitdirectory`) are limitări. Testează și selecția multiplă de fișiere ca alternativă.
