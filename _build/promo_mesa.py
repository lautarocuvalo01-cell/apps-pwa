"""Mesa: app completa (motor + 6 mazos extra + libro con candado, precio y pago) + banner. Uso: promo_construir.py mesa <idioma> [--links]
Sale en ~/cerebro-staging/mesa-app-2812/<idioma>.html para pegar en la Pagina de la tienda (imp-pagina-pegar.mjs)."""
import base64, json, re, subprocess, sys
from pathlib import Path
H = Path.home(); A = H / 'cerebro-staging/cartas-familia-lanzamiento'; O = H / 'cerebro-staging/mesa-app-2812'
# por moneda: factor desde el numero de la tienda (USD/EUR) y como se redondea y se escribe
M = {'eur': (1, lambda v: v, '{n} €', True, ',', ' '), 'usd': (1, lambda v: v, 'US$ {n}', True, '.', ','), 'pln': (3.6, lambda v: int(v) + .9, '{n} zł', True, ',', ' '), 'ron': (4.35, lambda v: int(v) + .9, '{n} lei', True, ',', '.'),
     'huf': (325, lambda v: round((v + 10) / 100) * 100 - 10, '{n} Ft', False, ',', ' '), 'czk': (21, lambda v: round((v + 1) / 10) * 10 - 1, '{n} Kč', False, ',', ' '), 'dkk': (6.4, lambda v: round((v + 1) / 10) * 10 - 1, '{n} kr.', False, ',', '.'), 'sek': (9.4, lambda v: round((v + 1) / 10) * 10 - 1, '{n} kr', False, ',', ' ')}
MON = {'pl': 'pln', 'ro': 'ron', 'hu': 'huf', 'cs': 'czk', 'da': 'dkk', 'sv': 'sek', 'es': 'usd', 'mk': 'eur', 'sq': 'eur'}
LOC = {'pt': 'pt-PT', 'es': 'es-419', 'el': 'el-GR', 'cs': 'cs-CZ', 'da': 'da-DK', 'sv': 'sv-SE', 'sl': 'sl-SI', 'et': 'et-EE'}
SIN_FOTO = set('bg cs el et fi hr hu lt lv mk sk sl sq sv'.split())   # la tienda solo tiene la caja roja repetida: van las fotos sin texto de PT (dueno 28/12)
PACK = {'ninos': 'ninos', 'adolescentes': 'adolescentes', 'abuelos': 'abuelos', 'pareja': 'pareja', 'cowolisz': 'cowolisz', 'libro': 'libro'}


