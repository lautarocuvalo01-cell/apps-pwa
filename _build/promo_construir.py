#!/usr/bin/env python3
"""Banner de inicio + pagina de extras (dueno 28/12). Escribe promo/<id>.json, promo/img/* y engancha promo.js/css en la app.
Uso: python3 promo_construir.py pecado <carpeta> | casos <slug> | mesa <clave>   [--links]  (--links crea en Stripe lo que falte)
Precio de un dia y links en promo-links.json (metadata tienda/mazo iguales a los del pack: el desbloqueo ya los conoce)."""
import base64, glob, hashlib, io, json, re, sys, os, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image
H = Path.home(); R = H / 'apps-pwa'; B = R / '_build'; CA = H / 'cerebro-staging/casos-criminales-app'
TX = json.loads((B / 'textos_promo.json').read_text()); LF = B / 'promo-links.json'
LINKS = json.loads(LF.read_text()) if LF.exists() else {}
CREAR = '--links' in sys.argv
DIA = {  # precio de un dia del pack completo, por familia y moneda (nunca bajo 7 USD)
 'pecado': {'eur': 14.9, 'usd': 14.9, 'huf': 5990, 'pln': 62.9, 'ron': 74.9, 'czk': 369, 'dkk': 109, 'sek': 165, 'nok': 169, 'rsd': 1790, 'inr': 749, 'try': 649},
 'casos': {'eur': 14.9, 'usd': 14.9, 'huf': 6990, 'pln': 59.9, 'ron': 79, 'czk': 399, 'nok': 179, 'rsd': 1790, 'inr': 899, 'try': 699, 'sar': 56.9, 'ils': 49.9, 'jpy': 2280},
 'mesa': {'eur': 17.9, 'usd': 17.9, 'pln': 64.9, 'ron': 77.9}}
CEROS = {'jpy'}


def stripe(p, d):
    sys.path.insert(0, str(H / 'herramientas')); sys.dont_write_bytecode = True
    import reporte_profit as rp
    q = urllib.request.Request('https://api.stripe.com/v1/' + p, data=urllib.parse.urlencode(d).encode(), headers={'Authorization': 'Bearer ' + rp._secreto('stripe-links')})
    return json.load(urllib.request.urlopen(q, timeout=40))


def link(clave, nombre, valor, cur, tienda, mazo, vuelta):
    x = LINKS.get(clave)
    if x and x['valor'] == valor and x['moneda'] == cur: return x['url']
    if not CREAR: return ''
    pd = stripe('products', {'name': nombre, 'metadata[tienda]': tienda, 'metadata[mazo]': mazo})
    pr = stripe('prices', {'product': pd['id'], 'currency': cur, 'unit_amount': round(valor * (1 if cur in CEROS else 100))})
    nl = stripe('payment_links', {'line_items[0][price]': pr['id'], 'line_items[0][quantity]': 1, 'after_completion[type]': 'redirect',
        'after_completion[redirect][url]': vuelta, 'metadata[tienda]': tienda, 'metadata[mazo]': mazo, 'metadata[origen]': 'banner-dia'})
    import fcntl
    with open(str(LF) + '.lock', 'w') as c:   # varios idiomas a la vez: se relee antes de escribir
        fcntl.flock(c, fcntl.LOCK_EX); LINKS.update(json.loads(LF.read_text())); LINKS[clave] = {'url': nl['url'], 'link': nl['id'], 'valor': valor, 'moneda': cur}; LF.write_text(json.dumps(LINKS, indent=1))
    return nl['url']


def num(s):
    t = re.sub(r'[^\d.,]', '', str(s)).strip('.,'); k = max(t.rfind(','), t.rfind('.'))
    if k >= 0 and len(t) - k - 1 == 2: return float(re.sub(r'[.,]', '', t[:k]) + '.' + t[k + 1:])
    return float(re.sub(r'[.,]', '', t) or 0)


def formato(m):
    """del precio que ya muestra la app saca formato, miles, coma y decimales"""
    c = re.search(r'\d[\d.,\s  ]*\d|\d', m).group(0).strip(); k = max(c.rfind(','), c.rfind('.')); dec = k >= 0 and len(c) - k - 1 == 2
    return m.replace(c, '{n}'), dec, (c[k] if dec else ',')


def plata(n, fm, dec, coma, miles):
    e, d = (f'{n:.2f}'.split('.') if dec else (str(round(n)), '')); e = re.sub(r'\B(?=(\d{3})+(?!\d))', miles, e)
    return fm.replace('{n}', e + (coma + d if dec else ''))


