// Kopi av risikomodellen i app.js v9 (uten lyttekvalitet, som ikke kan simuleres her)
module.exports = thr => {
  const pops = []; let startedAt = null, peakRate = 0, tPeak = 0;
  const clamp = x => Math.max(0, Math.min(1, x));
  return {
    add: t => pops.push(t),
    tick(now){
      const recent = pops.filter(p => now - p < 2).length / 2;
      if (startedAt === null && pops.filter(p => now - p < 8).length >= 12 && recent >= 2){ startedAt = now; peakRate = Math.max(peakRate, 1); tPeak = now; }
      const started = startedAt !== null;
      if (started && recent > peakRate){ peakRate = recent; tPeak = now; }
      const popsSince = started ? pops.filter(p => p >= startedAt - 8).length : 0;
      const gap = pops.length ? now - pops[pops.length - 1] : 0;
      if (!started) return false;
      const risk = 100 * (0.6 * clamp((gap - 0.5) / 3) + 0.3 * clamp(1 - recent / peakRate) + 0.1 * clamp((now - tPeak) / 40));
      return popsSince >= 15 && now - startedAt >= 30 && risk >= thr;
    }
  };
};
