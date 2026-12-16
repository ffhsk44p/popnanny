// v11: som v10, men regner risikoen fram i tid: alarmen går `lead` sekunder før (brukerens reaksjonstid utover 3 s),
// og «gjør deg klar» kommer når risikoen om ytterligere READY sekunder når terskelen, eller når risikoen er halvveis. Gjenstående krymper som e^(-t/tau).
const P = { win: 4, rwin: 8, tauWait: 8, tauMin: 6, tauDef: 15, startN: 12, startRate: 1.5, falseStart: 20, lo: 0.80, hi: 1.0, minPop: 30, ...(global.P10 || {}) };
module.exports = (thr, lead = 0, READY = 10) => {
  const pops = []; const hist = []; let startedAt = null, peak = 0, tPeak = 0, bg = 0, t0 = 0, C0 = 0;
  const clamp = x => Math.max(0, Math.min(1, x));
  const count = (now, w) => { let n = 0; for (let i = pops.length - 1; i >= 0 && now - pops[i] < w; i--) n++; return n; };
  const self = {
    readyAt: null,
    add: t => pops.push(t),
    tick(now){
      if (now < 1.5) return false;
      const raw = count(now, P.win) / P.win;
      if (startedAt === null){
        // Bakgrunn: falske «popp» per sekund mens vi venter (unntatt siste 8 s, som kan være starten)
        // Robust: det roligste 4 s-vinduet i ventetiden (unntatt siste 8 s). Startet appen midt i poppingen, blir bg likevel lav.
        if (now - 8 - 1.5 >= 4){ let m = Infinity; for (let e = 5.5; e <= now - 8; e += 1){ let n = 0; for (const p of pops) if (p > e - 4 && p <= e) n++; m = Math.min(m, n / 4); } bg = m; }
        const clean8 = count(now, 8) / 8 - bg;
        if (clean8 * 8 >= P.startN && raw - bg >= P.startRate){ startedAt = now; peak = 0; tPeak = now; C0 = pops.filter(p => p < now - 8).length; }
        return false;
      }
      // Glattet rate (8 s) for topp og avdemping – 4 s-raten svinger for mye tilfeldig rundt toppen
      const clean = Math.max(0, count(now, P.rwin) / P.rwin - bg);
      if (clean > peak){ peak = clean; tPeak = now; }
      // Flatt gulv: synker ikke raten lenger, men ligger lavt, er resten bakgrunnsstøy (f.eks. tikking vi ikke målte før start)
      hist.push(clean); if (hist.length > 150) hist.shift();             // 15 s historikk i 10 Hz
      if (now - tPeak > 20 && hist.length === 150 && clean < 0.4 * peak && clean > 0.05 && clean >= 0.9 * hist[0]){ bg += clean * 0.98; hist.length = 0; }
      // Falsk start (et kort støyutbrudd): for lite popping de første sekundene -> tilbake til venting
      const since = now - startedAt;
      const cleanSince = pops.filter(p => p >= startedAt - 8).length - bg * (since + 8);
      if (since > P.falseStart && since < P.falseStart + 0.15 && cleanSince < 2 * P.startN){ startedAt = null; return false; }
      // Andel poppet: telt (minus bakgrunn) / (telt + gjenstående), gjenstående = rate · tau (eksponentiell hale)
      const C = Math.max(1, pops.length - C0 - bg * (since + 8));
      let tau = P.tauDef;                                             // forsiktig standard til avdempingen er tydelig
      if (now - tPeak >= P.tauWait && clean < peak / 1.5 && clean > 0.05) tau = Math.max(P.tauMin, Math.min(25, (now - tPeak) / Math.log(peak / clean)));
      const riskIn = s => { const rest = clean * tau; return 100 * clamp((1 - rest * Math.exp(-s / tau) / (C + rest) - P.lo) / (P.hi - P.lo)); };
      if (since < P.minPop) return false;
      if (self.readyAt === null && (riskIn(lead + READY) >= thr || riskIn(lead) >= thr * 0.5)) self.readyAt = now;
      return riskIn(lead) >= thr;
    }
  };
  return self;
};