def foto(src, dest, w, q=78):
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert('RGB'); im.thumbnail((w, w * 2)); im.save(dest, 'JPEG', quality=q, optimize=True, progressive=True)


def portada(d, fam):
    foto(B / f'fotos/regalo-{fam}.jpg', d / 'promo/img/regalo.jpg', 860, 80)


def tapa(d, i, si_no):   # foto sin texto por producto: sirve en todos los idiomas
    o = B / f'fotos/pecado/{i}.jpg'
    if not o.exists(): print('SIN FOTO', d.name, i); return si_no
    foto(o, d / f'promo/img/{i}.jpg', 440, 80); return f'promo/img/{i}.jpg'


def guardar(d, aid, datos):
    p = d / f'promo/{aid}.json'; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + '\n')
    for f in ('promo.js', 'promo.css'): (d / f).write_text((B / 'motor' / f).read_text())
    print(aid, 'items', [(i['id'], i['precio'], bool(i['link'])) for i in datos['items']], 'pack', datos['pack']['precio'], bool(datos['pack']['link']))


def enganchar(d, tag):
    h = (d / 'index.html').read_text(); h = re.sub(r'<link rel="stylesheet" href="promo\.css[^>]*>|<script[^>]*src="promo\.js[^>]*></script>', '', h)
    v = hashlib.sha256((B / 'motor/promo.js').read_bytes() + (B / 'motor/promo.css').read_bytes()).hexdigest()[:8]
    h = h.replace('</head>', f'<link rel="stylesheet" href="promo.css?v={v}"></head>', 1); i = h.rindex('</body>')
    (d / 'index.html').write_text(h[:i] + f'<script src="promo.js?v={v}" defer></script>' + h[i:])
    s = (d / 'sw.js').read_text(); n = hashlib.sha256((h + v).encode()).hexdigest()[:8]
    s = re.sub(r"(const CACHE=')([^']+?)(?:-p[0-9a-f]{8})?'", lambda m: m.group(1) + m.group(2) + '-p' + n + "'", s, count=1); (d / 'sw.js').write_text(s)


def pecado(c):
    d = R / c; f = glob.glob(str(d / 'config/pecado-*.json'))[0]; C = json.loads(Path(f).read_text()); aid = C['id']; apps = json.loads((H / 'herramientas/portero-pwa/apps.json').read_text()); st = apps[aid]['stripe_tienda']
    ref = next(m for m in C['mazos'] if m['id'] == 'mensajes')['precio']; fm, dec, coma = formato(ref); cur = MON[c] if c in MON else moneda(ref)
    miles = '.' if coma == ',' and cur in ('eur', 'dkk', 'rsd', 'try') else ',' if cur in ('usd', 'inr') else ' '
    base = json.loads((d / C['contenido']).read_text()) if isinstance(C['contenido'], str) else {}
    ref = next((m['precio'] for m in C['mazos'] if m['id'] == 'noches52'), ref) if 'US$' in ref and cur != 'usd' else ref
    if cur == 'eur':  # IT (28/12): cinco extras cobraban en USD en una app en euros
        for m in C['mazos']:
            if m.get('link_pago') and 'US$' in m['precio']:
                v0 = max(7.9, round(num(m['precio']) + .001, 2)); u = link(f"{aid}:{m['id']}", m['nombre'], v0, cur, st, m['id'], f"https://app.datenightdeck.shop/{c}/?gekocht={m['id']}")
                if u: m['link_pago'] = u; m['precio'] = plata(v0, fm, dec, coma, miles); Path(f).write_text(json.dumps(C, ensure_ascii=False, indent=2) + '\n')
    if cur == 'eur':   # tachado en la misma moneda que el precio
        for m in C['mazos']:
            if 'US$' in str(m.get('tachado') or '') and 'US$' not in m['precio']: m['tachado'] = plata(num(m['tachado']), fm, dec, coma, miles)
    items = []
    for m in C['mazos']:
        if m.get('incluye') or not m.get('link_pago') or not num(m['precio']): continue
        items.append({'id': m['id'], 'nombre': m['nombre'], 'desc': m.get('lema') or lema(base, m['id']), 'img': tapa(d, m['id'], m['mock']), 'precio': m['precio'], 'valor': num(m['precio']), 'link': m['link_pago'] + '?utm_source=app'})
    v = DIA['pecado'][cur]; pre = plata(v, fm, dec, coma, miles)
    portada(d, 'pecado')
    for m in C['mazos']:   # las mismas fotos en el estante de la app (dueno 28/12: tapas oscuras y titulos cortados)
        k = 'regalo' if m.get('incluye') or m['id'] == 'bf-dic' else m['id']; o = B / (f'fotos/pecado/{k}.jpg' if k != 'regalo' else 'fotos/regalo-pecado.jpg')
        if o.exists() and k == 'regalo' and 'todo' not in m['mock']: m['mock'] = 'assets/mock-todo.jpg'
        if o.exists(): foto(o, d / m['mock'], 600, 80)
    Path(f).write_text(json.dumps(C, ensure_ascii=False, indent=2) + '\n')
    guardar(d, aid, {'familia': 'pecado', 'locale': C['locale'], 'formato': fm, 'dec': dec, 'coma': coma, 'miles': miles, 'foto': 'promo/img/regalo.jpg', 'fotoPos': '50% 70%', 'estrella': 'noches52', 'txt': TX[C['idioma']], 'items': items,
        'pack': {'precio': pre, 'valor': v, 'link': link(f'{aid}:dia', next((m['nombre'] for m in C['mazos'] if m['id'] == 'bf-dic'), C['marca']), v, cur, st, 'bf-dic', f'https://app.datenightdeck.shop/{c}/?gekocht=bf-dic')}})
    e = d / 'engine.js'; s = e.read_text(); g = 'window.__app={tengo:()=>desbloqueados()};'
    if g not in s: i = s.rindex('init().catch('); e.write_text(s[:i] + g + '\n' + s[i:])
    enganchar(d, aid)


