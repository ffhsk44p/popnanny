// PopNanny-simulator: realistiske poser + lytteforhold -> når går alarmen, og hvordan ble posen?
'use strict';
let seed = 1; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const randn = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const gamma = (k, th) => { let s = 0; for (let i = 0; i < k; i++) s -= Math.log(rnd() + 1e-12); return s * th; };   // heltalls-k (Erlang)

// En pose: korn popper etter onset + Erlang(k, th). Brent = 10 s etter at 99 % av de poppbare har poppet.
function makeBag(){
  const n = 250 + Math.floor(rnd() * 250), onset = 50 + rnd() * 50, k = 4 + Math.floor(rnd() * 3), th = 7 + rnd() * 6;
  const t = []; for (let i = 0; i < n; i++) t.push(process.env.SHAPE === 'normal' ? onset + 30 + randn() * (8 + rnd() * 10) : process.env.SHAPE === 'wide' ? onset + gamma(2, th * 2) : onset + gamma(k, th)); t.sort((a, b) => a - b);
  const q = f => t[Math.floor(f * (n - 1))];
  return { t, n, t95: q(0.95), t99: q(0.99), burn: q(0.99) + 10, frac: x => { let lo = 0, hi = n; while (lo < hi){ const m = (lo + hi) >> 1; if (t[m] <= x) lo = m + 1; else hi = m; } return lo / n; } };
}

// Lytteforhold: andel ekte popp som høres, og falske «popp» (tilfeldige, tikkende, utbrudd)
const SCEN = {
  ren:       { det: 0.9, fp: 0 },
  svak:      { det: 0.45, fp: 0 },
  stoy:      { det: 0.85, fp: 0.3 },
  tikk:      { det: 0.85, tick: 1.3 },
  mye_stoy:  { det: 0.7, fp: 0.6 },
  prat:      { det: 0.85, fp: 0.05, bursts: 4 },
};
function listen(bag, s){
  const off = process.env.LATE ? bag.t[0] + 15 : 0;
  const p = bag.t.filter(() => rnd() < s.det).map(x => x + Math.abs(randn()) * 0.01);
  const end = bag.burn + 120;
  if (s.fp){ let x = 0; while ((x -= Math.log(rnd()) / s.fp) < end) p.push(x); }
  if (s.tick){ for (let x = rnd() * s.tick; x < end; x += s.tick * (0.9 + rnd() * 0.2)) p.push(x); }
  if (s.bursts){ for (let b = 0; b < s.bursts; b++){ const c = rnd() * end; for (let i = 0; i < 6 + rnd() * 10; i++) p.push(c + rnd() * 4); } }
  if (off){ for (let i = 0; i < p.length; i++) p[i] -= off; for (let i = p.length - 1; i >= 0; i--) if (p[i] < 0) p.splice(i, 1); bag.off = off; }
  p.sort((a, b) => a - b);
  const out = []; for (const x of p) if (!out.length || x - out[out.length - 1] > 0.06) out.push(x);   // detektorens 60 ms dødtid
  return out;
}

// Kjør en algoritme i 10 Hz som appen; returnerer alarmtidspunkt (eller null)
function run(algo, pops, thr, tEnd){
  const a = algo(thr); let i = 0;
  for (let now = 0; now < tEnd; now += 0.1){
    const vis = []; while (i < pops.length && pops[i] <= now) a.add(pops[i++]);
    if (a.tick(now)) return now;
  }
  return null;
}

module.exports = { makeBag, listen, run, SCEN, setSeed: s => (seed = s) };

if (require.main === module){
  const algos = { v9: require('./algo_v9'), v10: require('./algo_v10') };
  const MODES = { safe: 35, classic: 55, dare: 75 };
  const REACT = 3;                                   // brukeren bruker ~3 s på å stoppe ovnen
  const which = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(algos);
  for (const name of which){
    console.log(`\n=== ${name} ===   (poppet % ved stopp: median [10.–90. persentil] · svidd · mye upoppet <85 % · ingen alarm)`);
    for (const [mname, thr] of Object.entries(MODES)){
      for (const [sname, s] of Object.entries(SCEN)){
        seed = 12345; const res = []; let burnt = 0, raw = 0, none = 0;
        for (let b = 0; b < 300; b++){
          const bag = makeBag(), pops = listen(bag, s);
          const ta = run(algos[name], pops, thr, bag.burn + 120 - (bag.off || 0));
          if (ta === null){ none++; burnt++; continue; }
          const stopT = ta + REACT + (bag.off || 0), f = bag.frac(stopT); res.push(f);
          if (stopT > bag.burn) burnt++; else if (f < 0.85) raw++;
        }
        res.sort((a, b) => a - b); const pc = x => res.length ? (100 * res[Math.floor(x * (res.length - 1))]).toFixed(0) : '–';
        console.log(`${mname.padEnd(8)} ${sname.padEnd(9)} ${pc(0.5).padStart(3)}% [${pc(0.1)}–${pc(0.9)}]  svidd ${String(burnt).padStart(3)}/300  upoppet ${String(raw).padStart(3)}  ingen ${none}`);
      }
    }
  }
}
