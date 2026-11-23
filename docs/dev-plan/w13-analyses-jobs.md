# W13: Analize și progres live

| | |
|---|---|
| **Scop** | Agronomul vede ce se procesează, cât mai durează și rezultatele fiecărei analize |
| **Fază** | W4 |
| **Depinde de** | W08, W12; **H3** (analyses, jobs, `/ws/jobs`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 2–3 zile |

## Endpoint-uri folosite

- `POST /analyses` (rulează din nou cu alți parametri), `GET /jobs/{id}`
- `/ws/jobs`: evenimente de progres
- `GET /analyses/{id}/detections.geojson`
- `GET /analyses?parcel_id=&flight_id=&status=`, `GET /analyses/{id}`

## Ce se construiește

1. **Lista analizelor:** parcelă, zbor, tip (apă / goluri), analizor și versiune, stare, durată, data; filtre pe stare și parcelă.
2. **Progres live** prin WebSocket (`useJobsSocket`):
   - reconectare automată cu backoff;
   - după reconectare, starea se reîmprospătează din API (evenimentele pierdute nu contează);
   - invalidarea cache-ului TanStack Query la `succeeded` / `failed`.
3. **Detaliul unei analize:** parametrii folosiți, metricile, tabelul de detecții (clasă, suprafață, încredere) cu zoom pe hartă la click, histograma zonelor (W09).
4. **„Rulează din nou”:** formular cu parametrii analizorului (precompletat cu cei anteriori) → `POST /analyses`.
5. **Eșecuri:** mesajul de eroare din job, afișat clar, cu buton de reîncercare.

## Criterii de acceptanță

- [ ] `src/features/analyses/useJobsSocket.test.ts`: parsează evenimentele după schema publicată; reconectare cu backoff; reîmprospătare după reconectare.
- [ ] `src/features/analyses/DetectionsTable.test.tsx`: click pe rând → zoom cu limitele corecte.
- [ ] `e2e/analyses.spec.ts` (MSW): job-ul trece live în `succeeded`; detecțiile apar în tabel.
- [ ] Un job `failed` arată mesajul de eroare și butonul de reîncercare.

## Prompt de start

```
Implementezi pasul W13 din docs/dev-plan/w13-analyses-jobs.md. WebSocket-ul e numai o notificare:
sursa de adevăr rămâne API-ul REST. Dacă un endpoint lipsește din openapi.json, deschide api-request
și folosește MSW cu marcajul TODO până apare.
```

## Capcane

- Un WebSocket deschis pe fiecare componentă înseamnă zeci de conexiuni. Folosește o singură conexiune, partajată.
- Tabelul de detecții poate avea mii de rânduri. Folosește paginare sau virtualizare.