MON = {'hemliga-natter': 'sek', 'hemmelige-netter-no': 'nok'}
def moneda(p): return next(c for k, c in (('€', 'eur'), ('Ft', 'huf'), ('zł', 'pln'), ('lei', 'ron'), ('Kč', 'czk'), ('kr.', 'dkk'), ('RSD', 'rsd'), ('₹', 'inr'), ('TL', 'try'), ('$', 'usd')) if k in p)
def lema(base, i):
    def busca(o):
        if isinstance(o, dict):
            if i in o and isinstance(o[i], dict) and o[i].get('lema'): return o[i]['lema']
            for x in o.values():
                r = busca(x)
                if r: return r
        return ''
    return busca(base)


def casos(slug):
    T = json.loads((CA / 'tiendas.json').read_text()); k, t = next((k, v) for k, v in T.items() if isinstance(v, dict) and v.get('slug') == slug); d = R / slug
    f = glob.glob(str(d / 'config/casos-*.json'))[0]; C = json.loads(Path(f).read_text()); aid = C['id']; h = (d / 'index.html').read_text()
    D = json.JSONDecoder().raw_decode(h[re.search(r'const D\s*=\s*', h).end():])[0]
    items = []
    for i in D['orden']:
        x = D['extras'].get(i)
        if i in ('combo', 't2') or not x or not x.get('pago') or not x.get('precio'): continue
        im = x['img']; dest = d / f'promo/img/{i}.jpg'; foto(io.BytesIO(base64.b64decode(im.split(',', 1)[1])) if im.startswith('data:') else d / im, dest, 360)
        items.append({'id': i, 'nombre': x['tit'], 'desc': x['tipo'], 'img': f'promo/img/{i}.jpg', 'precio': x['precio'], 'valor': num(x['precio']), 'link': x['pago'] + '?utm_source=app'})
    q = 'combo' if 'combo' in t['llaves'] and (D['extras'].get('combo') or {}).get('enc') else 'pistas'
    fm, dec, coma = formato(items[0]['precio']); cur = t['moneda']; v = DIA['casos'][cur]; miles = t.get('miles', ' ')
    portada(d, 'casos')
    guardar(d, aid, {'familia': 'casos', 'slug': D['slug'], 'locale': LOC.get(t['lang'], t['lang']), 'formato': fm, 'dec': dec, 'coma': coma, 'miles': miles, 'foto': 'promo/img/regalo.jpg', 'fotoPos': '50% 70%', 'estrella': 'vip', 'txt': TX[t['lang']], 'items': items,
        'pack': {'precio': plata(v, fm, dec, coma, miles), 'valor': v, 'link': link(f'{aid}:dia', (D['extras'].get('combo') or {}).get('tit') or t.get('titulo') or 'Extras', v, cur, apps_st(aid), 'combo', f"https://casefilesapp.shop/{slug}/?abrir={q}&k={t['llaves'][q]}")}})
    enganchar(d, aid)


