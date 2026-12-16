// Hvor mye betyr reaksjonstiden? node sim/reaksjon.js
'use strict';
const S = require('./sim'), v10 = require('./algo_v10'), v11 = require('./algo_v11');
const MODES = { safe: 35, classic: 55, dare: 75 };
const N = +process.argv[2] || 300;
const lead = (react, thr) => Math.max(0, Math.min(thr < 40 ? 2 : 10, react - 3));   // samme regel som i app.js: Safe har margin nok fra før
const pc = (a, x) => a.length ? [...a].sort((p, q) => p - q)[Math.floor(x * (a.length - 1))] : NaN;
function test(make, thr, react){
  let burnt = 0, raw = 0, n = 0; const f = [], warn = [];
  for (const s of Object.values(S.SCEN)){
    S.setSeed(12345);
    for (let b = 0; b < N; b++){
      const bag = S.makeBag(), pops = S.listen(bag, s); let a;
      const ta = S.run(t => (a = make(t)), pops, thr, bag.burn + 120); n++;
      if (ta === null){ burnt++; continue; }
      const stop = ta + react, x = bag.frac(stop); f.push(x * 100);
      if (stop > bag.burn) burnt++; else if (x < 0.85) raw++;
      if (a.readyAt !== undefined) warn.push(a.readyAt === null ? 0 : ta - a.readyAt);
    }
  }
  return `svidd ${(100 * burnt / n).toFixed(1).padStart(5)} %  mye upoppet ${(100 * raw / n).toFixed(1).padStart(5)} %  poppet ${pc(f, .5).toFixed(0)} %` + (warn.length ? `  klar-varsel ${pc(warn, .1).toFixed(0)}/${pc(warn, .5).toFixed(0)}/${pc(warn, .9).toFixed(0)} s før (10/50/90)` : '');
}
for (const [m, thr] of Object.entries(MODES)) for (const r of [3, 5, 8, 12]){
  console.log(m.padEnd(8), String(r).padStart(2) + ' s  v10', test(v10, thr, r));
  console.log(m.padEnd(8), String(r).padStart(2) + ' s  v11', test(t => v11(t, lead(r, thr)), thr, r));
}
