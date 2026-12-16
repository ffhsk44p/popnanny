# Simulator for risikomodellen

`node sim/sim.js` kjører 300 simulerte poser × 6 lytteforhold × 3 moduser og viser
hvor mye som var poppet da brukeren stoppet ovnen (alarm + 3 s), hvor mange som ble svidd
og hvor mange som hadde mye upoppet (< 85 %).

- Pose: 250–500 korn, popping starter 50–100 s inn, Erlang-fordelte tider. Svidd = 10 s etter at 99 % har poppet.
- Lytteforhold: ren, svak (45 % av poppene høres), støy, tikk (fast klikk ~1,3 s), mye støy, prat (støyutbrudd).
- Varianter: `SHAPE=normal|wide` (annen kurveform), `LATE=1` (lytting startet 15 s etter første popp).
- `algo_v11.js` er modellen i app.js fra v22 (v10 + forsprang). Hold dem i takt.
- `node sim/reaksjon.js [antall poser]` viser hva brukerens reaksjonstid (3–12 s) betyr, med og uten forsprang.

Dette er en modell, ikke ekte poser. Neste steg er å kalibrere mot logger fra ekte poser.
