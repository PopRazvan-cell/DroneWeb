# W18: Demo end-to-end (partea web)

| | |
|---|---|
| **Scop** | Demo-ul de 5 minute rulează automat în CI și poate fi prezentat oricând |
| **Fază** | W7 |
| **Depinde de** | W17; **H5** (`v0.4.0`, `make demo-ci`) |
| **Model AI** | Implementare: **mediu** · Review: **mare** |
| **Durată** | 2 zile |

## Ce se construiește

1. **`docs/demo.md`** (scris împreună cu dezvoltatorul api): scenariul de 5 minute, pas cu pas, cu ce se spune la fiecare ecran.
2. **`e2e/demo.spec.ts`** care urmează exact scenariul:
   1. harta fermei, cu 3 parcele colorate;
   2. parcela cu bălți: ortomozaic, stratul de apă, KPI, evoluția 24 h → 72 h, swipe;
   3. parcela de porumb: goluri pe rânduri, buruieni, export SHP;
   4. upload live al unui folder de poze → progres → rezultat;
   5. planificatorul: misiune pentru o parcelă, export KML.
3. **Job CI `demo`:** checkout `agridrone-api` la tag-ul din `api-version.txt` → `make demo-ci` → build web → `e2e/demo.spec.ts`. Video-ul Playwright al rulării e salvat ca artifact (bun și ca înregistrare de demo).

## Criterii de acceptanță

- [ ] `e2e/demo.spec.ts` trece în CI contra `v0.4.0`.
- [ ] Demo-ul a fost repetat o dată manual, cu ambii dezvoltatori.
- [ ] Constatările din review-ul de arhitectură (făcut pe ambele repo-uri în faza A7 a api-ului) care privesc web-ul sunt triate; cele critice sunt rezolvate.
- [ ] Toate gate-urile anterioare (`gate:w0` … `gate:w6`) trec.

## Prompt de start

```
Implementezi pasul W18 din docs/dev-plan/w18-e2e-demo.md. Testul urmează scenariul din docs/demo.md pas cu pas
și folosește selectori stabili (rol + nume accesibil), nu clase CSS.
```

## Capcane

- Testele de demo cu `waitForTimeout` sunt fragile. Așteaptă stări concrete (text vizibil, request terminat).
- Upload-ul live din demo trebuie să folosească un set mic de poze, ca demo-ul să nu depindă de viteza rețelei.
