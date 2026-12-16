'use strict';
// «Om»-siden: samme språkvalg og tekster som appen (i18n.js)
(() => {
  const get = k => { try { return JSON.parse(localStorage.getItem('popnanny.' + k)); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem('popnanny.' + k, JSON.stringify(v)); } catch (e) {} };
  const pick = () => { for (const l of (navigator.languages || [navigator.language || 'en'])){ const c = l.toLowerCase().slice(0, 2); const m = {no:'nb', nn:'nb'}[c] || c; if (L[m]) return m; } return 'en'; };
  const fixed = document.documentElement.dataset.lang;
  const lang = (L[fixed] && fixed) || (L[get('lang')] && get('lang')) || pick(), T = L[lang];
  document.documentElement.lang = lang;
  document.title = T.abDocTitle;
  document.querySelectorAll('[data-i]').forEach(e => { if (T[e.dataset.i]) e.textContent = T[e.dataset.i]; });
  const sel = document.getElementById('langsel');
  for (const [k, n] of Object.entries(LANG_NAMES)){ const o = document.createElement('option'); o.value = k; o.textContent = n; sel.appendChild(o); }
  sel.value = lang; sel.onchange = () => { set('lang', sel.value); const p = LANG_PATHS[sel.value] + 'about.html'; if (location.pathname === p) location.reload(); else location.href = p; };
  document.querySelectorAll('.langs a').forEach(a => a.addEventListener('click', () => set('lang', a.dataset.l)));
})();
