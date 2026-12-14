'use strict';
const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try{ const v = localStorage.getItem('popnanny.'+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem('popnanny.'+k, JSON.stringify(v)); }catch(e){} }
};

const L = {
 en: {sub:'Put your phone 30–50 cm from the microwave door, tap Start, then start the microwave.', riskLbl:'% burn risk', pops:'pops', rate:'pops/s', gap:'s quiet', start:'Start listening', stopBtn:'Stop', ready:'Ready', how:'How did it turn out?', fbRaw:'Lots unpopped', fbOk:'Perfect', fbBurnt:'Burnt', fbHint:'Your answer adjusts the threshold a little for next time.', thrQ:'How much risk will you take?', scaleLo:'Careful<br>(more unpopped)', scaleHi:'Max pop<br>(may burn)', settings:'Settings', sens:'Pop sensitivity', sensHint:'Raise it if pops are missed, lower it if kitchen noise counts as pops.', hook:'Home Assistant webhook (optional)', hookHint:'Gets a POST with the risk when the alarm goes off. Stored only in this browser.', reset:'Reset learning', privacy:'Sound is processed only on your phone. Nothing is stored or sent, except the webhook if you add one.', stop:'Stop the microwave!', ack:'Stopped', careful:'careful', normal:'normal', max:'max pop', noMic:'No microphone access. Allow the microphone for this page and try again.', learning:'Learning background noise …', starting:'Popping is starting …', waiting:'Waiting for pops …', popping:'Popping', done:'Done!', alarmTxt:' % burn risk · ', fbKeep:'Great! Threshold kept.', fbAdj:'Threshold adjusted to '},
 nb: {sub:'Legg telefonen 30–50 cm fra ovnsdøra, trykk Start, og start mikrobølgeovnen.', riskLbl:'% brennrisiko', pops:'popp', rate:'popp/s', gap:'s stille', start:'Start lytting', stopBtn:'Stopp', ready:'Klar', how:'Hvordan ble det?', fbRaw:'Mye upoppet', fbOk:'Perfekt', fbBurnt:'Svidd', fbHint:'Svaret justerer terskelen litt for neste gang.', thrQ:'Hvor mye risiko tar du?', scaleLo:'Forsiktig<br>(mer upoppet)', scaleHi:'Maks popp<br>(kan svi seg)', settings:'Innstillinger', sens:'Følsomhet for popp', sensHint:'Øk hvis den ikke hører poppene, senk hvis den teller kjøkkenlyd.', hook:'Home Assistant-webhook (valgfritt)', hookHint:'Får et POST-kall med risiko når alarmen går. Lagres bare i denne nettleseren.', reset:'Nullstill læring', privacy:'Lyden behandles bare på telefonen din. Ingenting lagres eller sendes, bortsett fra webhook hvis du legger inn en.', stop:'Stopp ovnen!', ack:'Stoppet', careful:'forsiktig', normal:'normal', max:'maks popp', noMic:'Fikk ikke tilgang til mikrofonen. Tillat mikrofon for denne siden og prøv igjen.', learning:'Lærer bakgrunnslyden …', starting:'Poppingen starter …', waiting:'Venter på popp …', popping:'Popper', done:'Ferdig!', alarmTxt:' % brennrisiko · ', fbKeep:'Flott! Terskelen beholdes.', fbAdj:'Terskelen er justert til '}
};
const lang = /^(nb|no|nn)/i.test(navigator.language || '') ? 'nb' : 'en';
const T = L[lang];
document.documentElement.lang = lang;
document.querySelectorAll('[data-i]').forEach(e => { e.innerHTML = T[e.dataset.i]; });
$('go').textContent = T.start; $('status').textContent = T.ready;

