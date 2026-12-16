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

## Lytteren (fra v24)

`node sim/lyd.js [app.js]` kjører appens egen lytter på syntetisk lyd: popp fra skarpe til svært dempede, og prat, klirring og ovnsdur uten popp.
Den viser hvor mange popp som høres, og hvor mange falske som telles på ett minutt.

| | v23 | v24 |
|---|---|---|
| Skarpe og vanlige popp | 54–76 % | 84–86 % |
| Dempede popp | 18–25 % | 70–80 % |
| Svært dempede popp | 4–5 % | 62–67 % |
| Falske popp av prat, per minutt | 33 | 7 |

Bakgrunn: en ekte pose 16.12.2026 ga nesten ingen popp. v23 avviste popp som varte over 20 ms, og hvert avvist popp hevet terskelen.
