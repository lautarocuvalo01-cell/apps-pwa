#!/usr/bin/env python3
"""Envuelve las apps de Casos criminales (ya construidas por casos-criminales-app/armar.py) en el esqueleto PWA.
Uso: python3 ~/apps-pwa/_build/construir_casos.py <tienda>|--todas
Lee: ~/cerebro/_staging/casos-criminales-app/{tiendas.json,tiendas/app-<tienda>.html}. Escribe solo en ~/apps-pwa/<slug>/.
Mail -> sha256(mail+sal) -> compras/<id>.json {hash:[ids]} -> window.desbloquearLista(ids, config.llaves). Sin Kegel (otra familia)."""
import hashlib, json, re, shutil, sys
from pathlib import Path
H = Path.home(); R = H / 'apps-pwa'; M = R / '_build/motor'; CA = H / 'cerebro-staging/casos-criminales-app'  # 21/12: staging fuera de la boveda desde 16/12
T = {k: v for k, v in json.loads((CA / 'tiendas.json').read_text()).items() if not k.startswith('_')}
TX = json.loads((M.parent / 'textos_pwa.json').read_text()); TX.update(json.loads((M.parent / 'textos_casos_extra.json').read_text()))
MAP = {'cs': 'cz', 'pt': 'pt-pt'}
FANS = json.loads((M.parent / 'textos_casos_fans.json').read_text())  # 21/12 avisos push + opinion
CLAVES = ['emailTitle', 'emailSub', 'emailLabel', 'continue', 'privacy', 'refresh', 'change', 'offline', 'error', 'empty', 'install', 'ios', 'installOther', 'close', 'skip']


def dump(p, v):
    p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n')


def armar(key):
    t = T[key]; lang = t['lang']; carpeta = t['slug']
    mismos = [k for k, v in T.items() if v['lang'] == lang]
    aid = f'casos-{lang}' if len(mismos) == 1 else f'casos-{carpeta}'
    tx = dict(TX['en']); tx.update(TX.get(MAP.get(lang, lang), {}))
    falta = [k for k in CLAVES if k not in TX.get(MAP.get(lang, lang), {})]
    d = R / carpeta
    for s in ['config', 'compras', 'ofertas', 'icons']: (d / s).mkdir(parents=True, exist_ok=True)
    html = (CA / 'tiendas' / f'app-{key}.html').read_text()
    html = html.replace('<html ', f'<html data-app="{aid}" ', 1)
    html = re.sub(r'\s*[(（]PDF[)）]', '', html)  # 'Abrir el caso (PDF)' -> 'Abrir el caso'
    for a, b in TX['_sin_pdf'].get(lang, []):  # regla: la palabra PDF no se ve en la app
        if a not in html: print(f'  aviso {key}: no encontre {a!r}')
        html = html.replace(a, b)
    resto = sorted(set(re.findall(r'[^"<>]{0,40}(?<![A-Za-z0-9+/])PDF(?![A-Za-z0-9+/=])[^"<>]{0,20}', html)))
    if resto: print(f'  PDF VISIBLE en {key}: {resto}')
    head = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0e0b08"><meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
            '<link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png"><link rel="stylesheet" href="pwa-casos.css">')
    head += '<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zlidqbfo2t");</script>'
    html = html.replace('</head>', head + '</head>', 1)
    html = html.replace('</body>', '<script src="pwa-casos.js" defer></script><script src="medir.js" defer></script></body>', 1)
    (d / 'index.html').write_text(html)
    for f in ['pwa-casos.js', 'pwa-casos.css', 'medir.js']: shutil.copyfile(M / f, d / f)
    for s in [192, 512]: shutil.copyfile(R / f'geheime-nachten/icons/icon-{s}.png', d / f'icons/icon-{s}.png')
    cfgp = d / f'config/{aid}.json'
    sal = json.loads(cfgp.read_text())['sal'] if cfgp.exists() else f'casos-{lang}-pwa-v1-public-salt'
    dump(cfgp, {'id': aid, 'tienda': key, 'familia': 'casos', 'marca': t['marca'], 'idioma': lang, 'sal': sal, 'llaves': t.get('llaves', {}),
                'extras': [x for x in t.get('orden', list(t['extras']))], 'ui': {**{k: tx[k] for k in CLAVES}, **FANS['en'], **FANS.get(lang, {})}})
    for f, v in [(d / f'compras/{aid}.json', {}), (d / f'ofertas/{aid}.json', [])]:
        if not f.exists(): dump(f, v)
    dump(d / 'manifest.webmanifest', {'id': './', 'name': t['marca'], 'short_name': t['marca'][:24], 'lang': lang, 'start_url': './', 'scope': './', 'display': 'standalone',
                                      'background_color': '#0e0b08', 'theme_color': '#0e0b08',
                                      'icons': [{'src': f'icons/icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': 'any maskable'} for s in [192, 512]]})
    v = hashlib.sha256(html.encode() + (M / 'pwa-casos.js').read_bytes() + cfgp.read_bytes()).hexdigest()[:8]
    shell = ['./', './index.html', './pwa-casos.js', './pwa-casos.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', f'./config/{aid}.json']
    (d / 'sw.js').write_text((M / 'sw.js').read_text().replace('__CACHE__', f'pwa-{aid}-{v}').replace('__PREFIJO__', f'pwa-{aid}-').replace('__SHELL__', json.dumps(shell)))
    print(f'{key} -> {carpeta}/ id={aid} lang={lang} extras={list(t["extras"])} llaves={len(t.get("llaves", {}))} {"TEXTOS EN INGLES: " + str(falta) if falta else ""}')
    return {'tienda': key, 'carpeta': carpeta, 'id': aid, 'sal': sal, 'mazos': list(t['extras']), 'familia': 'casos'}


if __name__ == '__main__':
    a = sys.argv[1:]
    keys = list(T) if a == ['--todas'] else a
    res = [armar(k) for k in keys]
    dump(M.parent / 'ultimo-build-casos.json', res)
