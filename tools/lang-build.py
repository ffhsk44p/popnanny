#!/usr/bin/env python3
"""Lager språksidene (/no/, /sv/ …), hreflang i alle sider og sitemap.xml.
Kjør fra rotmappen: python3 tools/i18n-build.py && python3 tools/lang-build.py
index.html og about.html er kilden (engelsk). Sidene i språkmappene skal ikke endres for hånd.
--sjekk: skriver ingenting, men feiler hvis noe ikke er bygget på nytt."""
import html, json, os, re, sys
SITE, DATE = 'https://popnanny.com', '2026-12-16'
CHECK = '--sjekk' in sys.argv
src = open('i18n.js', encoding='utf-8').read()
def const(name): return json.JSONDecoder().raw_decode(src[src.index('const %s = ' % name) + len('const %s = ' % name):])[0]
L, NAMES, PATHS = const('L'), const('LANG_NAMES'), const('LANG_PATHS')
OG = {'en':'en_US','nb':'nb_NO','sv':'sv_SE','da':'da_DK','de':'de_DE','fr':'fr_FR','es':'es_ES','pt':'pt_BR'}
esc = lambda s: html.escape(s, quote=True)
bad = []
def write(path, text):
    old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
    if old == text: return
    if CHECK: bad.append(path); return
    if os.path.dirname(path): os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(text)
def one(pat, rep, s, flags=0):
    s, n = re.subn(pat, lambda m: rep, s, flags=flags); assert n == 1, (pat, n); return s
def alternates(page):
    return [(l, SITE + PATHS[l] + page) for l in L] + [('x-default', SITE + '/' + page)]
def fill(s, T, text_only):
    """Bytter innholdet i hvert element med data-i, slik app.js/about.js gjør i nettleseren."""
    out, pos, n = [], 0, 0
    for m in re.finditer(r'<(\w+)\b[^>]*\bdata-i="(\w+)"[^>]*>', s):
        if m.start() < pos: raise SystemExit('nøstet data-i: ' + m[2])
        depth, i = 1, m.end()
        for t in re.compile(r'<(/?)%s\b[^>]*>' % m[1]).finditer(s, m.end()):
            depth += -1 if t[1] else 1
            if not depth: i = t.start(); break
        else: raise SystemExit('mangler slutt: ' + m[2])
        v = T[m[2]]
        out += [s[pos:m.end()], html.escape(v, quote=False) if text_only else v]; pos = i; n += 1
    assert n > 5
    return ''.join(out) + s[pos:]
def page(s, l, name):
    T, about = L[l], name == 'about.html'
    sub = name if about else ''
    url, title, desc = SITE + PATHS[l] + sub, T['abDocTitle' if about else 'docTitle'], T['abDesc' if about else 'docDesc']
    s = one(r'<html lang="en">', '<html lang="en">' if l == 'en' else '<html lang="%s" data-lang="%s">' % (l, l), s)
    s = one(r'<title>.*?</title>', '<title>%s</title>' % esc(title), s)
    s = one(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % esc(desc), s)
    seo = ['<link rel="canonical" href="%s">' % url] + ['<link rel="alternate" hreflang="%s" href="%s">' % a for a in alternates(sub)]
    s = one(r'<!--seo-->.*?<!--/seo-->', '<!--seo-->\n' + '\n'.join(seo) + '\n<!--/seo-->', s, re.S)
    links = ' '.join('<a href="%s" hreflang="%s" lang="%s" data-l="%s">%s</a>' % (PATHS[k] + sub, k, k, k, NAMES[k]) for k in L if k != l)
    s = one(r'<!--langs-->.*?<!--/langs-->', '<!--langs--><nav class="langs" aria-label="%s">%s</nav><!--/langs-->' % (esc(T['langLbl']), links), s, re.S)
    if not about:
        s = one(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % esc(title), s)
        s = one(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % esc(desc), s)
        s = one(r'<meta property="og:url" content="[^"]*">(\n<meta property="og:locale" content="\w+">)?', '<meta property="og:url" content="%s">\n<meta property="og:locale" content="%s">' % (url, OG[l]), s)
        ld = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', s)[1])
        ld.update(url=url, description=desc, inLanguage=list(L) if l == 'en' else l)
        s = one(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'), s)
    s = fill(s, T, about)
    if not about:
        s = one(r'(?<=id="go">)[^<]*', T['start'], s); s = one(r'(?<=id="status" aria-live="polite">)[^<]*', T['ready'], s)
    return s
for name in ('index.html', 'about.html'):
    s = open(name, encoding='utf-8').read()
    write(name, page(s, 'en', name))
    for l in L:
        if l != 'en': write(PATHS[l].strip('/') + '/' + name, page(s, l, name))
m = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for sub in ('', 'about.html'):
    for l in L:
        m += ['  <url><loc>%s</loc><lastmod>%s</lastmod>' % (SITE + PATHS[l] + sub, DATE)] + ['    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % a for a in alternates(sub)] + ['  </url>']
write('sitemap.xml', '\n'.join(m + ['</urlset>', '']))
if bad: sys.exit('Må bygges på nytt: ' + ', '.join(bad))
print('ok', len(L), 'språk')
