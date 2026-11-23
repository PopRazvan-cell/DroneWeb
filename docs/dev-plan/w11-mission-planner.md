# W11: Planificatorul de misiuni (UI)

| | |
|---|---|
| **Scop** | Agronomul planifică un zbor peste o parcelă și exportă misiunea pentru drona reală |
| **Fază** | W3 |
| **Depinde de** | W06, W10; **H1** (`/missions`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 3 zile |

## Endpoint-uri folosite

- `POST /missions/plan` (previzualizare, nu salvează)
- `POST /missions`, `GET /missions/{id}`
- `GET /missions/{id}/export?format=json|kml|litchi_csv`

## Ce se construiește

1. **Formular:** parcela, altitudinea (cu GSD-ul rezultat afișat), suprapunere frontală și laterală, viteza maximă, unghiul liniilor (auto sau manual), bufferul.
2. **Previzualizare live:** la schimbarea parametrilor, cerere `POST /missions/plan` cu debounce (~400 ms); cererile vechi se anulează.
3. **Pe hartă:** liniile de zbor, punctele foto, punctele de reluare între baterii, punctul de start.
4. **Estimări:** lungimea traseului, durata, numărul de poze, numărul de baterii, GSD; avertizare vizibilă dacă o baterie depășește timpul util.
5. **Salvare și export:** salvare ca misiune, apoi descărcare JSON / KML / CSV Litchi.

## Criterii de acceptanță

- [ ] `src/features/planner/PlannerForm.test.tsx`: schimbarea parametrilor declanșează o singură cerere după debounce; cererea veche e anulată.
- [ ] `src/features/planner/Estimates.test.tsx`: valorile afișate = răspunsul API; avertizarea apare peste limita de baterie.
- [ ] `e2e/planner.spec.ts` (MSW): plan → linii și puncte vizibile → descărcarea KML pornește.
- [ ] Testat manual contra api-ului real `v0.1.0`; KML-ul descărcat se deschide în Google Earth.

## Prompt de start

```
Implementezi pasul W11 din docs/dev-plan/w11-mission-planner.md. Toată geometria (linii, puncte, estimări)
vine de la POST /missions/plan; web-ul doar afișează. Folosește AbortController pentru cererile depășite.
```

## Capcane

- Nu calcula liniile de zbor în browser, nici „aproximativ pentru previzualizare”: două implementări vor diverge.
- O parcelă mare poate da mii de puncte foto. Afișează-le ca un singur strat GeoJSON, nu ca markere separate.