def pecado_viejo(c):   # RU y UA: app anterior, un solo index.html con TIENDA y EXTRAS adentro
    d = R / c; f = d / 'index.html'; h = f.read_text(); l, loc, tx = {'tainye-nochi-ru': ('ru', 'ru-RU', 'ru'), 'taiemni-nochi-ua': ('uk', 'uk-UA', 'uk')}[c]; aid = 'pecado-' + ('ru' if l == 'ru' else 'ua')
    def lee(n): i = re.search(r'const ' + n + r'\s*=\s*', h).end(); return json.JSONDecoder().raw_decode(h[i:])[0]
    T, X = lee('TIENDA'), lee('EXTRAS'); cur = 'usd' if '$' in T['combo']['precio'] else 'eur'; fm = '{n} $' if cur == 'usd' else '{n} €'; items = []
    for m in ('sincensura', 'sinlimites'):
        t = T['mazos'][m]; tapa(d, m, '')
        items.append({'id': m, 'nombre': X[m]['tit'], 'desc': X[m]['lema'], 'img': f'promo/img/{m}.jpg', 'precio': t['precio'], 'valor': num(t['precio']), 'link': t['pago'] + '?utm_source=app'})
    v = DIA['pecado'][cur]; portada(d, 'pecado')
    i = json.loads(LF.read_text()).get('_vuelta', {}).get(c) or ''
    if not i:
        import subprocess; u = 'payment_links?limit=100&active=true'
        sys.path.insert(0, str(H / 'herramientas')); import reporte_profit as rp; a = ''
        while not i:
            z = json.load(urllib.request.urlopen(urllib.request.Request('https://api.stripe.com/v1/' + u + a, headers={'Authorization': 'Bearer ' + rp._secreto('stripe-links')}), timeout=40))
            i = next((y['after_completion']['redirect']['url'] for y in z['data'] if y['url'] == T['combo']['pago']), ''); a = '&starting_after=' + z['data'][-1]['id']
            if not z['has_more']: break
    assert i and 'abrir=' in i, 'sin vuelta del combo'
    guardar(d, aid, {'familia': 'pecado', 'locale': loc, 'formato': fm, 'dec': True, 'coma': ',', 'miles': ' ', 'foto': 'promo/img/regalo.jpg', 'fotoPos': '50% 70%', 'estrella': 'sinlimites', 'txt': TX[tx], 'items': items,
        'pack': {'precio': plata(v, fm, True, ',', ' '), 'valor': v, 'link': link(f'{aid}:dia', X['sincensura']['tit'] + ' + ' + X['sinlimites']['tit'], v, cur, c, 'combo', i)}})
    g = 'window.__app={tengo:()=>desbloqueados()};'; k = 'window.desbloquearLista = desbloquearLista;'; assert k in h
    if g not in h: h = h.replace(k, k + g, 1)
    h = re.sub(r'<link rel="stylesheet" href="promo\.css[^>]*>|<script[^>]*src="promo\.js[^>]*></script>', '', h); v = hashlib.sha256((B / 'motor/promo.js').read_bytes() + (B / 'motor/promo.css').read_bytes()).hexdigest()[:8]
    j = h.index('</head>'); h = h[:j] + f'<link rel="stylesheet" href="promo.css?v={v}">' + h[j:]; j = h.rindex('</body>'); f.write_text(h[:j] + f'<script src="promo.js?v={v}" data-app="{aid}" defer></script>' + h[j:])


LOC = {'pt': 'pt-PT', 'no': 'nb-NO', 'sr': 'sr-Latn-RS', 'en': 'en-IN', 'fr': 'fr-FR', 'pl': 'pl-PL', 'ar': 'ar-SA-u-nu-latn-ca-gregory', 'hu': 'hu-HU', 'nl': 'nl-NL', 'cs': 'cs-CZ', 'ro': 'ro-RO', 'el': 'el-GR'}
def apps_st(aid): return json.loads((H / 'herramientas/portero-pwa/apps.json').read_text())[aid]['stripe_tienda']


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if a[0] == 'mesa':
        import promo_mesa; promo_mesa.armar(a[1], sys.modules[__name__])
    else: {'pecado': pecado_viejo if a[1] in ('tainye-nochi-ru', 'taiemni-nochi-ua') else pecado, 'casos': casos}[a[0]](a[1])
