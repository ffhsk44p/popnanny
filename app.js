'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try{ const v = localStorage.getItem('popnanny.'+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem('popnanny.'+k, JSON.stringify(v)); }catch(e){} }
};

// Anonym statistikk (Umami): få hendelser per pose og bare faste verdier, så tallene kan leses ved både lav og høy trafikk. Aldri lyd, popptider eller fritekst.
// popnanny.com/#ikke-tell slår av tellingen i denne nettleseren, #tell slår den på igjen.
try{ if (location.hash === '#ikke-tell') localStorage.setItem('umami.disabled', '1'); else if (location.hash === '#tell') localStorage.removeItem('umami.disabled'); }catch(e){}
const riskLevel = () => +thr.value < 40 ? 'lav' : +thr.value < 65 ? 'middels' : 'høy';
const heard = () => { const q = median(ratios); return !ratios.length ? 'ingen' : q > 2.2 ? 'god' : q > 1.5 ? 'ok' : 'svak'; };   // hvor tydelig poppene høres
function track(name, extra){ try{ window.umami?.track(name, {språk: lang, modus: mode, risiko: riskLevel(), ...extra})?.catch?.(() => {}); }catch(e){} }

// Språk: lagret valg vinner, ellers første støttede språk i telefonens liste. nn/no → norsk bokmål, pt → brasiliansk portugisisk.
const pickLang = () => { for (const l of (navigator.languages || [navigator.language || 'en'])){ const c = l.toLowerCase().slice(0, 2); const m = {no:'nb', nn:'nb'}[c] || c; if (L[m]) return m; } return 'en'; };
// Språksidene (/no/, /de/ …) har fast språk i <html data-lang>. Forsiden følger lagret valg eller telefonens språk.
const fixedLang = document.documentElement.dataset.lang;
const lang = (L[fixedLang] && fixedLang) || (L[store.get('lang', '')] && store.get('lang', '')) || pickLang();
const T = L[lang];
document.documentElement.lang = lang;
try{ window.umami?.identify({språk: lang})?.catch?.(() => {}); }catch(e){}   // språket appen vises på, også for dem som aldri starter
if (T.docTitle) document.title = T.docTitle;
document.querySelectorAll('[data-i]').forEach(e => { e.innerHTML = T[e.dataset.i]; });
$('go').textContent = T.start; $('status').textContent = T.ready;
const langSel = $('langsel');
for (const [k, n] of Object.entries(LANG_NAMES)){ const o = document.createElement('option'); o.value = k; o.textContent = n; langSel.appendChild(o); }
langSel.value = lang; langSel.onchange = () => { store.set('lang', langSel.value); const p = LANG_PATHS[langSel.value]; if (location.pathname === p) location.reload(); else location.href = p; };
document.querySelectorAll('.langs a').forEach(a => a.addEventListener('click', () => store.set('lang', a.dataset.l)));

// --- Innstillinger og moduser ---
const thr = $('thr'), sens = $('sens'), hook = $('hook'), autosens = $('autosens');
const MODES = { safe:35, classic:55, dare:75 };
let mode = store.get('mode', 'classic'); if (!MODES[mode]) mode = 'classic';
// Oppsett (valgfritt): læringen lagres per profil = ovn + effekt + popcorn + pose
const setup = store.get('setup', {brand:'', oven:'', watt:'', bag:''});
const profKey = () => [setup.oven, setup.watt, setup.brand, setup.bag].map(x => (x || '').trim().toLowerCase()).join('|');
const allOffsets = store.get('offsetsByProfile', {});
const legacy = store.get('offsets', null); if (legacy && !allOffsets['|||']) { allOffsets['|||'] = legacy; }
let offsets = allOffsets[profKey()] || (allOffsets[profKey()] = {});
const saveOffsets = () => { allOffsets[profKey()] = offsets; store.set('offsetsByProfile', allOffsets); };
// Læring: én felles justering per profil (ovn/popcorn) som gjelder alle moduser, + eventuell manuell finjustering per modus
if (offsets.smart !== undefined && offsets._learn === undefined){ offsets._learn = offsets.smart; delete offsets.smart; saveOffsets(); }
const modeThr = m => Math.max(20, Math.min(90, MODES[m] + (offsets[m] || 0) + (offsets._learn || 0)));
sens.value = store.get('sens', 5); hook.value = store.get('hook', ''); autosens.checked = store.get('autosens', true);
const thrText = v => v < 40 ? T.careful : v < 65 ? T.normal : T.max;
function showThr(){ $('thrv').textContent = thr.value + ' % (' + thrText(+thr.value) + ')'; }
function setMode(m, keepThr){
  mode = m; store.set('mode', m); document.body.dataset.mode = m;
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('modehint').textContent = T['hint' + m[0].toUpperCase() + m.slice(1)] || '';
  if (!keepThr){ thr.value = modeThr(m); }
  showThr();
}
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setMode(b.dataset.mode); burst(18); });
thr.oninput = () => { offsets[mode] = +thr.value - MODES[mode] - (offsets._learn || 0); saveOffsets(); showThr(); };
sens.oninput = () => { store.set('sens', +sens.value); $('sensv').textContent = sens.value; sendSens(); };
autosens.onchange = () => { store.set('autosens', autosens.checked); sens.disabled = autosens.checked; sendSens(); };
sens.disabled = autosens.checked;
hook.onchange = () => store.set('hook', hook.value.trim());
$('sensv').textContent = sens.value;

