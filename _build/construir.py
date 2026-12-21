#!/usr/bin/env python3
"""Arma las apps PWA de Pecado desde las fuentes (sin red, sin escribir afuera de ~/apps-pwa).

Uso:  python3 ~/apps-pwa/_build/construir.py <tienda>|--todas [--sin-mockups]
  <tienda> = clave de ~/herramientas/portero-app/tiendas.json (ej. tajne-noci) o geheime-nachten.
Fuentes (solo lectura):
  ~/herramientas/portero-app/tiendas.json           mazos, tokens, links, precios
  ~/cerebro/_staging/noches-secretas-app/tiendas/   app construida por tienda (cartas, estructura, portadas)
  ~/herramientas/kegel/links-kegel.json             precio y link de Kegel por tienda
  ~/cerebro/_staging/kegel-upsell/<lang>.json       contenido del programa (si falta: stub)
  ~/cerebro/_staging/kegel-upsell/mockup/<lang>.png mockup de Kegel (si falta: se genera uno)
geheime-nachten (piloto): conserva su content/nl.json, compras, ofertas, sal y Duo; solo suma motor nuevo, mockups y Kegel.
"""
import base64, hashlib, json, re, shutil, subprocess, sys
from pathlib import Path

HOME = Path.home()
RAIZ = HOME / 'apps-pwa'
MOTOR = RAIZ / '_build/motor'
NS = HOME / 'cerebro/_staging/noches-secretas-app'
KEG = HOME / 'cerebro/_staging/kegel-upsell'
PORTERO = json.loads((HOME / 'herramientas/portero-app/tiendas.json').read_text())
NST = json.loads((NS / 'tiendas.json').read_text())
KLINKS = json.loads((HOME / 'herramientas/kegel/links-kegel.json').read_text())
EXT = HOME / 'cerebro/_staging/app-propia/extras-pwa'   # 52 noches / mensajes / cupones (ensamblar.py -> final/, precios.json)
EXT_PRE = json.loads((EXT / 'precios.json').read_text())
MANIF = {x['product_id']: x['archivo_nuevo'] for x in json.loads((HOME / 'cerebro/_staging/mockups-upsells-3011/manifiesto.json').read_text())}
MODULOS = [('noches52', 'calendario', 'n_citas', '52'), ('mensajes', 'mensajes', 'n_mensajes', '✉'), ('cupones', 'cupones', 'n_cupones', '♥')]
TXT = json.loads((MOTOR.parent / 'textos_pwa.json').read_text())
PILOTO = RAIZ / 'geheime-nachten'
MAZOS4 = ['secretos', 'sincensura', 'afterdark', 'sinlimites']
KLANG = {'cz': 'cs', 'pt-pt': 'pt'}
LOCALE = {'pl': 'pl-PL', 'cz': 'cs-CZ', 'it': 'it-IT', 'hu': 'hu-HU', 'tr': 'tr-TR', 'en': 'en', 'pt-pt': 'pt-PT', 'fr': 'fr-FR', 'ro': 'ro-RO',
          'nl': 'nl-NL', 'da': 'da-DK', 'sv': 'sv-SE', 'no': 'nb-NO', 'sk': 'sk-SK', 'fi': 'fi-FI', 'sr': 'sr-Latn-RS', 'el': 'el-GR', 'sl': 'sl-SI', 'bg': 'bg-BG'}
UI_GATE = ['emailTitle', 'emailSub', 'emailLabel', 'continue', 'privacy', 'refresh', 'change', 'offline', 'error', 'empty', 'pending', 'buy', 'open',
           'shelf', 'library', 'install', 'ios', 'installOther', 'close', 'offer', 'programa', 'incluye']
UI_MOTOR = ['imprimir_sub', 'imprimir_btn', 'imprimir_ayuda', 'ya_lo_tengo_txt', 'ya_compraste']


def dump(p, v):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n')


def grab(html, name):
    i = html.index(f'const {name} = ') + len(f'const {name} = ')
    return json.JSONDecoder().raw_decode(html[i:])[0]


def carpeta_de(key):
    if key == 'geheime-nachten':
        return key
    c = KLINKS.get(key, {}).get('carpeta') or PORTERO[key].get('imp') or key
    usados = [k for k, v in KLINKS.items() if v.get('carpeta') == c]
    return key if len(usados) > 1 and usados[0] != key else c


