# W15: Galeria de poze și video

| | |
|---|---|
| **Scop** | Pozele și video-urile zborului, legate de locul unde au fost făcute |
| **Fază** | W5 |
| **Depinde de** | W06; **H4** (media, HLS) |
| **Model AI** | Implementare: **mediu** · Review: **mediu** |
| **Durată** | 3 zile |

## Endpoint-uri folosite

- `GET /flights/{id}/media?type=photo|video&bbox=&limit=&offset=`
- `GET /media/{id}`: metadate + URL-uri semnate (fișier, thumbnail)
- `GET /media/{id}/stream.m3u8` (HLS, prin URL semnat)

## Ce se construiește

1. **Hartă cu punctele foto** ale zborului; click → lightbox pe poza respectivă.
2. **Grilă de thumbnail-uri** cu paginare la scroll (următoarea pagină se încarcă numai aproape de final).
3. **Lightbox:** navigare cu tastatura (← → Esc), metadate (ora, altitudinea, coordonatele, scorul de claritate), link de descărcare a originalului.
4. **Player video** cu `hls.js` (Safari folosește HLS nativ), cu poster. Dacă video-ul are traseu (SRT), poziția curentă apare pe hartă și se mișcă odată cu redarea.
5. **URL-uri semnate:** hook-ul `useSignedUrl` reîncearcă o dată la 403 (URL expirat), cerând URL-uri noi de la `GET /media/{id}`.

## Criterii de acceptanță

- [ ] `src/features/gallery/useSignedUrl.test.ts`: la 403 cere URL nou o singură dată, apoi arată eroare.
- [ ] `src/features/gallery/Gallery.test.tsx`: paginarea la scroll; navigarea din tastatură în lightbox.
- [ ] `e2e/gallery.spec.ts` (MSW): click pe punct → lightbox; video-ul HLS din fixtures pornește.
- [ ] Galeria cu 300 de poze rămâne fluidă (cel mult o pagină de thumbnail-uri încărcată în avans).

## Prompt de start

```
Implementezi pasul W15 din docs/dev-plan/w15-media-gallery.md. Fișierele vin numai prin URL-urile semnate
primite de la API; nu construi căi de fișiere în web. Video prin hls.js, cu fallback nativ pe Safari.
```

## Capcane

- Nu afișa originalele (8 MB fiecare) în grilă: numai thumbnail-urile.
- URL-urile semnate expiră în 15 minute. Un tab deschis mult timp trebuie să le reînnoiască fără să reîncarce pagina.
