'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try{ const v = localStorage.getItem('popnanny.'+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem('popnanny.'+k, JSON.stringify(v)); }catch(e){} }
};

const L = {
 en: {sub:'Put your phone 30–50 cm from the microwave door. Tap Start first, then start the microwave.', riskLbl:'% burn risk', pops:'pops', rate:'pops/s', gap:'s quiet', start:'Start listening', stopBtn:'Stop', ready:'Ready', how:'How did it turn out?', fbRaw:'Lots unpopped', fbOk:'Perfect', fbBurnt:'Burnt', fbHint:'Your answer adjusts the threshold a little for next time.', thrQ:'How much risk will you take?', scaleLo:'Careful<br>(more unpopped)', scaleHi:'Max pop<br>(may burn)', settings:'Settings', sens:'Pop sensitivity', sensHint:'Raise it if pops are missed, lower it if kitchen noise counts as pops.', hook:'Home Assistant webhook (optional)', hookHint:'Gets a POST with the risk when the alarm goes off. Stored only in this browser.', reset:'Reset learning', privacy:'Sound is processed only on your phone and never recorded. Your settings and a log of your last bags (pop times only) are stored in this browser. Nothing is sent, except the webhook if you add one.', stop:'Stop the microwave!', ack:'Stopped', careful:'careful', normal:'normal', max:'max pop', noMic:'No microphone access. Allow the microphone for this page and try again.', learning:'Learning background noise …', starting:'Popping is starting …', waiting:'Waiting for pops …', popping:'Popping', done:'Done!', alarmTxt:' % burn risk · ', fbKeep:'Great! Threshold kept.', fbAdj:'Threshold adjusted to ', modeQ:'Pick your popping style', mSafe:'Safe Nanny', mSafeD:'Never burnt, a few unpopped', mClassic:'Movie Night', mClassicD:'Balanced', mDare:'Daredevil', mDareD:'Every last kernel', mSmart:'Smart', mSmartD:'Learns from your feedback', thrQ:'Fine-tune burn-risk threshold', autoSens:'Auto-tune listening', poppedLbl:'popped (est.)', qualLbl:'listening', wakeLbl:'screen', wakeHint:'Keep this screen open while popping – PopNanny keeps it awake for you.', qGood:'good', qOk:'ok', qWeak:'weak', qWeakMsg:'Weak signal – move the phone closer to the microwave door.', wakeOn:'awake', wakeOff:'may sleep', wakeOffMsg:'Your browser can’t keep the screen on – turn off auto-lock while popping.', hintSafe:'Stops early. You may get a few unpopped kernels, but never a burnt bag.', hintClassic:'The sweet spot for most microwaves.', hintDare:'Waits for the very last pops. Living dangerously.', hintSmart:'Starts balanced and adjusts to your microwave from your feedback.', pauseBtn:'⏸ Pause', resumeBtn:'▶ Resume', cancelBtn:'⏹ Cancel', again:'🍿 New bag', newBag:'🍿 New bag', paused:'Paused', nerdT:'My setup (optional, for nerds)', nerdHint:'Not needed to get started. PopNanny learns separately for each microwave and popcorn you set up here.', sBrand:'Popcorn brand', sBag:'Bag size', sOven:'Microwave brand', sWatt:'Power', unknown:'Don’t know', bagStd:'Standard', bagLarge:'Large / family', profile:'Profile', history:'Your last bags', hWhen:'When', hMode:'Mode', hPops:'Pops', hTime:'Time', hResult:'Result', noHist:'No bags yet.', rOk:'Perfect', rBurnt:'Burnt', rRaw:'Unpopped', rNone:'–', defaultProf:'Standard', alarmAt:'Alarm at', sponsorBy:'Tonight’s popcorn is brought to you by', partner:'Popcorn brand? Partner with PopNanny', popNow:'🍿 It’s popping now!', tallyPops:'pops', tallyPct:'popped', tallyN:' pops', fbNoLearn:'Thanks! You stopped it yourself, so the alarm isn’t adjusted.', noPopWarn:'No popping heard for 4 minutes – check the microwave!', bgWarn:'Keep PopNanny open on screen – many phones stop listening in the background.', aboutH:'How PopNanny works', about1:'Microwave popcorn is done when the popping slows down to about two seconds between pops. PopNanny counts the pops with your phone’s microphone, filters out background noise, and estimates how much of the bag has popped from how fast the popping fades. You choose how much risk to take: stop early and never burn a bag, or wait longer for fewer unpopped kernels.', faqH:'FAQ', q1:'Do I need to install an app?', a1:'No. PopNanny runs in the browser on any phone. You can add it to your home screen to use it like an app.', q2:'Is my audio recorded or uploaded?', a2:'No. Sound is analysed on your phone only. Nothing is recorded, stored or sent anywhere.', q3:'Where should I put my phone?', a3:'30–50 cm from the microwave door, with the screen on. Start PopNanny first, then the microwave.', q4:'Does it get better over time?', a4:'Yes. Tell PopNanny how each bag turned out. It adjusts the alarm for your microwave and popcorn, in every mode, and remembers it in this browser.', langBtn:'Norsk', learnN:'Learned from ', learnN1:' bag', learnN2:' bags'},
 nb: {sub:'Legg telefonen 30–50 cm fra ovnsdøra. Trykk Start først, så mikrobølgeovnen.', riskLbl:'% brennrisiko', pops:'popp', rate:'popp/s', gap:'s stille', start:'Start lytting', stopBtn:'Stopp', ready:'Klar', how:'Hvordan ble det?', fbRaw:'Mye upoppet', fbOk:'Perfekt', fbBurnt:'Svidd', fbHint:'Svaret justerer terskelen litt for neste gang.', thrQ:'Hvor mye risiko tar du?', scaleLo:'Forsiktig<br>(mer upoppet)', scaleHi:'Maks popp<br>(kan svi seg)', settings:'Innstillinger', sens:'Følsomhet for popp', sensHint:'Øk hvis den ikke hører poppene, senk hvis den teller kjøkkenlyd.', hook:'Home Assistant-webhook (valgfritt)', hookHint:'Får et POST-kall med risiko når alarmen går. Lagres bare i denne nettleseren.', reset:'Nullstill læring', privacy:'Lyden behandles bare på telefonen og tas aldri opp. Innstillinger og en logg over de siste posene (bare tidspunkter for popp) lagres i denne nettleseren. Ingenting sendes, bortsett fra webhook hvis du legger inn en.', stop:'Stopp ovnen!', ack:'Stoppet', careful:'forsiktig', normal:'normal', max:'maks popp', noMic:'Fikk ikke tilgang til mikrofonen. Tillat mikrofon for denne siden og prøv igjen.', learning:'Lærer bakgrunnslyden …', starting:'Poppingen starter …', waiting:'Venter på popp …', popping:'Popper', done:'Ferdig!', alarmTxt:' % brennrisiko · ', fbKeep:'Flott! Terskelen beholdes.', fbAdj:'Terskelen er justert til ', modeQ:'Velg poppestil', mSafe:'Barnevakten', mSafeD:'Aldri svidd, litt upoppet', mClassic:'Kinokveld', mClassicD:'Balansert', mDare:'Våghals', mDareD:'Hvert eneste korn', mSmart:'Smart', mSmartD:'Lærer av svarene dine', thrQ:'Finjuster terskelen for brennrisiko', autoSens:'Automatisk justering av lyttingen', poppedLbl:'poppet (anslag)', qualLbl:'lytting', wakeLbl:'skjerm', wakeHint:'Hold skjermen åpen mens det popper – PopNanny holder den våken for deg.', qGood:'god', qOk:'ok', qWeak:'svak', qWeakMsg:'Svakt signal – flytt telefonen nærmere ovnsdøra.', wakeOn:'våken', wakeOff:'kan sovne', wakeOffMsg:'Nettleseren kan ikke holde skjermen på – slå av automatisk skjermlås mens det popper.', hintSafe:'Stopper tidlig. Kanskje noen upoppede korn, men aldri en svidd pose.', hintClassic:'Det beste kompromisset for de fleste ovner.', hintDare:'Venter på de aller siste poppene. Lever farlig.', hintSmart:'Starter balansert og tilpasser seg ovnen din ut fra svarene dine.', pauseBtn:'⏸ Pause', resumeBtn:'▶ Fortsett', cancelBtn:'⏹ Avbryt', again:'🍿 Ny pose', newBag:'🍿 Ny pose', paused:'Pause', nerdT:'Mitt oppsett (valgfritt, for nerder)', nerdHint:'Trengs ikke for å komme i gang. PopNanny lærer for hver mikrobølgeovn og popcorntype du legger inn her.', sBrand:'Popcornmerke', sBag:'Posestørrelse', sOven:'Mikrobølgeovn (merke)', sWatt:'Effekt', unknown:'Vet ikke', bagStd:'Vanlig', bagLarge:'Stor / familie', profile:'Profil', history:'Dine siste poser', hWhen:'Når', hMode:'Modus', hPops:'Popp', hTime:'Tid', hResult:'Resultat', noHist:'Ingen poser ennå.', rOk:'Perfekt', rBurnt:'Svidd', rRaw:'Upoppet', rNone:'–', defaultProf:'Standard', alarmAt:'Alarm ved', sponsorBy:'Kveldens popcorn er levert av', partner:'Popcornmerke? Bli partner med PopNanny', popNow:'🍿 Det popper nå!', tallyPops:'popp', tallyPct:'poppet', tallyN:' popp', docTitle:'PopNanny – popcornvakten som lytter | Aldri mer svidd popcorn', fbNoLearn:'Takk! Du stoppet selv, så alarmen justeres ikke.', noPopWarn:'Hører ingen popping etter 4 minutter – sjekk ovnen!', bgWarn:'Hold PopNanny åpen på skjermen – mange mobiler slutter å lytte i bakgrunnen.', aboutH:'Slik virker PopNanny', about1:'Mikrobølgepopcorn er ferdig når poppingen har roet seg til rundt to sekunder mellom hvert popp. PopNanny teller poppene med mikrofonen på telefonen, filtrerer bort bakgrunnsstøy og anslår hvor mye av posen som er poppet ut fra hvor fort poppingen dabber av. Du velger hvor mye risiko du tar: stoppe tidlig og aldri svi en pose, eller vente lenger og få færre upoppede korn.', faqH:'Spørsmål og svar', q1:'Må jeg installere en app?', a1:'Nei. PopNanny kjører i nettleseren på alle mobiler. Du kan legge den på hjemskjermen og bruke den som en app.', q2:'Blir lyden tatt opp eller sendt noe sted?', a2:'Nei. Lyden analyseres bare på telefonen din. Ingenting tas opp, lagres eller sendes.', q3:'Hvor skal telefonen stå?', a3:'30–50 cm fra ovnsdøra, med skjermen på. Start PopNanny først, så mikrobølgeovnen.', q4:'Blir den bedre over tid?', a4:'Ja. Si fra hvordan hver pose ble. PopNanny justerer alarmen for din ovn og ditt popcorn, i alle moduser, og husker det i denne nettleseren.', langBtn:'English', learnN:'Lært av ', learnN1:' pose', learnN2:' poser'}
};
const lang = (L[store.get('lang', '')] && store.get('lang', '')) || (/^(nb|no|nn)/i.test(navigator.language || '') ? 'nb' : 'en');
const T = L[lang];
document.documentElement.lang = lang;
if (T.docTitle) document.title = T.docTitle;
document.querySelectorAll('[data-i]').forEach(e => { e.innerHTML = T[e.dataset.i]; });
$('go').textContent = T.start; $('status').textContent = T.ready;
$('langbtn').onclick = () => { store.set('lang', lang === 'nb' ? 'en' : 'nb'); location.reload(); };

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
  mode = m; store.set('mode', m);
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
  constructor(){ super(); this.floor = 0.002; this.last = -1; this.kMan = 6; this.auto = true; this.amb = 3; this.win = 0; this.winN = 0; this.winPop = false; this.n = 0; this.peakAcc = 0; this.prev = 0; this.cand = null;
    this.port.onmessage = e => { if (e.data.k) this.kMan = e.data.k; if (e.data.auto !== undefined) this.auto = e.data.auto; }; }
  process(inputs){
    const ch = inputs[0] && inputs[0][0]; if (!ch) return true;
    let peak = 0, sum = 0;
    for (let i = 0; i < ch.length; i++){ const a = Math.abs(ch[i]); if (a > peak) peak = a; sum += a; }
    const mean = sum / ch.length, t = currentTime;
    this.floor = this.floor * 0.995 + mean * 0.005;              // støygulv (ovnsduren)
    const ratio = peak / Math.max(this.floor, 1e-5);
    // Automatisk: lær hvor høye de vanlige "ikke-popp"-toppene er, og sett terskelen godt over dem
    const k = this.auto ? Math.min(20, Math.max(3, this.amb * 1.8)) : this.kMan;
    // Et ekte popp er et kort klikk: stille rett før, høyt, og ferdig etter noen få ms.
    // Prat, klirring og dørsmell varer lenger -> avvises (og teller som vanlig bakgrunn).
    if (this.cand){
      if (ratio > this.cand.k * 0.5) this.cand.loud += ch.length / sampleRate;
      if (t - this.cand.t > 0.04){
        if (this.cand.loud <= 0.02){ this.last = this.cand.t; this.winPop = true; this.port.postMessage({pop: this.cand.t, ratio: this.cand.ratio, k: this.cand.k}); }
        this.cand = null;
      }
    } else if (ratio > k && peak > 0.008 && this.prev < k * 0.7 && t - this.last > 0.06){
      this.cand = {t, ratio, k, loud: 0};
    }
    this.prev = ratio;
    this.win = Math.max(this.win, ratio);
    if (++this.winN >= 32){ if (!this.winPop) this.amb = this.amb * 0.92 + this.win * 0.08; this.win = 0; this.winN = 0; this.winPop = false; }
    this.peakAcc = Math.max(this.peakAcc, peak);
    if (++this.n % 8 === 0){ this.port.postMessage({lvl: this.peakAcc, k}); this.peakAcc = 0; }
    return true;
  }
}
registerProcessor('pop-detector', PopDetector);`;

let ctx, stream, node, wakeLock, timer, running = false;
let paused = false, pausedAt = 0, hasRun = false;
let lastFb = null, lastAlarmed = false, starting = false, warned = false;
let pops = [], ratios = [], kNow = 6, t0 = 0, peakRate = 0, tPeak = 0, alarmed = false, alarmLoop, startedAt = null, manualStart = false, bg = 0, c0 = 0, alarmAt = null; const hist = [];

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
    $('msg').textContent = T.noMic; $('msg').className = 'err'; return;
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
  pops = []; ratios = []; fill = 0; drawPile(0, 0); setTally(null); t0 = ctx.currentTime; warned = false; peakRate = 0; tPeak = 0; alarmed = false; running = true; startedAt = null; bg = 0; c0 = 0; alarmAt = null; hist.length = 0; $('popnow').style.display = '';
  $('feedback').style.display = 'none';
  $('go').textContent = T.stopBtn; $('go').classList.add('stop');
  paused = false; hasRun = true; $('ctl').style.display = 'flex'; $('pause').textContent = T.pauseBtn;
  timer = setInterval(tick, 100);
}

function logRun(){
  if (!ctx || pops.length < 8) return;
  const runs = store.get('runs', []);
  runs.push({t: Date.now(), mode, thr: +thr.value, pops: pops.length, secs: Math.round((pops[pops.length - 1] || t0) - t0), prof: profKey(), fb: null,
    st: startedAt === null ? null : Math.round((startedAt - t0) * 10) / 10, al: alarmAt === null ? null : Math.round((alarmAt - t0) * 10) / 10,
    tl: pops.map(p => Math.round((p - t0) * 10)).join(',')});   // tidslinje i tideler av sekunder – bare tidspunkter, aldri lyd
  store.set('runs', runs.slice(-30)); drawHist();
}
function stop(showFb){
  if (running) logRun();
  running = false; clearInterval(timer); stopAlarm();
  try{ node?.disconnect(); stream?.getTracks().forEach(t => t.stop()); ctx?.close(); }catch(e){}
  try{ wakeLock?.release(); }catch(e){} $('wake').textContent = '–';
  $('go').textContent = hasRun ? T.newBag : T.start; $('go').classList.remove('stop'); $('ctl').style.display = 'none'; $('popnow').style.display = 'none'; paused = false;
  $('status').textContent = T.ready; $('lvl').style.width = '0';
  lastFb = null; lastAlarmed = alarmed; $('fbmsg').textContent = ''; document.querySelectorAll('[data-fb]').forEach(x => x.classList.remove('on'));
  if (showFb && pops.length >= 8) $('feedback').style.display = 'block';
}

// --- Risikomodell ---
const clamp = x => Math.max(0, Math.min(1, x));
function startPopping(now, manual){ startedAt = now; manualStart = !!manual; peakRate = 0; tPeak = now; hist.length = 0; c0 = pops.filter(p => p < now - 8).length; $('popnow').style.display = 'none'; }
$('popnow').onclick = () => { if (running && startedAt === null){ startPopping(ctx.currentTime, true); burst(10); } };
const median = a => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
function tick(){
  if (paused) return;
  const now = ctx.currentTime, el = now - t0;
  const cnt = w => { let n = 0; for (let i = pops.length - 1; i >= 0 && now - pops[i] < w; i--) n++; return n; };
  const recent = cnt(2) / 2;                                        // vises i statistikken
  // Modell v10 (simulert mot 300 poser × 6 lytteforhold × 3 moduser, se README):
  // 1) Bakgrunn = roligste 4 s-vindu mens vi venter. 2) Start når det popper jevnt over bakgrunnen.
  // 3) Andel poppet = telt / (telt + rate · tau), der tau er hvor fort poppingen dabber av (glattet over 8 s).
  if (startedAt === null && el > 1.5){
    if (now - 8 - (t0 + 1.5) >= 4){ let m = Infinity; for (let e = t0 + 5.5; e <= now - 8; e += 1){ let n = 0; for (const p of pops) if (p > e - 4 && p <= e) n++; m = Math.min(m, n / 4); } bg = m; }
    if (cnt(8) - bg * 8 >= 12 && cnt(4) / 4 - bg >= 1.5) startPopping(now);
  }
  const started = startedAt !== null;
  let popped = null, risk = 0, popsSince = 0;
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
      risk = 100 * clamp((popped - 0.80) / 0.20);
    }
  }
  const lastPop = pops.length ? pops[pops.length - 1] : null;
  const gap = lastPop === null ? 0 : now - lastPop;
  const q = median(ratios);
  const qual = !ratios.length ? null : q > 2.2 ? 'good' : q > 1.5 ? 'ok' : 'weak';
  // Tidssperre: en ekte pose popper i minst et minutt, så ingen alarm før poppingen har pågått en stund
  const minPop = manualStart ? 20 : 30;
  const mayAlarm = startedAt !== null && popsSince >= 15 && now - startedAt >= minPop;
  if (!mayAlarm) risk = Math.min(risk, thr.value - 1);              // vis ikke «ferdig» før sperren er over
  fill = popped !== null ? popped : Math.min(0.5, pops.length / 60);
  drawRisk(risk);
  $('pops').textContent = pops.length;
  $('rate').textContent = recent.toFixed(1);
  $('gap').textContent = lastPop === null ? '–' : gap.toFixed(1);
  $('popped').textContent = popped === null ? '–' : Math.round(popped * 100) + ' %';
  setTally(popped);
  $('qual').textContent = qual ? T['q' + qual[0].toUpperCase() + qual.slice(1)] : '–';
  $('qual').style.color = qual === 'weak' ? 'var(--bad)' : qual === 'ok' ? 'var(--warn)' : qual ? 'var(--ok)' : '';
  if (qual === 'weak' && el > 20) $('msg').textContent = T.qWeakMsg;
  $('status').textContent = el < 1.5 ? T.learning : startedAt === null ? (pops.length ? T.starting : T.waiting) : risk < thr.value ? T.popping : T.done;
  if (mayAlarm && !alarmed && risk >= thr.value) alarm(risk);
  // Sikkerhetsnett: hører vi ingen popping etter 4 min, eller har lyden stoppet (skjerm av / app i bakgrunnen), si fra tydelig
  if (!alarmed && !warned && startedAt === null && el > 240){ warned = true; alarm(0, T.noPopWarn); }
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
function alarm(risk, text){
  if (!text){ alarmAt = ctx.currentTime; alarmed = true; }
  $('alarmtxt').textContent = text || (Math.round(risk) + T.alarmTxt + pops.length + ' ' + T.pops);
  $('alarm').style.display = 'flex';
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
    const d = ctx.currentTime - pausedAt;
    pops = pops.map(p => p + d); t0 += d; tPeak += d; if (startedAt !== null) startedAt += d; paused = false; $('pause').textContent = T.pauseBtn;
  }
};

// --- Læring: juster terskelen litt ut fra resultatet ---
document.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => {
  const fb = b.dataset.fb;
  // Bare én tilbakemelding per pose teller; nytt trykk erstatter forrige. Lær bare når det var alarmen som bestemte stoppet.
  if (lastFb){ offsets._learn = (offsets._learn || 0) - lastFb.d; offsets._n = Math.max(0, (offsets._n || 1) - 1); }
  const n = offsets._n || 0, step = n < 3 ? 5 : n < 10 ? 3 : 2;   // lærer raskt i starten, roligere etter hvert
  const d = !lastAlarmed ? 0 : fb === 'burnt' ? -step : fb === 'raw' ? step : 0;
  offsets._learn = Math.max(-30, Math.min(30, (offsets._learn || 0) + d)); if (lastAlarmed) offsets._n = n + 1; saveOffsets();
  lastFb = {d}; document.querySelectorAll('[data-fb]').forEach(x => x.classList.toggle('on', x === b));
  thr.value = modeThr(mode); showThr();
  const runs = store.get('runs', []); if (runs.length) { runs[runs.length - 1].fb = fb; store.set('runs', runs); drawHist(); }
  $('fbmsg').textContent = (!lastAlarmed ? T.fbNoLearn : fb === 'ok' ? T.fbKeep : T.fbAdj + thr.value + ' %.') + ' ' + T.learnN + offsets._n + (offsets._n === 1 ? T.learnN1 : T.learnN2) + '.';
  if (fb === 'ok') burst(30);
});
$('reset').onclick = () => { store.set('hist', []); for (const k in offsets) delete offsets[k]; saveOffsets(); store.set('runs', []); drawHist(); setMode(mode); };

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

// --- Sponsor (valgfri sponsor.json: {"name","img","url"}; logoen må ligge på popnanny.com) ---
fetch('sponsor.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(sp => {
  if (!sp || !sp.img) return;
  $('sponsorimg').src = sp.img; $('sponsorimg').alt = sp.name || ''; if (/^https:\/\//.test(sp.url || '')) $('sponsorlink').href = sp.url;
  $('sponsor').style.display = 'block';
}).catch(() => {});

// --- Oppsett-skjema og historikk ---
const MODE_NAME = {safe: T.mSafe, classic: T.mClassic, dare: T.mDare, };
function profLabel(){ const p = [setup.oven, setup.watt && setup.watt + ' W', setup.brand, setup.bag && ({mini:'Mini', std:T.bagStd, large:T.bagLarge})[setup.bag]].filter(Boolean); return p.length ? p.join(' · ') : T.defaultProf; }
function drawHist(){
  const runs = store.get('runs', []).slice(-10).reverse(), tb = $('histBody');
  if (!runs.length){ tb.innerHTML = '<tr><td colspan="5">' + T.noHist + '</td></tr>'; return; }
  const fmt = new Intl.DateTimeFormat(lang === 'nb' ? 'nb-NO' : 'en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
  tb.textContent = '';
  for (const r of runs){
    const tr = document.createElement('tr');
    for (const v of [fmt.format(r.t), MODE_NAME[r.mode] || r.mode, r.pops, r.secs + ' s', r.fb === 'ok' ? T.rOk : r.fb === 'burnt' ? T.rBurnt : r.fb === 'raw' ? T.rRaw : T.rNone]){ const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }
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
const usedBrands = [...new Set(Object.keys(allOffsets).map(k => k.split('|')[2]).filter(Boolean))];
$('brands').innerHTML = ''; usedBrands.forEach(b => { const o = document.createElement('option'); o.value = b; $('brands').appendChild(o); });
$('profName').textContent = profLabel(); drawHist();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