def app_id(key):
    if key == 'geheime-nachten':
        return 'pecado-nl'
    lang = PORTERO[key]['lang']
    mismos = [k for k, v in PORTERO.items() if v['lang'] == lang]
    if len(mismos) == 1:
        return f'pecado-{lang}'
    return 'pecado-en-in' if key == 'secret-nights-in' else f'pecado-{lang}'


def textos(lang):
    t = dict(TXT['en'])
    t.update(TXT.get(lang, {}))
    return t


def fuente_html(key):
    t = PORTERO[key]
    a = t.get('archivo') or NST.get(key, {}).get('archivo') or f'app-{key}.html'
    return (NS / 'tiendas' / a).read_text()


# ---------------- mockups (HTML -> JPEG con Chrome via Playwright) ----------------
CSS_M = """*{margin:0;padding:0;box-sizing:border-box}body{width:600px;height:750px;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#3b2a14 0%,#1a120a 48%,#070504 100%);position:relative;font-family:Georgia,serif}
.brillo{position:absolute;left:50%;top:330px;width:560px;height:300px;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(240,200,120,.30),transparent 65%)}
.piso{position:absolute;left:50%;bottom:92px;width:420px;height:46px;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(0,0,0,.85),transparent 70%)}
.lib{position:absolute;left:50%;top:95px;width:340px;height:510px;transform:translateX(-50%) perspective(1400px) rotateY(-14deg) rotateZ(-2deg);transform-origin:50% 100%}
.lib img,.tapa{width:100%;height:100%;object-fit:cover;border-radius:4px 12px 12px 4px;box-shadow:0 40px 60px rgba(0,0,0,.8),0 0 0 1px rgba(255,220,150,.28);display:block}
.lom{position:absolute;left:0;top:0;bottom:0;width:16px;background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(255,255,255,.14),transparent);border-radius:4px 0 0 4px}
.tapa{background:linear-gradient(150deg,#5a0f22,#240a12 60%,#120608);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:40px 30px;text-align:center;border:2px solid #b8924a}
.tapa .m{width:70px;height:70px;border:2px solid #d8b670;border-radius:50%;display:grid;place-items:center;color:#d8b670;font-size:30px}
.tapa h1{font-size:44px;line-height:1.08;font-weight:600;background:linear-gradient(180deg,#fff1c9,#d6a54c 60%,#9c6f22);-webkit-background-clip:text;color:transparent;overflow-wrap:anywhere}
.tapa p{color:#e8cf9c;font-style:italic;font-size:22px}.tapa .r{width:120px;height:1px;background:#b8924a}
.sello{position:absolute;right:52px;top:70px;width:128px;height:128px;border-radius:50%;background:linear-gradient(135deg,#f4d58a,#b8862e);color:#3a0a14;display:grid;place-content:center;text-align:center;font:800 44px/1 Georgia;box-shadow:0 10px 26px rgba(0,0,0,.6);transform:rotate(10deg)}
.sello small{font-size:15px;letter-spacing:2px}
"""


def tapa_css(titulo, marca, sub=''):
    return f'<div class="tapa"><div class="m">♥</div><h1>{titulo}</h1><div class="r"></div><p>{sub or marca}</p></div>'


def html_mock(cuerpo, extra=''):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS_M}</style></head><body><div class="brillo"></div><div class="piso"></div>{cuerpo}{extra}</body></html>'


def mock_simple(portada, titulo, marca):
    inner = f'<img src="{portada}">' if portada else tapa_css(titulo, marca)
    return html_mock(f'<div class="lib">{inner}<div class="lom"></div></div>')


def mock_pack(portadas, titulos, marca):
    n = len(portadas)
    out = []
    for i, (p, t) in enumerate(zip(portadas, titulos)):
        off = (i - (n - 1) / 2)
        inner = f'<img src="{p}">' if p else tapa_css(t, marca)
        out.append(f'<div class="lib" style="width:250px;height:375px;top:{170 + abs(off) * 14:.0f}px;transform:translateX(calc(-50% + {off * 105:.0f}px)) rotate({off * 8:.0f}deg);z-index:{10 - int(abs(off) * 2)}">{inner}<div class="lom"></div></div>')
    return html_mock(''.join(out))


def mock_modulo(titulo, sub, sello):
    return html_mock(f'<div class="lib">{tapa_css(titulo, "", sub)}<div class="lom"></div></div>',
                     f'<div class="sello">{sello}</div><style>.tapa h1{{font-size:{34 if len(titulo) > 16 else 40}px;overflow-wrap:normal;word-break:normal;hyphens:manual}}.tapa p{{font-size:20px}}</style>')