// --- Bøtta: popcornhaug som vokser med poppingen og blir brunere med risikoen ---
const pileEl = $('pile');
const KERNELS = (() => {                 // faste posisjoner, lavest først
  const a = []; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 46; i++){ const layer = i / 46; a.push({x: 70 + rnd() * 160 * (1 - layer * 0.45) + layer * 36, y: 122 - layer * 92 - rnd() * 10, r: 13 + rnd() * 7}); }
  return a.sort((p, q) => q.y - p.y);
})();
const NS = 'http://www.w3.org/2000/svg';
const kEls = KERNELS.map(k => { const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${k.x.toFixed(1)} ${k.y.toFixed(1)})`); g.style.display = 'none';
  for (const [dx, dy, rr] of [[0,0,1],[0.65,-0.35,0.7],[-0.6,-0.4,0.7],[0.05,-0.8,0.6]]){ const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', (dx*k.r).toFixed(1)); c.setAttribute('cy', (dy*k.r).toFixed(1)); c.setAttribute('r', (rr*k.r).toFixed(1)); c.setAttribute('stroke', '#1F2A55'); c.setAttribute('stroke-width', '3'); g.appendChild(c); }
  pileEl.appendChild(g); return g; });
const mix = (a, b, t) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
let fill = 0;
function drawPile(f, r){
  fill = f; const n = Math.round(Math.max(0, Math.min(1, f)) * KERNELS.length);
  const rel = Math.min(1, r / Math.max(1, +thr.value));
  const col = rel < 0.6 ? mix('FFF6DA', 'F7D36B', rel / 0.6) : mix('F7D36B', '9A4A12', (rel - 0.6) / 0.4);
  kEls.forEach((g, i) => { g.style.display = i < n ? '' : 'none'; if (i < n) g.querySelectorAll('circle').forEach(c => c.setAttribute('fill', col)); });
  const pr = (5 + rel * 3.5).toFixed(1), dy = (rel > 0.8 ? -2 : 2);
  for (const id of ['pl', 'pr']){ $(id).setAttribute('r', pr); $(id).setAttribute('cy', 160 + dy); }
}
function drawMark(){}
function drawRisk(r){
  $('risk').textContent = Math.round(r);
  $('risk').style.color = r < thr.value * 0.6 ? 'var(--ok)' : r < thr.value ? 'var(--warn)' : 'var(--bad)';
  drawPile(fill, r);
}
drawRisk(0);
setMode(mode);

// --- Lyd: AudioWorklet som finner korte lydtopper (popp) ---
const workletSrc = `
class PopDetector extends AudioWorkletProcessor {
  constructor(){ super(); this.floor = 0.002; this.last = -1; this.kMan = 6; this.auto = true; this.gain = 1.7; this.amb = 4; this.tops = []; this.win = 0; this.winN = 0; this.n = 0; this.peakAcc = 0; this.r = [0, 0, 0, 0, 0]; this.cand = null; this.hold = 0; this.hushed = 0;
    this.port.onmessage = e => { if (e.data.k) this.kMan = e.data.k; if (e.data.auto !== undefined) this.auto = e.data.auto; if (e.data.eager) this.gain = 1.4; }; }
  process(inputs){
    const ch = inputs[0] && inputs[0][0]; if (!ch) return true;
    let peak = 0, sum = 0;
    for (let i = 0; i < ch.length; i++){ const a = Math.abs(ch[i]); if (a > peak) peak = a; sum += a; }
    const mean = sum / ch.length, t = currentTime;
    this.floor += (Math.min(mean, this.floor * 3) - this.floor) * 0.005;   // støygulv (ovnsduren); ett popp får ikke løfte det mye
    const ratio = peak / Math.max(this.floor, 1e-5), r = this.r;
    // Automatisk terskel: de roligste tidsvinduene de siste 5 s er bakgrunnen. Da gjør ikke poppingen selv appen tunghørt.
    const k = this.auto ? Math.min(14, Math.max(3.5, this.amb * this.gain)) : this.kMan;
    const quiet = Math.min(r[1], r[2], r[3], r[4]) < k * 0.6;              // stille for mindre enn 11 ms siden = brå start
    r.unshift(ratio); r.pop();
    const now3 = Math.max(r[0], r[1], r[2]);                              // høyeste siste 8 ms, så bølgedaler ikke teller som stille
    // Et popp starter brått og dør ut fort, også når posen eller døra demper det. Prat og klirring holder seg oppe lenger.
    if (this.cand){
      const c = this.cand;
      if (ratio > c.ratio){ c.ratio = ratio; c.tp = t; }
      if (now3 < Math.max(c.ratio * 0.4, c.k * 0.6)){ this.last = c.t; this.port.postMessage({pop: c.t, ratio: c.ratio, k: c.k}); this.cand = null; }
      else if (t - c.tp > 0.045 || t - c.t > 0.07 || c.tp - c.t > 0.02){ this.hold = c.ratio; this.hushed = t; this.cand = null; }
    } else if (this.hold && now3 > k * 0.6 && ratio < this.hold * 2) this.hushed = t;
    else if (this.hold && t - this.hushed > 0.06) this.hold = 0;
    else if ((!this.hold || ratio >= this.hold * 2) && ratio > k && peak > 0.004 && quiet && t - this.last > 0.05){
      this.cand = {t, tp: t, ratio, k};
    }
    this.win = Math.max(this.win, ratio);
    if (++this.winN >= 32){
      this.tops.push(this.win); if (this.tops.length > 60) this.tops.shift(); this.win = 0; this.winN = 0;
      const s = [...this.tops].sort((a, b) => a - b); this.amb = s[Math.floor(s.length * 0.3)];
    }
    this.peakAcc = Math.max(this.peakAcc, peak);
    if (++this.n % 8 === 0){ this.port.postMessage({lvl: this.peakAcc, k}); this.peakAcc = 0; }
    return true;
  }
}
registerProcessor('pop-detector', PopDetector);`;

let ctx, stream, node, wakeLock, timer, running = false;
let paused = false, pausedAt = 0, hasRun = false;
let lastFb = null, lastAlarmed = false, starting = false, warned = false;
let pops = [], ratios = [], kNow = 6, t0 = 0, peakRate = 0, tPeak = 0, alarmed = false, alarmLoop, startedAt = null, readyAt = null, lead = 0, manualStart = false, bg = 0, c0 = 0, alarmAt = null; const hist = [];

const kFromSens = s => 12 - s; // følsomhet 1..10 -> terskelfaktor 11..2
function sendSens(){ if (node) node.port.postMessage({k: kFromSens(+sens.value), auto: autosens.checked}); }

async function keepAwake(){
  try{ wakeLock = await navigator.wakeLock.request('screen'); $('wake').textContent = T.wakeOn; wakeLock.addEventListener?.('release', () => { if (running) $('wake').textContent = T.wakeOff; }); }
  catch(e){ wakeLock = null; $('wake').textContent = T.wakeOff; $('msg').textContent = T.wakeOffMsg; }
}
document.addEventListener('visibilitychange', () => {
  if (!running) return;
  if (document.visibilityState === 'visible'){ keepAwake(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }
  else { $('msg').textContent = T.bgWarn; $('msg').className = 'err'; }       // mange mobiler slutter å lytte når siden ikke vises
});

async function start(){
  if (starting || running) return; starting = true;
  try { await start2(); } finally { starting = false; }
}
async function start2(){
  $('msg').textContent = ''; $('msg').className = 'hint';
  try{
    stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
  }catch(e){
    $('msg').textContent = T.noMic; $('msg').className = 'err';
    track('mikrofon_avslått', {årsak: e.name === 'NotAllowedError' ? 'avslått' : e.name === 'NotFoundError' ? 'ingen mikrofon' : 'annet'}); return;
  }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const url = URL.createObjectURL(new Blob([workletSrc], {type:'application/javascript'}));
  if (ctx.state === 'suspended') { try { await ctx.resume(); } catch(e){} }
  await ctx.audioWorklet.addModule(url);
  const src = ctx.createMediaStreamSource(stream);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; hp.Q.value = 0.7;
  node = new AudioWorkletNode(ctx, 'pop-detector');
  src.connect(hp).connect(node);
  sendSens();
  node.port.onmessage = e => {
    if (e.data.pop !== undefined){ if (!paused && ctx.currentTime - t0 > 1.5){ pops.push(e.data.pop); ratios.push(e.data.ratio / e.data.k); if (ratios.length > 30) ratios.shift(); popOne(); } }
    if (e.data.k) kNow = e.data.k;
    if (e.data.lvl !== undefined) $('lvl').style.width = Math.min(100, e.data.lvl * 250) + '%';
  };
  await keepAwake();
  pops = []; ratios = []; fill = 0; drawPile(0, 0); setTally(null); t0 = ctx.currentTime; warned = false; peakRate = 0; tPeak = 0; alarmed = false; running = true; startedAt = null; readyAt = null; lead = leadFor(+thr.value); bg = 0; c0 = 0; alarmAt = null; hist.length = 0; $('popnow').style.display = '';
  $('feedback').style.display = 'none'; document.body.classList.remove('idle');
  $('go').textContent = T.stopBtn; $('go').classList.add('stop');
  paused = false; hasRun = true; $('ctl').style.display = 'flex'; $('pause').textContent = T.pauseBtn;
  timer = setInterval(tick, 100);
  track('lytting_startet');
}

function logRun(){
  if (!ctx || pops.length < 8) return;
  const runs = store.get('runs', []);
  runs.push({end: Math.round((ctx.currentTime - t0) * 10) / 10, lyd: Math.round(median(ratios) * 100) / 100, t: Date.now(), mode, thr: +thr.value, pops: pops.length, secs: Math.round((pops[pops.length - 1] || t0) - t0), prof: profKey(), fb: null, lead: Math.round(lead * 10) / 10,
    st: startedAt === null ? null : Math.round((startedAt - t0) * 10) / 10, al: alarmAt === null ? null : Math.round((alarmAt - t0) * 10) / 10,
    tl: pops.map(p => Math.round((p - t0) * 10)).join(',')});   // tidslinje i tideler av sekunder – bare tidspunkter, aldri lyd
  store.set('runs', runs.slice(-30)); drawHist();
}
function stop(showFb){
  $('share').hidden = true; $('shMsg').textContent = '';
  if (running && showFb && alarmed) learnReact(ctx.currentTime - alarmAt);
  if (running){ logRun(); if (!alarmed) track('lytting_avbrutt', {fase: startedAt === null ? 'før popping' : 'under popping', lyd: heard()}); }
  running = false; clearInterval(timer); stopAlarm();
  try{ node?.disconnect(); stream?.getTracks().forEach(t => t.stop()); ctx?.close(); }catch(e){}
  try{ wakeLock?.release(); }catch(e){} $('wake').textContent = '–';
  $('go').textContent = hasRun ? T.newBag : T.start; $('go').classList.remove('stop'); $('ctl').style.display = 'none'; $('popnow').style.display = 'none'; paused = false;
  $('status').classList.remove('ready'); $('status').textContent = T.ready; $('lvl').style.width = '0';
  lastFb = null; lastAlarmed = alarmed; $('fbmsg').textContent = ''; document.querySelectorAll('[data-fb]').forEach(x => x.classList.remove('on'));
  if (showFb && pops.length >= 8) $('feedback').style.display = 'block';
}

// --- Forsprang: alarmen går tidligere hos dem som bruker lang tid på å stoppe ovnen ---
// Reaksjonstid = fra alarm til «Stoppet», median av de fem siste. 5 s til vi vet bedre. Modellen tåler 3 s fra før, og Safe har ekstra margin.
const reactTime = () => { const a = store.get('react', []); return a.length ? median(a) : 5; };
const leadFor = v => Math.max(0, Math.min(v < 40 ? 2 : 10, reactTime() - 3));
function learnReact(s){ if (s >= 1 && s <= 30) store.set('react', [...store.get('react', []), Math.round(s * 10) / 10].slice(-5)); }
function readyBeep(){                      // myk og mørk tone under høypassfilteret (1500 Hz), og ingen vibrasjon, så den ikke høres som popp
  for (const at of [0, 0.22]){
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = 'sine'; o.frequency.value = 520;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.03); g.gain.linearRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.18);
  }
}

// --- Risikomodell ---
const clamp = x => Math.max(0, Math.min(1, x));
function startPopping(now, manual){ startedAt = now; manualStart = !!manual; peakRate = 0; tPeak = now; hist.length = 0; c0 = pops.filter(p => p < now - 8).length; $('popnow').style.display = 'none'; }
$('popnow').onclick = () => { if (running && startedAt === null){ startPopping(ctx.currentTime, true); node.port.postMessage({eager: true}); burst(10); } };
// Så mange popp må være hørt før vi sier noe om hvor mye som er poppet. Uten dette ble stillhet tolket som «99 % poppet».
const ENOUGH = 15;
const median = a => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
function tick(){
  if (paused) return;
  const now = ctx.currentTime, el = now - t0;
  const cnt = w => { let n = 0; for (let i = pops.length - 1; i >= 0 && now - pops[i] < w; i--) n++; return n; };
  const recent = cnt(2) / 2;                                        // vises i statistikken
  // Modell v11 = v10 + forsprang (simulert mot 300 poser × 6 lytteforhold × 3 moduser, se README):
  // 1) Bakgrunn = roligste 4 s-vindu mens vi venter. 2) Start når det popper jevnt over bakgrunnen.
  // 3) Andel poppet = telt / (telt + rate · tau), der tau er hvor fort poppingen dabber av (glattet over 8 s).
  if (startedAt === null && el > 1.5){
    if (now - 8 - (t0 + 1.5) >= 4){ let m = Infinity; for (let e = t0 + 5.5; e <= now - 8; e += 1){ let n = 0; for (const p of pops) if (p > e - 4 && p <= e) n++; m = Math.min(m, n / 4); } bg = m; }
    if (cnt(8) - bg * 8 >= 12 && cnt(4) / 4 - bg >= 1.5) startPopping(now);
  }
  const started = startedAt !== null;
  let popped = null, risk = 0, riskSoon = 0, popsSince = 0;
  if (started){
    const since = now - startedAt;
    const clean = Math.max(0, cnt(8) / 8 - bg);
    if (clean > peakRate){ peakRate = clean; tPeak = now; }
    hist.push(clean); if (hist.length > 150) hist.shift();
    if (now - tPeak > 20 && hist.length === 150 && clean < 0.4 * peakRate && clean > 0.05 && clean >= 0.9 * hist[0]){ bg += clean * 0.98; hist.length = 0; }
    popsSince = pops.length - c0;
    const cleanSince = popsSince - bg * (since + 8);
    if (!manualStart && since > 20 && cleanSince < 24){ startedAt = null; $('popnow').style.display = ''; }   // falsk start: kort støyutbrudd
    else {
      const C = Math.max(1, cleanSince);
      let tau = 15;
      if (now - tPeak >= 8 && clean < peakRate / 1.5 && clean > 0.05) tau = Math.max(6, Math.min(25, (now - tPeak) / Math.log(peakRate / clean)));
      popped = Math.min(0.99, C / (C + clean * tau));
      // v11: regn fram i tid. Det som gjenstår, krymper som e^(-t/tau), så risikoen om s sekunder kan anslås nå.
      const rest = clean * tau, riskIn = s => 100 * clamp((1 - rest * Math.exp(-s / tau) / (C + rest) - 0.80) / 0.20);
      risk = riskIn(lead); riskSoon = riskIn(lead + 10);
      if (popsSince < ENOUGH){ popped = null; risk = riskSoon = 0; }
    }
  }
  const lastPop = pops.length ? pops[pops.length - 1] : null;
  const gap = lastPop === null ? 0 : now - lastPop;
  const q = median(ratios);
  const qual = !ratios.length ? null : q > 2.2 ? 'good' : q > 1.5 ? 'ok' : 'weak';
  // Tidssperre: en ekte pose popper i minst et minutt, så ingen alarm før poppingen har pågått en stund
  const minPop = manualStart ? 20 : 30;
  const mayAlarm = startedAt !== null && popsSince >= ENOUGH && now - startedAt >= minPop;
  if (mayAlarm && !alarmed && readyAt === null && (riskSoon >= thr.value || risk >= thr.value * 0.5)){ readyAt = now; if (risk < thr.value) readyBeep(); }
  if (!mayAlarm) risk = Math.min(risk, thr.value - 1);              // vis ikke «ferdig» før sperren er over
  fill = popped !== null ? popped : Math.min(0.5, pops.length / 60);
  drawRisk(risk);
  $('pops').textContent = pops.length;
  $('popped').textContent = popped === null ? '–' : Math.round(popped * 100) + ' %';
  setTally(popped);
  $('qual').textContent = qual ? T['q' + qual[0].toUpperCase() + qual.slice(1)] : '–';
  $('qual').style.color = qual === 'weak' ? 'var(--bad)' : qual === 'ok' ? 'var(--warn)' : qual ? 'var(--ok)' : '';
  if (qual === 'weak' && el > 20) $('msg').textContent = T.qWeakMsg;
  // Brukeren sier at det popper, men vi hører det ikke: si fra straks, og la brukeren ta over før det er for sent
  const deaf = manualStart && started && popsSince < ENOUGH && now - startedAt;
  if (deaf > 8) $('msg').textContent = T.qWeakMsg;
  if (deaf > 40 && !warned && !alarmed){ warned = true; track('ingen_popping_hørt', {lyd: heard()}); alarm(0, T.deafWarn, T.deafH); }
  $('status').textContent = el < 1.5 ? T.learning : startedAt === null ? (pops.length ? T.starting : T.waiting) : risk >= thr.value ? T.done : readyAt !== null ? T.getReady : T.popping;
  $('status').classList.toggle('ready', readyAt !== null);
  if (mayAlarm && !alarmed && risk >= thr.value) alarm(risk);
  // Sikkerhetsnett: hører vi ingen popping etter 4 min, eller har lyden stoppet (skjerm av / app i bakgrunnen), si fra tydelig
  if (!alarmed && !warned && startedAt === null && el > 240){ warned = true; track('ingen_popping_hørt', {lyd: heard()}); alarm(0, T.noPopWarn); }
  if (el > 600) stop(false);
}

// --- Alarm ---
function beep(){
  if (!ctx || ctx.state === 'closed') return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'square'; o.frequency.value = 1800;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.4);
}
function alarm(risk, text, head){
  clearInterval(alarmLoop);
  $('alarm').querySelector('h2').textContent = head || T.stop; $('ack').textContent = head ? 'OK' : T.ack;
  if (!text){ alarmAt = ctx.currentTime; alarmed = true; track('varsel_gitt', {lyd: heard()}); }
  $('alarmtxt').textContent = text || (Math.round(risk) + T.alarmTxt + pops.length + ' ' + T.pops);
  $('openbag').hidden = !!text; $('alarm').style.display = 'flex';
  beep(); alarmLoop = setInterval(() => { beep(); navigator.vibrate?.(300); }, 600);
  navigator.vibrate?.([400, 150, 400]);
  const url = hook.value.trim();
  if (/^https:\/\//.test(url)) fetch(url, {method:'POST', mode:'no-cors', headers:{'Content-Type':'application/json'}, body: JSON.stringify({risk: Math.round(risk), pops: pops.length})}).catch(()=>{});
}
function stopAlarm(){ clearInterval(alarmLoop); $('alarm').style.display = 'none'; }
$('ack').onclick = () => { if (!alarmed){ stopAlarm(); return; } stop(true); };
$('go').onclick = () => running ? stop(true) : start();
$('cancel').onclick = () => stop(false);
$('again').onclick = () => { $('feedback').style.display = 'none'; start(); };
$('pause').onclick = () => {
  if (!running) return;
  if (!paused){ paused = true; pausedAt = ctx.currentTime; $('pause').textContent = T.resumeBtn; $('status').textContent = T.paused; }
  else {                                   // flytt hele tidslinjen fram, så pausen ikke regnes som stillhet
    const d = ctx.currentTime - pausedAt; if (readyAt !== null) readyAt += d;
    pops = pops.map(p => p + d); t0 += d; tPeak += d; if (startedAt !== null) startedAt += d; paused = false; $('pause').textContent = T.pauseBtn;
  }
};

// --- Læring: juster terskelen litt ut fra resultatet ---
document.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => {
  const fb = b.dataset.fb;
  if (!lastFb && fb !== 'test') track('resultat_meldt', {svar: {ok:'perfekt', burnt:'svidd', raw:'for tidlig'}[fb] || 'annet', stoppet_av: lastAlarmed ? 'varsel' : 'bruker'});
  // Bare én tilbakemelding per pose teller; nytt trykk erstatter forrige. Lær bare når det var alarmen som bestemte stoppet.
  if (lastFb){ offsets._learn = (offsets._learn || 0) - lastFb.d; if (lastFb.counted) offsets._n = Math.max(0, (offsets._n || 1) - 1); }
  const n = offsets._n || 0, step = n < 3 ? 5 : n < 10 ? 3 : 2;   // lærer raskt i starten, roligere etter hvert
  const learn = lastAlarmed && fb !== 'test';
  const d = !learn ? 0 : fb === 'burnt' ? -step : fb === 'raw' ? step : 0;
  offsets._learn = Math.max(-30, Math.min(30, (offsets._learn || 0) + d)); if (learn) offsets._n = n + 1; saveOffsets();
  lastFb = {d, counted: learn}; document.querySelectorAll('[data-fb]').forEach(x => x.classList.toggle('on', x === b));
  thr.value = modeThr(mode); showThr();
  const runs = store.get('runs', []); if (runs.length) { runs[runs.length - 1].fb = fb; store.set('runs', runs); drawHist(); }
  $('fbmsg').textContent = (fb === 'test' ? T.fbTestMsg : !lastAlarmed ? T.fbNoLearn : fb === 'ok' ? T.fbKeep : T.fbAdj + thr.value + ' %.') + ' ' + T.learnN + (offsets._n || 0) + (offsets._n === 1 ? T.learnN1 : T.learnN2) + '.';
  if (fb === 'ok') burst(30);
  showShare(fb);
});
$('reset').onclick = () => { store.set('hist', []); for (const k in offsets) delete offsets[k]; saveOffsets(); store.set('runs', []); drawHist(); setMode(mode); };

// --- «Send resultatet»: frivillig, én gang per pose. Det som vises i boksen er nøyaktig feltene som sendes. Aldri lyd. ---
const STATS = 'https://stats.popnanny.com/api/send', SITE = 'e1426851-c8f2-448f-9bd7-b52b4920187d';
let shareRun = null; const sentRuns = new Set();
let phoneGuess = /iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : '';
navigator.userAgentData?.getHighEntropyValues?.(['model']).then(v => { if (v.model) phoneGuess = v.model; }).catch(() => {});
function shareData(){
  const r = shareRun, d = {
    app: 24, result: {ok:'perfect', burnt:'burnt', raw:'unpopped'}[r.fb], stopped_by: r.al !== null ? 'alarm' : 'user',
    mode: r.mode, threshold: r.thr, pops: r.pops, popping_started_s: r.st, alarm_s: r.al, alarm_lead_s: r.lead, stopped_s: r.end, sound_quality: r.lyd,
    phone: $('shPhone').value.trim(), popcorn: $('shBrand').value.trim(), microwave: $('shOven').value.trim(), watt: $('shWatt').value, bag: setup.bag, language: lang
  };
  for (const k in d) if (d[k] === '' || d[k] === null || d[k] === undefined) delete d[k];
  // Popptider i tideler av sekunder: første fra start, så avstanden til forrige. Deles opp fordi Umami tar høyst 500 tegn per felt.
  let prev = 0, part = '', n = 1;
  for (const x of r.tl.split(',').map(Number)){
    const s = String(x - prev); prev = x;
    if (part.length + s.length + 1 > 480){ d['pop_times_' + n++] = part; part = ''; if (n > 8) break; }
    part += (part ? ' ' : '') + s;
  }
  if (part) d['pop_times_' + n] = part;
  return d;
}
const shareText = () => Object.entries(shareData()).map(([k, v]) => k + ': ' + v).join('\n');
// Kort oppsummering som alltid er synlig, også når feltene er lukket: resultat, stopptid og det brukeren har oppgitt
function shareSum(){
  const r = shareRun, s = Math.round(r.end), w = $('shWatt').value;
  return [{ok: T.rOk, burnt: T.rBurnt, raw: T.rRaw}[r.fb], Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), $('shOven').value.trim(), w && w + ' W', $('shBrand').value.trim(), $('shPhone').value.trim()].filter(Boolean).join(' · ');
}
function drawShare(){ $('shSum').textContent = shareSum(); $('shData').textContent = shareText(); $('shMail').href = 'mailto:hello@popnanny.com?subject=PopNanny%20result&body=' + encodeURIComponent(shareText()); }
function showShare(fb){
  const r = store.get('runs', []).slice(-1)[0];
  if (fb === 'test' || !r || r.end === undefined || sentRuns.has(r.t)){ $('share').hidden = $('shLink').hidden = true; return; }
  if (!shareRun || shareRun.t !== r.t){
    $('shPhone').value = store.get('phone', '') || phoneGuess; $('shBrand').value = setup.brand || ''; $('shOven').value = setup.oven || ''; $('shWatt').value = setup.watt || '';
    $('shMail').hidden = true; $('shMsg').textContent = ''; $('shMore').open = false; shareOpen = store.get('shareNo', 0) < 2;
  }
  shareRun = r; drawShare(); drawOpen();
}
// Ikke mas: «Ikke nå» to ganger på rad, så blir boksen bare en liten lenke til neste gang noen deler
let shareOpen = true;
function drawOpen(){ $('share').hidden = !shareOpen; $('shLink').hidden = shareOpen; }
$('shNo').onclick = () => { store.set('shareNo', store.get('shareNo', 0) + 1); shareOpen = false; $('shMsg').textContent = ''; drawOpen(); $('shLink').focus({preventScroll: true}); };
$('shLink').onclick = () => { shareOpen = true; drawOpen(); $('shBtn').focus({preventScroll: true}); };
for (const id of ['shPhone', 'shBrand', 'shOven', 'shWatt']) $(id).addEventListener('input', drawShare);
$('shBtn').onclick = async () => {
  const run = shareRun, btn = $('shBtn'), data = shareData(); if (!run || btn.disabled) return;
  btn.disabled = true; $('shMail').hidden = true; $('shMsg').textContent = T.shSending;
  let ok = false;
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 10000);
  try{
    const res = await fetch(STATS, {method:'POST', credentials:'omit', signal: ac.signal, headers:{'Content-Type':'application/json'},
      body: JSON.stringify({type:'event', payload:{website: SITE, hostname: location.hostname, url:'/', name:'resultat_sendt', data}})});
    ok = res.ok && !!(await res.json()).sessionId;                  // Umami svarer 200 uten sessionId når den forkaster kallet
  }catch(e){}
  clearTimeout(to); btn.disabled = false;
  if (ok){ sentRuns.add(run.t); store.set('phone', data.phone || ''); store.set('shareNo', 0); store.set('shared', store.get('shared', 0) + 1); }
  if (shareRun !== run && shareRun?.t !== run.t || running) return;   // ny pose i mellomtiden
  if (ok) $('share').hidden = true; else $('shMail').hidden = false;
  $('shMsg').textContent = ok ? T.shOk + ' ' + T.shCount + store.get('shared', 1) + '.' : T.shErr;
};

// --- «Fra andre kjøkken»: samletall fra delte poser (tools/community). Uten tall vises bare «her kommer det», aldri oppdiktede tall. ---
const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
async function drawCommunity(){
  let c; try{ const r = await fetch('/community/stats.json'); if (!r.ok) return; c = await r.json(); }catch(e){ return; }
  if (!Number.isInteger(c?.total) || !Array.isArray(c.groups)) return;
  const list = $('cmList'), ready = c.groups.some(g => g.lo && g.hi); list.textContent = '';
  $('cmText').textContent = ready ? T.cmNow : T.cmSoon;
  for (const g of c.groups){
    const li = document.createElement('li'), w = document.createElement('span'); w.textContent = g.watt + ' W'; li.append(w);
    if (g.lo && g.hi){ const t = document.createElement('span'); t.className = 'time'; t.textContent = g.lo === g.hi ? mmss(g.lo) : mmss(g.lo) + '–' + mmss(g.hi); li.append(t); }
    else {
      const b = document.createElement('span'), i = document.createElement('i'), n = document.createElement('span');
      b.className = 'bar'; b.setAttribute('aria-hidden', 'true'); i.style.width = Math.min(100, 100 * g.n / c.goal) + '%'; b.append(i); n.textContent = g.n + ' / ' + c.goal; li.append(b, n);
    }
    list.append(li);
  }
  list.hidden = !c.groups.length; $('cmTot').hidden = false; $('cmTot').textContent = c.total ? T.cmTotal + c.total : T.cmFirst;
}
drawCommunity();

// --- Grafikk: popcorn som spretter ut av måleren ved hvert popp ---
const fx = $('fx'), g2 = fx.getContext('2d'); let parts = [], fxOn = false;
function sizeFx(){ const r = fx.getBoundingClientRect(), d = devicePixelRatio || 1; fx.width = r.width * d; fx.height = r.height * d; g2.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', sizeFx); sizeFx();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function kernel(x, y, r, rot){
  g2.save(); g2.translate(x, y); g2.rotate(rot); g2.fillStyle = '#fff4d6';
  for (const [dx, dy, rr] of [[0,0,1],[0.7,-0.4,0.75],[-0.65,-0.45,0.7],[0.1,-0.9,0.65],[-0.4,0.5,0.6],[0.5,0.55,0.55]]){ g2.beginPath(); g2.arc(dx*r, dy*r, rr*r, 0, 7); g2.fill(); }
  g2.fillStyle = '#f2c14e'; g2.beginPath(); g2.arc(0.15*r, 0.25*r, 0.35*r, 0, 7); g2.fill(); g2.restore();
}
function burst(n){
  if (reduce) return;
  const w = fx.clientWidth, h = fx.clientHeight;
  for (let i = 0; i < n; i++) parts.push({x: w/2 + (Math.random()-0.5)*w*0.25, y: h*0.55, vx: (Math.random()-0.5)*5, vy: -5 - Math.random()*5, r: 6 + Math.random()*6, rot: Math.random()*6, vr: (Math.random()-0.5)*0.3, life: 1});
  if (!fxOn){ fxOn = true; requestAnimationFrame(anim); }
  const big = $('risk'); big.classList.remove('pulse'); void big.offsetWidth; big.classList.add('pulse');
}
// Ett popcorn spretter opp fra begeret for hvert popp som høres
const bucketEl = document.querySelector('.stage svg.bucket'); let puffs = [];
function popOne(){
  bump($('tally')); setTally(lastPopped, true);
  if (reduce) return;
  const w = fx.clientWidth, h = fx.clientHeight;           // begerkanten ligger ~48 % ned i lerretet, x 28–72 %
  const x = w * (0.33 + Math.random() * 0.34);
  // Tilfeldig bue: vinkel opptil ±55° fra loddrett, av og til et ekstra høyt hopp
  const ang = (Math.random() - 0.5) * 1.9 + (x - w/2) / w * 0.8, sp = 6 + Math.random() * 3 + (Math.random() < 0.15 ? 2 : 0);
  parts.push({x, y: h * 0.47, vx: Math.sin(ang) * sp, vy: -Math.cos(ang) * sp, r: 7 + Math.random() * 6, rot: Math.random()*6, vr: (Math.random()-0.5)*0.4, life: 1, s: 0.3, rim: h * 0.47});
  puffs.push({x, y: h * 0.47, t: 0, rot: Math.random()});
  if (!fxOn){ fxOn = true; requestAnimationFrame(anim); }
  bucketEl.classList.remove('hop'); void bucketEl.getBoundingClientRect(); bucketEl.classList.add('hop');
}
function bump(e){ e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
let lastPopped = null;
// Telleren: anslått andel poppet når det finnes, ellers antall popp
function setTally(p, fromPop){
  if (!fromPop) lastPopped = p;
  const n = typeof pops !== 'undefined' ? pops.length : 0;
  if (lastPopped === null){ $('tP').textContent = n; $('tL').textContent = T.tallyPops; $('tN').textContent = ''; }
  else { $('tP').textContent = Math.round(lastPopped * 100) + '%'; $('tL').textContent = T.tallyPct; $('tN').textContent = n + T.tallyN; }
}
function anim(){
  g2.clearRect(0, 0, fx.clientWidth, fx.clientHeight);
  parts = parts.filter(p => p.life > 0 && p.y < fx.clientHeight + 30);
  for (const p of parts){ p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= (p.rim && p.vy > 0 && p.y > p.rim - 20) ? 0.09 : 0.012; if (p.s !== undefined && p.s < 1) p.s = Math.min(1, p.s + 0.18); g2.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5)); kernel(p.x, p.y, p.r * (p.s ?? 1), p.rot); }
  puffs = puffs.filter(f => f.t < 1);
  for (const f of puffs){                                   // lite «pop»-glimt: korte streker ut fra kanten
    f.t += 0.08; g2.globalAlpha = 1 - f.t; g2.strokeStyle = '#1F2A55'; g2.lineWidth = 2.5; g2.lineCap = 'round';
    for (let i = 0; i < 5; i++){ const a = f.rot + i * 1.2566, r1 = 8 + f.t * 10, r2 = r1 + 6 * (1 - f.t);
      g2.beginPath(); g2.moveTo(f.x + Math.cos(a)*r1, f.y - 6 + Math.sin(a)*r1); g2.lineTo(f.x + Math.cos(a)*r2, f.y - 6 + Math.sin(a)*r2); g2.stroke(); }
  }
  g2.globalAlpha = 1;
  if (parts.length || puffs.length) requestAnimationFrame(anim); else { fxOn = false; g2.clearRect(0, 0, fx.clientWidth, fx.clientHeight); }
}

// --- Sponsor: kobles til adminsiden (/cfg/config.json) når den er i drift ---

// --- Oppsett-skjema og historikk ---
const MODE_NAME = {safe: T.mSafe, classic: T.mClassic, dare: T.mDare, };
function profLabel(){ const p = [setup.oven, setup.watt && setup.watt + ' W', setup.brand, setup.bag && ({mini:'Mini', std:T.bagStd, large:T.bagLarge})[setup.bag]].filter(Boolean); return p.length ? p.join(' · ') : T.defaultProf; }
function drawHist(){
  const runs = store.get('runs', []).slice(-10).reverse(), tb = $('histBody');
  if (!runs.length){ tb.innerHTML = '<tr><td colspan="5">' + T.noHist + '</td></tr>'; return; }
  const fmt = new Intl.DateTimeFormat({nb:'nb-NO', en:'en-GB', sv:'sv-SE', da:'da-DK', de:'de-DE', fr:'fr-FR', es:'es-ES', pt:'pt-BR'}[lang] || 'en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
  tb.textContent = '';
  for (const r of runs){
    const tr = document.createElement('tr');
    for (const v of [fmt.format(r.t), MODE_NAME[r.mode] || r.mode, r.pops, r.secs + ' s', r.fb === 'ok' ? T.rOk : r.fb === 'burnt' ? T.rBurnt : r.fb === 'raw' ? T.rRaw : r.fb === 'test' ? T.rTest : T.rNone]){ const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }
    tb.appendChild(tr);
  }
}
const FIELDS = {sBrand:'brand', sOven:'oven', sWatt:'watt', sBag:'bag'};
for (const [id, k] of Object.entries(FIELDS)){
  $(id).value = setup[k] || '';
  $(id).addEventListener('change', () => {
    setup[k] = $(id).value.trim().slice(0, 40); store.set('setup', setup);
    offsets = allOffsets[profKey()] || (allOffsets[profKey()] = {});
    $('profName').textContent = profLabel(); setMode(mode);
  });
}
// tidligere brukte popcornmerker som forslag
const usedBrands = [...new Set([...Object.keys(allOffsets).map(k => k.split('|')[2]).filter(Boolean), ...(BRANDS[lang] || [])])];   // egne + vanlige merker i markedet
$('brands').innerHTML = ''; usedBrands.forEach(b => { const o = document.createElement('option'); o.value = b; $('brands').appendChild(o); });
$('profName').textContent = profLabel(); drawHist();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