// --- Innstillinger ---
const thr = $('thr'), sens = $('sens'), hook = $('hook');
thr.value = store.get('thr', 55); sens.value = store.get('sens', 5); hook.value = store.get('hook', '');
const thrText = v => v < 40 ? T.careful : v < 65 ? T.normal : T.max;
function showThr(){ $('thrv').textContent = thr.value + ' % (' + thrText(+thr.value) + ')'; drawMark(); }
thr.oninput = () => { store.set('thr', +thr.value); showThr(); };
sens.oninput = () => { store.set('sens', +sens.value); $('sensv').textContent = sens.value; sendSens(); };
hook.onchange = () => store.set('hook', hook.value.trim());
$('sensv').textContent = sens.value;

// --- Måler ---
const ARC = 396; // 270 grader av omkretsen
function drawMark(){
  const ang = 270 * thr.value / 100 * Math.PI / 180;
  const cx = 100, cy = 100;
  $('mark').setAttribute('x1', cx + 74 * Math.cos(ang)); $('mark').setAttribute('y1', cy + 74 * Math.sin(ang));
  $('mark').setAttribute('x2', cx + 96 * Math.cos(ang)); $('mark').setAttribute('y2', cy + 96 * Math.sin(ang));
}
function drawRisk(r){
  $('arc').setAttribute('stroke-dasharray', (ARC * r / 100).toFixed(1) + ' 528');
  $('arc').setAttribute('stroke', r < thr.value * 0.6 ? 'var(--ok)' : r < thr.value ? 'var(--warn)' : 'var(--bad)');
  $('risk').textContent = Math.round(r);
}
showThr(); drawRisk(0);

// --- Lyd: AudioWorklet som finner korte lydtopper (popp) ---
const workletSrc = `
class PopDetector extends AudioWorkletProcessor {
  constructor(){ super(); this.floor = 0.002; this.last = -1; this.k = 6; this.n = 0; this.peakAcc = 0;
    this.port.onmessage = e => { if (e.data.k) this.k = e.data.k; }; }
  process(inputs){
    const ch = inputs[0] && inputs[0][0]; if (!ch) return true;
    let peak = 0, sum = 0;
    for (let i = 0; i < ch.length; i++){ const a = Math.abs(ch[i]); if (a > peak) peak = a; sum += a; }
    const mean = sum / ch.length;
    const t = currentTime;
    // Støygulv følger gjennomsnittsnivået sakte (ovnsduren)
    this.floor = this.floor * 0.995 + mean * 0.005;
    if (peak > this.floor * this.k && peak > 0.02 && t - this.last > 0.06){
      this.last = t; this.port.postMessage({pop: t, peak});
    }
    this.peakAcc = Math.max(this.peakAcc, peak);
    if (++this.n % 8 === 0){ this.port.postMessage({lvl: this.peakAcc, floor: this.floor}); this.peakAcc = 0; }
    return true;
  }
}
registerProcessor('pop-detector', PopDetector);`;

let ctx, stream, node, wakeLock, timer, running = false;
let pops = [], t0 = 0, peakRate = 0, tPeak = 0, alarmed = false, alarmLoop;

const kFromSens = s => 12 - s; // følsomhet 1..10 -> terskelfaktor 11..2
function sendSens(){ if (node) node.port.postMessage({k: kFromSens(+sens.value)}); }

async function start(){
  $('msg').textContent = ''; $('msg').className = 'hint';
  try{
    stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
  }catch(e){
    $('msg').textContent = T.noMic; $('msg').className = 'err'; return;
  }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const url = URL.createObjectURL(new Blob([workletSrc], {type:'application/javascript'}));
  await ctx.audioWorklet.addModule(url);
  const src = ctx.createMediaStreamSource(stream);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; hp.Q.value = 0.7;
  node = new AudioWorkletNode(ctx, 'pop-detector');
  src.connect(hp).connect(node);
  sendSens();
  node.port.onmessage = e => {
    if (e.data.pop !== undefined){ if (ctx.currentTime - t0 > 1.5) pops.push(e.data.pop); }
    if (e.data.lvl !== undefined) $('lvl').style.width = Math.min(100, e.data.lvl * 250) + '%';
  };
  try{ wakeLock = await navigator.wakeLock?.request('screen'); }catch(e){}
  pops = []; t0 = ctx.currentTime; peakRate = 0; tPeak = 0; alarmed = false; running = true;
  $('feedback').style.display = 'none';
  $('go').textContent = T.stopBtn; $('go').classList.add('stop');
  timer = setInterval(tick, 100);
}