def modulos(aid, lang):
    """mazos extra de contenido: (entradas de config, {ruta: contenido})"""
    pre = EXT_PRE.get(aid, {})
    ents, cont = [], {}
    for mid, tipo, kn, sello in MODULOS:
        f = EXT / f'final/{lang}-{mid}.json'
        if not f.exists():
            continue
        c = json.loads(f.read_text())
        p = pre.get(mid, {})
        lema = c.get('sub') if mid != 'cupones' else c.get('sub')
        ents.append({'id': mid, 'tipo': tipo, 'nombre': c['titulo'], 'lema': lema, 'n_txt': c['ui'][kn].replace('{n}', str(c['n'])),
                     'precio': p.get('precio', ''), 'tachado': p.get('tachado', ''), 'link_pago': p.get('link_pago', ''), 'contenido': f'content/{mid}.json',
                     'mock': f'assets/mock-{mid}.jpg', '_sello': str(c['n']), '_mock_img': MANIF.get(p.get('product_id', ''), '')})
        cont[f'content/{mid}.json'] = {k: v for k, v in c.items() if not k.startswith('_')}
    return ents, cont


def mock_kegel(titulo, sub):
    return html_mock(f'<div class="lib">{tapa_css(titulo, "", sub)}<div class="lom"></div></div>', '<div class="sello">21<small>· · ·</small></div>')


def renderizar(trabajos):
    if not trabajos:
        return
    f = MOTOR.parent / '_trabajos-mock.json'
    f.write_text(json.dumps(trabajos))
    r = subprocess.run(['node', str(MOTOR.parent / 'mock.cjs'), str(f)], capture_output=True, text=True)
    f.unlink()
    if r.returncode:
        raise SystemExit('mockups: ' + r.stderr[-800:])
    print('  ' + r.stdout.strip().replace('\n', '\n  '))


# ---------------- kegel ----------------
def stub_kegel():
    sp = {}
    exec((KEG / 'series.py').read_text().split('def minutos')[0], sp)
    dias = []
    for i, s in enumerate(sp['SERIES'], 1):
        t = sum((x['apretar_s'] + x['soltar_s']) * x['reps'] * x['rondas'] for x in s) + 15 * sum(x['rondas'] for x in s)
        dias.append({'dia': i, 'fase': sp['FASES'][i - 1], 'titulo': f'Día {i}', 'nota': '', 'series': s, 'min': round(t / 60)})
    return {'id': 'kegel', '_stub': True, 'titulo': 'Control Total', 'subtitulo': 'Kegel para hombres: 21 días para durar más',
            'promesa': '7 minutos al día durante 21 días.', 'bullets': [], 'intro': {'encontrar': ['(contenido pendiente)'], 'errores': [], 'seguridad': ''},
            'dias': dias, 'tecnicas': [],
            'ui': {'empezar': 'Empezar', 'pausa': 'Pausa', 'seguir': 'Seguir', 'apretar': 'Apretar', 'soltar': 'Soltar', 'serie': 'Serie', 'de': 'de', 'dia': 'Día',
                   'completado': 'Completado', 'racha': 'Racha', 'proximo': 'Siguiente', 'hecho_hoy': 'Hecho hoy', 'ver_tecnicas': 'Técnicas', 'como_encontrar': 'Cómo encontrar el músculo'}}


def kegel_contenido(lang):
    f = KEG / f'{KLANG.get(lang, lang)}.json'
    if f.exists():
        return json.loads(f.read_text()), False
    return stub_kegel(), True


# ---------------- armado ----------------
def scrub_pdf(d, t):
    u = d['ui']
    for k in UI_MOTOR:
        if k in u:
            u[k] = t[k]
    u['reglas'] = [[k, s] for k, s in u.get('reglas', []) if 'PDF' not in s and 'pdf' not in s and '@' not in s]
    d.pop('pwa', None)  # la instalacion la maneja la barra de la PWA (manifest estatico)
    malos = []

    def walk(o, p):
        if isinstance(o, dict):
            for k, v in o.items():
                if k != 'cartas':
                    yield from walk(v, p + '.' + k)
        elif isinstance(o, list):
            for i, v in enumerate(o):
                yield from walk(v, f'{p}[{i}]')
        elif isinstance(o, str) and re.search(r'\bPDF\b', o, re.I):
            yield p
    malos = list(walk(d, ''))
    return malos


