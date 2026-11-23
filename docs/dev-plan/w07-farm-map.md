# W07: Harta fermei

| | |
|---|---|
| **Scop** | Agronomul vede dintr-o privire care parcele au probleme |
| **Fază** | W2 |
| **Depinde de** | W06; **H1** (`v0.1.0`: ferme, parcele), **H2** (fixtures) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 2 zile |

## Endpoint-uri folosite

- `GET /farms`, `GET /farms/{id}`
- `GET /parcels?farm_id=`
- `GET /farms/{id}/summary`: ultima valoare și trendul KPI pe fiecare parcelă (vine cu **H4**; până atunci, din fixtures)

## Ce se construiește

1. **Hartă** cu toate parcelele fermei, colorate după ultimul `water_pct` sau `gap_pct` (comutator). Parcelele fără analiză sunt gri, cu contur punctat.
2. **Scala de culori** (`colorScale.ts`): praguri fixe, documentate și afișate în legendă (ex. 0–2%, 2–5%, 5–10%, > 10%).
3. **Popup la click:** nume, cultură, suprafață, ultima valoare KPI, data zborului, buton „Deschide parcela”.
4. **Listă laterală** sortabilă (nume, suprafață, KPI, data ultimului zbor). Click pe rând → zoom pe parcelă pe hartă.
5. **Stări:** fermă fără parcele (link la import, W10), eroare, încărcare.

## Criterii de acceptanță

- [ ] `src/features/farm-map/colorScale.test.ts`: fiecare prag produce culoarea așteptată; valoarea lipsă → gri.
- [ ] `src/features/farm-map/ParcelList.test.tsx`: sortarea pe fiecare coloană; click → callback de zoom cu bounding box-ul corect.
- [ ] `e2e/farm-map.spec.ts` (MSW): 3 parcele colorate; click → popup cu KPI; comutatorul water/gap schimbă culorile.
- [ ] Valorile din popup și din listă sunt identice cu fixtures-urile.

## Prompt de start

```
Implementezi pasul W07 din docs/dev-plan/w07-farm-map.md respectând docs/dev-plan/00-contracts.md.
Folosește <MapView> din W06; nu crea altă instanță de hartă. Dacă /farms/{id}/summary nu există încă în
openapi.json, folosește fixtures-urile și deschide un api-request.
```

## Capcane

- Web-ul nu calculează suprafețe: `area_ha` vine de la API.
- Pragurile de culoare sunt decizii de produs. Pune-le într-un singur loc, nu împrăștiate prin componente.