def mini(u):
    import hashlib, io, urllib.request
    from PIL import Image
    d = O / 'mini'; d.mkdir(exist_ok=True); f = d / (hashlib.md5(u.encode()).hexdigest() + '.jpg')
    if not f.exists():
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read(); im = Image.open(io.BytesIO(r)).convert('RGBA'); b = Image.new('RGBA', im.size, '#FBF6EC'); b.alpha_composite(im); b = b.convert('RGB'); b.thumbnail((300, 300)); b.save(f, quality=72, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(f.read_bytes()).decode()


def armar(l, B):
    TI = json.loads((O / 'tiendas.json').read_text()); t = TI[l]; est = json.loads((A / 'app/estructura.json').read_text())
    cod = {m['id']: m.get('codigo') for m in est['mazos']}; pk = {k: v for k, v in est['packs'].items() if isinstance(v, dict)}
    cod.update({k: v.get('codigo') for k, v in pk.items()}); cod = {k: (v[0] if isinstance(v, list) else v) for k, v in cod.items()}
    subprocess.run([sys.executable, '-I', str(A / 'app/armar_app.py'), l, '--salida', str(O / 'base')], check=True, stdout=subprocess.DEVNULL)
    h = (O / f'base/index-{l}.html').read_text()
    def lee(n):
        i = re.search(r'const ' + n + r'\s*=\s*', h).end(); return json.JSONDecoder().raw_decode(h[i:])
    T, MZ, EST = lee('T')[0], lee('MZ')[0], lee('EST')[0]
    cur = MON.get(l, 'eur'); k, red, fm, dec, coma, miles = M[cur]; st = 'mesa-' + l; aid = 'mesa-' + l
    val = lambda v: max(red(v * k), red(7.9 * k)); txt = lambda v: B.plata(v, fm, dec, coma, miles)
    def lk(mz, nom, v, clave=None): return B.link(f'{aid}:{clave or mz}', nom, v, cur, st, mz, f"{t['url']}?abrir={mz}&k={cod[mz]}")
    ya = [m['id'] for m in EST['mazos']]; items = []
    for mz in ('abuelos', 'ninos', 'adolescentes', 'pareja', 'cowolisz', 'libro'):
        p = t['prod'].get(mz)
        if not p or (mz != 'libro' and mz not in ya): continue
        v = val(p['precio']); u = lk(mz, p['nombre'], v)
        items.append({'id': mz, 'nombre': p['nombre'], 'desc': T['libro_casa_sub'] if mz == 'libro' else MZ[mz]['subtitulo'], 'img': mini((TI['pt'] if l in SIN_FOTO or (l, mz) == ('it', 'cowolisz') else t)['prod'][mz]['img']), 'precio': txt(v), 'valor': v, 'link': u + '?utm_source=app' if u else ''})
    I = {i['id']: i for i in items}
    for m in EST['mazos']:
        if m['id'] in I: m['compra'], m['precio'] = I[m['id']]['link'].split('?')[0], I[m['id']]['precio']
        elif m['id'] == 'abuelos2' and t['prod'].get('premium'):
            v = val(t['prod']['premium']['precio']); m['compra'], m['precio'] = lk('premium', t['prod']['premium']['nombre'], v), txt(v)
    v = val(t['prod']['kolekcja']['precio']); EST['todo']['compra'], EST['todo']['precio'] = lk('kolekcja', t['prod']['kolekcja']['nombre'], v), txt(v)
    if 'libro' in I: EST['libro'] = {'compra': I['libro']['link'].split('?')[0], 'precio': I['libro']['precio']}
    i = re.search(r'const EST\s*=\s*', h).end(); fin = json.JSONDecoder().raw_decode(h[i:])[1]
    h = h[:i] + json.dumps(EST, ensure_ascii=False, separators=(',', ':')) + h[i + fin:]
    v = B.DIA['mesa'].get(cur) or red(17.9 * k); tx = dict(B.TX[l]); tx['seguro'] = re.split(r'(?<=[.])\s', tx['seguro'])[0]
    foto = 'data:image/jpeg;base64,' + base64.b64encode((O / 'regalo.jpg').read_bytes()).decode()
    P = {'id': aid, 'familia': 'mesa', 'locale': LOC.get(l, l), 'formato': fm, 'dec': dec, 'coma': coma, 'miles': miles, 'foto': foto, 'fotoPos': '50% 70%', 'estrella': 'abuelos', 'txt': tx, 'items': items,
         'pack': {'precio': txt(v), 'valor': v, 'link': lk('kolekcja', t['prod']['kolekcja']['nombre'], v, 'dia')}}
    js = (B.B / 'motor/promo.js').read_text().replace("if(!/^https?:$/.test(x.protocol))return '';", "if(!/^(https?|data):$/.test(x.protocol))return '';")
    add = '<style>' + (B.B / 'motor/promo.css').read_text() + '</style>\n<script>window.__promoDatos=' + json.dumps(P, ensure_ascii=False).replace('</', '<\\/') + ';\n' + js + '</script>\n'
    j = h.rindex('</body>'); h = h[:j] + add + h[j:]
    assert len(h) < 880000, len(h)
    (O / f'{l}.html').write_text(h); print(l, len(h), 'pack', txt(v), bool(P['pack']['link']), 'todo', EST['todo']['precio'], [(i['id'], i['precio'], bool(i['link'])) for i in items])