def limpiar_pdf_en(obj, ruta):
    """Quita frases con 'PDF' de un string anidado (ej. textos de venta HU)."""
    partes = [p for p in re.split(r'(?<=[.!?])\s+', obj) if not re.search(r'\bPDF\b', p, re.I)]
    return ' '.join(partes)


def fix_pdf(d, rutas):
    for r in rutas:
        toks = re.findall(r'\.([^.\[]+)|\[(\d+)\]', r)
        o = d
        for a, b in toks[:-1]:
            o = o[a] if a else o[int(b)]
        a, b = toks[-1]
        k = a if a else int(b)
        o[k] = limpiar_pdf_en(o[k], r)


BFD = HOME / 'cerebro/_staging/app-propia/bf-2026-12'


def bf_dic(carpeta, aid, cfg, dest):
    """Black Friday todo diciembre (dueno 04/12): paquete con todo + bajas de precio. Se apaga solo el 01/01 (hasta)."""
    if not (BFD / 'plan.json').exists():
        return
    plan, links, tx = (json.loads((BFD / f).read_text()) for f in ('plan.json', 'links.json', 'textos.json'))
    app = next((a for a, x in plan.items() if x['carpeta'] == carpeta), None)
    if not app:
        return
    x, t = plan[app], tx[cfg['idioma']]
    for m in cfg['mazos']:
        c = x['cortes'].get(m['id']); l = links.get(f"{app}:{m['id']}")
        if c and l:
            if c.get('sube'):
                m['tachado'], m['off'] = '', 0
            elif not m.get('tachado'):
                m['tachado'] = c['antes']
            m['precio'], m['link_pago'] = c['precio'], l['url']
    l = links.get(f'{app}:bf-dic')
    if not l:
        return
    ids = [m['id'] for m in cfg['mazos'] if m['id'] in x['ids']]
    cfg['mazos'] = [m for m in cfg['mazos'] if m['id'] != 'bf-dic']
    cfg['mazos'].insert(0, {'id': 'bf-dic', 'nombre': t['nombre'], 'precio': x['bf']['precio'], 'tachado': x['bf']['tachado'], 'link_pago': l['url'],
                            'incluye': ids, 'mock': 'assets/mock-todo.jpg' if (dest / 'assets/mock-todo.jpg').exists() else 'assets/mock-kegel.jpg'})
    of = {'titulo': t['titulo'], 'precio': x['bf']['precio'], 'tachado': x['bf']['tachado'], 'desde': '2026-12-04T00:00:00Z', 'hasta': '2027-01-01T03:00:00Z',
          'link': l['url'], 'mazo': 'bf-dic', 'etiqueta': 'Black Friday', 'off': str(round(100 - 100 * l['monto'] / max(1, _m(x['bf']['tachado'])))), 'termina': t['termina'], 'boton': t['boton']}
    dump(dest / f'ofertas/{aid}.json', [of])


def _m(s):
    n = re.sub(r'[^\d,\.]', '', s)
    return int(re.sub(r'\D', '', n[:-3]) + n[-2:]) if re.search(r'[,.]\d{2}$', n) else int(re.sub(r'\D', '', n)) * 100