function stop(showFb){
  running = false; clearInterval(timer); stopAlarm();
  try{ node?.disconnect(); stream?.getTracks().forEach(t => t.stop()); ctx?.close(); }catch(e){}
  try{ wakeLock?.release(); }catch(e){}
  $('go').textContent = T.start; $('go').classList.remove('stop');
  $('status').textContent = T.ready; $('lvl').style.width = '0';
  if (showFb && pops.length >= 8) $('feedback').style.display = 'block';
}

// --- Risikomodell ---
const clamp = x => Math.max(0, Math.min(1, x));
function tick(){
  const now = ctx.currentTime, el = now - t0;
  const recent = pops.filter(p => now - p < 2).length / 2;          // popp per sekund siste 2 s
  if (recent > peakRate){ peakRate = recent; tPeak = now; }
  const started = pops.length >= 8 && peakRate >= 1.5;
  const lastPop = pops.length ? pops[pops.length - 1] : null;
  const gap = lastPop === null ? 0 : now - lastPop;
  let risk = 0;
  if (started){
    const silence = clamp((gap - 0.5) / 3.0);                       // 0,5 s -> 0, 3,5 s -> 1
    const fade = clamp(1 - recent / peakRate);                        // hvor mye raten har falt
    const after = clamp((now - tPeak) / 40);                          // tid etter toppen
    risk = 100 * (0.6 * silence + 0.3 * fade + 0.1 * after);
  }
  drawRisk(risk);
  $('pops').textContent = pops.length;
  $('rate').textContent = recent.toFixed(1);
  $('gap').textContent = lastPop === null ? '–' : gap.toFixed(1);
  $('status').textContent = el < 1.5 ? T.learning : !started ? (pops.length ? T.starting : T.waiting) : risk < thr.value ? T.popping : T.done;
  if (started && !alarmed && risk >= thr.value) alarm(risk);
  if (el > 600) stop(false); // sikkerhetsstopp etter 10 min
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
function alarm(risk){
  alarmed = true;
  $('alarmtxt').textContent = Math.round(risk) + T.alarmTxt + pops.length + ' ' + T.pops;
  $('alarm').style.display = 'flex';
  beep(); alarmLoop = setInterval(() => { beep(); navigator.vibrate?.(300); }, 600);
  navigator.vibrate?.([400, 150, 400]);
  const url = hook.value.trim();
  if (/^https:\/\//.test(url)) fetch(url, {method:'POST', mode:'no-cors', headers:{'Content-Type':'application/json'}, body: JSON.stringify({risk: Math.round(risk), pops: pops.length})}).catch(()=>{});
}
function stopAlarm(){ clearInterval(alarmLoop); $('alarm').style.display = 'none'; }
$('ack').onclick = () => stop(true);
$('go').onclick = () => running ? stop(true) : start();

// --- Læring: juster terskelen litt ut fra resultatet ---
document.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => {
  const fb = b.dataset.fb, cur = +thr.value;
  const nv = fb === 'burnt' ? Math.max(20, cur - 5) : fb === 'raw' ? Math.min(90, cur + 5) : cur;
  thr.value = nv; store.set('thr', nv); showThr();
  const hist = store.get('hist', []); hist.push({t: Date.now(), fb, thr: cur}); store.set('hist', hist.slice(-50));
  $('fbmsg').textContent = fb === 'ok' ? T.fbKeep : T.fbAdj + nv + ' %.';
});
$('reset').onclick = () => { store.set('hist', []); thr.value = 55; store.set('thr', 55); showThr(); };

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