def armar(key, con_mock=True):
    piloto = key == 'geheime-nachten'
    t = PORTERO[key]
    lang = t['lang']
    tx = textos(lang)
    carpeta = carpeta_de(key)
    aid = app_id(key)
    dest = RAIZ / carpeta
    html = fuente_html(key)
    DATA, EST, EXTRAS = grab(html, 'DATA'), grab(html, 'EST'), grab(html, 'EXTRAS')
    d = list(DATA.values())[0]
    portadas = {k: v.get('portada') or '' for k, v in EXTRAS.items()}
    kc, stub = kegel_contenido(lang)
    kl = KLINKS.get(key, {})
    kegel = {'id': 'kegel', 'tipo': 'programa', 'nombre': (kc['titulo'] if not stub else tx['kegel_tit']), 'lema': '' if stub else kc.get('subtitulo', ''),
             'precio': kl.get('txt', ''), 'tachado': kl.get('tachado', ''), 'link_pago': kl.get('url', ''), 'contenido': 'content/kegel.json',
             'mock': 'assets/mock-kegel.jpg'}
    if stub:
        kegel['contenido_pendiente'] = True
    dest.mkdir(exist_ok=True)
    for sub in ['config', 'content', 'compras', 'ofertas', 'assets', 'icons']:
        (dest / sub).mkdir(exist_ok=True)
    if piloto:
        cfg = json.loads((dest / 'config/pecado-nl.json').read_text())
        cfg['mazos'] = [m for m in cfg['mazos'] if m['id'] not in ('kegel', 'noches52', 'mensajes', 'cupones')]
        for k in UI_GATE:
            cfg['ui'].setdefault(k, tx[k])
    else:
        extras = {k: {kk: vv for kk, vv in EXTRAS[k].items() if kk != 'portada'} for k in MAZOS4 if k in EXTRAS and t['mazos'].get(k, {}).get('pago')}
        malos = scrub_pdf(d, tx)
        if malos:
            fix_pdf(d, malos)
            if isinstance(d.get('venta', {}).get('faq'), list):
                d['venta']['faq'] = [f for f in d['venta']['faq'] if all(f)]
            print(f'  {key}: frases con la palabra prohibida quitadas en {malos}')
        d['lang'] = t.get('html_lang') or LOCALE[lang].split('-')[0]
        dump(dest / f'content/{lang}.json', {'data': d, 'estructura': EST, 'extras': extras, 'ilustraciones': [f'assets/p{n}.png' for n in range(58, 74)]})
        mazos = []
        for k in MAZOS4:
            if k in extras:
                m = t['mazos'][k]
                mazos.append({'id': k, 'nombre': m.get('titulo') or EXTRAS[k]['tit'], 'precio': m['precio'], 'tachado': m.get('tachado', ''), 'off': m.get('off', 0),
                              'link_pago': m['pago'], 'mock': f'assets/mock-{k}.jpg'})
        todo = t['mazos'].get('todo', {})
        if todo.get('pago') and todo.get('precio') and len(mazos) >= 2:
            mazos.append({'id': 'todo', 'nombre': todo['titulo'], 'precio': todo['precio'], 'tachado': todo.get('tachado', ''), 'off': todo.get('off', 0),
                          'link_pago': todo['pago'], 'incluye': [m['id'] for m in mazos], 'mock': 'assets/mock-todo.jpg'})
        viejo = dest / f'config/{aid}.json'
        sal = json.loads(viejo.read_text())['sal'] if viejo.exists() else f'{aid}-pwa-v1-public-salt'
        cfg = {'id': aid, 'tienda': key, 'marca': d['marca'], 'idioma': lang, 'locale': LOCALE[lang], 'sal': sal,
               'colores': {'mesa': '#0f0a0c', 'mesa-2': '#1c1014', 'oro': '#d8b670'}, 'contenido': f'content/{lang}.json', 'mazos': mazos,
               'ui': {k: tx[k] for k in UI_GATE}, 'fans': json.loads((MOTOR.parent / 'textos_pecado_fans.json').read_text()).get({'cz': 'cs', 'pt-pt': 'pt'}.get(lang, lang))}
        for f, v in [(dest / f'compras/{aid}.json', {}), (dest / f'ofertas/{aid}.json', [])]:
            if not f.exists():
                dump(f, v)
    for m in cfg['mazos']:
        m.setdefault('mock', f'assets/mock-{m["id"]}.jpg')
    cfg['mazos'].insert(0, kegel)
    mods, mcont = modulos(aid, lang)
    extra_mock = {m['id']: (m.pop('_sello'), m.pop('_mock_img')) for m in mods}
    cfg['mazos'][1:1] = mods
    bf_dic(carpeta, aid, cfg, dest)
    dump(dest / f'config/{aid}.json', cfg)
    dump(dest / 'content/kegel.json', kc)
    for ruta, v in mcont.items():
        dump(dest / ruta, v)
    # mockups
    trabajos = []
    if con_mock:
        for m in cfg['mazos']:
            out = str(dest / m['mock'])
            if m['id'] in extra_mock:
                sello, im = extra_mock[m['id']]
                trabajos.append({'img': im, 'out': out} if im and Path(im).exists() else {'html': mock_modulo(m['nombre'], m.get('lema', ''), sello), 'out': out})
            elif m['id'] == 'kegel':
                png = KEG / f'mockup/{KLANG.get(lang, lang)}.png'
                if png.exists():
                    trabajos.append({'img': str(png), 'out': out})
                else:
                    trabajos.append({'html': mock_kegel(m['nombre'], d['marca']), 'out': out})
            elif m.get('incluye'):
                trabajos.append({'html': mock_pack([portadas.get(i, '') for i in m['incluye']], [next(x['nombre'] for x in cfg['mazos'] if x['id'] == i) for i in m['incluye']], d['marca']), 'out': out})
            else:
                trabajos.append({'html': mock_simple(portadas.get(m['id'], ''), m['nombre'], d['marca']), 'out': out})
        renderizar(trabajos)
    # motor compartido
    for f in ['legacy.css', 'pwa.css', 'app.js', 'fans.js', 'medir.js']:  # 21/12 fans.js = avisos + opinion
        shutil.copyfile(MOTOR / f, dest / f)
    (dest / 'engine.js').write_text('export function startEngine(CONFIG,CONTENT){\n' + (MOTOR / 'engine-base.js').read_text() + (MOTOR / 'integration.js').read_text() + '\n}\n')
    if not piloto:
        for n in range(58, 74):
            shutil.copyfile(PILOTO / f'assets/p{n}.png', dest / f'assets/p{n}.png')
        for s in [192, 512]:
            shutil.copyfile(PILOTO / f'icons/icon-{s}.png', dest / f'icons/icon-{s}.png')
    hl = ''
    lc = cfg['locale']
    (dest / 'index.html').write_text(
        f'<!doctype html>\n<html lang="{lc}" data-app="{aid}" data-error="{tx["loadError"]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0f0a0c"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="referrer" content="no-referrer"><title>{cfg["marca"]}</title><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png"><link rel="stylesheet" href="legacy.css"><link rel="stylesheet" href="pwa.css"><script type="module" src="app.js"></script><script>(function(c,l,a,r,i,t,y){{c[a]=c[a]||function(){{(c[a].q=c[a].q||[]).push(arguments)}};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);}})(window,document,"clarity","script","zlidm8qh65");</script></head><body><aside id="offer" class="pwa-offer" hidden></aside><p id="access-status" role="status" aria-live="polite"></p><main id="app" class="app"></main><nav id="toolbar" aria-label="App"></nav><noscript>{tx["nojs"]}</noscript><script src="fans.js" defer></script><script src="medir.js" defer></script></body></html>\n')
    dump(dest / 'manifest.webmanifest', {'id': './', 'name': cfg['marca'], 'short_name': cfg['marca'], 'lang': lc, 'start_url': './', 'scope': './', 'display': 'standalone',
                                          'background_color': '#0f0a0c', 'theme_color': '#0f0a0c',
                                          'icons': [{'src': f'icons/icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': 'any maskable'} for s in [192, 512]]})
    version = hashlib.sha256(b''.join((dest / p).read_bytes() for p in ['engine.js', 'pwa.css', f'config/{aid}.json', cfg['contenido'], 'content/kegel.json'] + list(mcont))).hexdigest()[:8]
    shell = ['./', './index.html', './app.js', './engine.js', './legacy.css', './pwa.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
             f'./config/{aid}.json', './' + cfg['contenido'], './content/kegel.json'] + ['./' + r for r in mcont] + [f'./assets/p{n}.png' for n in range(58, 74)] + ['./' + m['mock'] for m in cfg['mazos']]
    sw = (MOTOR / 'sw.js').read_text().replace('__CACHE__', f'pwa-{aid}-{version}').replace('__PREFIJO__', f'pwa-{aid}-').replace('__SHELL__', json.dumps(shell))
    (dest / 'sw.js').write_text(sw)
    print(f'{key} -> {carpeta}/ id={aid} lang={lang} mazos={[m["id"] for m in cfg["mazos"]]} kegel={"STUB" if stub else "ok"} modulos={[(m["id"], m["precio"]) for m in mods]} precio_kegel={kegel["precio"] or "-"}')
    return {'tienda': key, 'carpeta': carpeta, 'id': aid, 'sal': cfg['sal'], 'mazos': [m['id'] for m in cfg['mazos']], 'kegel_stub': stub}


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--sin')]
    con_mock = '--sin-mockups' not in sys.argv
    keys = list(PORTERO) if a == ['--todas'] else a
    if not keys:
        raise SystemExit(__doc__)
    res = [armar(k, con_mock) for k in keys]
    dump(MOTOR.parent / 'ultimo-build.json', res)


if __name__ == '__main__':
    main()
