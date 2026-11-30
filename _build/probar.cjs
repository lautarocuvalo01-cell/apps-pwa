// node probar.cjs [carpetas...]  -> prueba cada app servida en 127.0.0.1:8790 a 390x844
const pw=require('/Users/lautarocuvalo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const R='/Users/lautarocuvalo/apps-pwa',CAP='/Users/lautarocuvalo/cerebro/_staging/app-propia/capturas-todas';
const T=JSON.parse(fs.readFileSync('/Users/lautarocuvalo/herramientas/portero-app/tiendas.json'));
const B=JSON.parse(fs.readFileSync(R+'/_build/ultimo-build.json'));
const KEGEL=(process.env.KEGEL||'').split(',').filter(Boolean);
const MODS=(process.env.MODS||'').split(',').filter(Boolean);
(async()=>{
  const br=await pw.chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  const out=[];
  const pedidos=process.argv.slice(2);
  for(const b of B){ if(pedidos.length&&!pedidos.includes(b.carpeta))continue;
    const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
    const pg=await ctx.newPage(); const errs=[];
    pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); pg.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
    const base=`http://127.0.0.1:8790/${b.carpeta}/`;
    const r={carpeta:b.carpeta,id:b.id};
    await pg.goto(base,{waitUntil:'networkidle'}); r.gate=await pg.$('#email-gate')!==null;
    // ?abrir con el token real del primer mazo a la venta
    const t=T[b.tienda].mazos; const mid=['secretos','sincensura','afterdark','sinlimites'].find(x=>t[x]&&t[x].pago&&b.mazos.includes(x));
    await pg.goto(`${base}?abrir=${mid}&k=${encodeURIComponent(t[mid].token)}`,{waitUntil:'networkidle'});
    r.abrir_mazo=mid; r.abrir_ok=await pg.evaluate(()=>document.querySelector('#app').dataset.vista==='libre');
    // falso
    await pg.goto(`${base}?abrir=${mid}&k=falso123`,{waitUntil:'networkidle'});
    await pg.goto(base,{waitUntil:'networkidle'}); await pg.waitForTimeout(400);
    const shelf=await pg.$('.pwa-shelf'); r.tarjetas=await pg.$$eval('.pwa-deck',x=>x.map(e=>e.dataset.deck)); r.biblioteca=await pg.$$eval('.pwa-lib-i',x=>x.length);
    await pg.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await pg.waitForTimeout(900);r.imgs_rotas=await pg.$$eval('.pwa-deck img',x=>x.filter(i=>!i.complete||i.naturalWidth===0).length);
    if(shelf){await pg.evaluate(()=>{const e=document.querySelector('.pwa-shelf');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-12)});await pg.waitForTimeout(500);await pg.screenshot({path:`${CAP}/${b.carpeta}-estante.png`});
      await pg.screenshot({path:`${CAP}/${b.carpeta}-inicio-completo.png`,fullPage:true});}
    r.pdf_en_ui=await pg.evaluate(()=>/\bPDF\b/i.test(document.body.innerText));
    if(KEGEL.includes(b.carpeta)){
      const f=`${R}/${b.carpeta}/compras/${b.id}.json`, viejo=fs.readFileSync(f,'utf8');
      const h=crypto.createHash('sha256').update('pwa-test'+'@'+'example.invalid'+b.sal).digest('hex');
      fs.writeFileSync(f,JSON.stringify({[h]:['kegel']}));
      try{
        const c2=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}); const p2=await c2.newPage();
        p2.on('console',m=>{if(m.type()==='error')errs.push('K '+m.text())}); p2.on('pageerror',e=>errs.push('K PAGEERROR '+e.message));
        await p2.goto(base,{waitUntil:'networkidle'}); await p2.fill('#email','pwa-test'+'@'+'example.invalid'); await p2.click('#email-form button');
        await p2.waitForSelector('[data-prog="kegel"]',{timeout:8000}); await p2.waitForTimeout(700); await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-biblioteca.png`});
        r.kegel_en_estante=await p2.$$eval('.pwa-deck[data-deck="kegel"]',x=>x.length);
        await p2.click('[data-prog="kegel"]'); await p2.waitForSelector('.pg-dias'); await p2.waitForTimeout(900); await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-portada.png`});
        await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-portada-completa.png`,fullPage:true});
        await p2.click('#pg-enc'); await p2.waitForTimeout(700); await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-encontrar.png`,fullPage:true}); await p2.click('#pg-atras');
        await p2.click('#pg-tec'); await p2.waitForTimeout(700); await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-tecnicas.png`,fullPage:true}); await p2.click('#pg-atras');
        await p2.click('.pg-dias button[data-dia="1"]'); await p2.click('#pg-start'); await p2.waitForTimeout(2300);
        await p2.screenshot({path:`${CAP}/${b.carpeta}-kegel-sesion.png`});
        r.sesion=await p2.evaluate(()=>[document.getElementById('pg-fase').textContent,document.getElementById('pg-seg').textContent,document.getElementById('pg-serie').textContent]);
        await p2.waitForTimeout(3200); r.sesion2=await p2.evaluate(()=>document.getElementById('pg-fase').textContent);
        await p2.click('#pg-play'); r.pausa=await p2.evaluate(()=>document.getElementById('pg-play').textContent);
        await c2.close();
      } finally { fs.writeFileSync(f,viejo); }
    }

    r.modulos_en_estante=await pg.$$eval('.pwa-deck',x=>x.filter(e=>['noches52','mensajes','cupones'].includes(e.dataset.deck)).map(e=>[e.dataset.deck,e.querySelector('.pwa-price b')?.textContent,!!e.querySelector('.pwa-buy')]));
    if(MODS.includes(b.carpeta)){
      const f=`${R}/${b.carpeta}/compras/${b.id}.json`, viejo=fs.readFileSync(f,'utf8');
      const h=crypto.createHash('sha256').update('pwa-test'+'@'+'example.invalid'+b.sal).digest('hex');
      fs.writeFileSync(f,JSON.stringify({[h]:['noches52','mensajes','cupones']}));
      try{
        const c3=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}); const p3=await c3.newPage();
        p3.on('console',m=>{if(m.type()==='error')errs.push('M '+m.text())}); p3.on('pageerror',e=>errs.push('M PAGEERROR '+e.message));
        await c3.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://127.0.0.1:8790'});
        await p3.goto(base,{waitUntil:'networkidle'}); await p3.fill('#email','pwa-test'+'@'+'example.invalid'); await p3.click('#email-form button');
        await p3.waitForSelector('[data-prog="noches52"]',{timeout:8000}); await p3.waitForTimeout(600);
        r.mod_biblioteca=await p3.$$eval('.pwa-lib-i',x=>x.map(e=>e.dataset.prog||e.dataset.xmazo));
        r.mod_en_estante_tras_compra=await p3.$$eval('.pwa-deck',x=>x.map(e=>e.dataset.deck).filter(d=>['noches52','mensajes','cupones'].includes(d)));
        await p3.evaluate(()=>document.querySelector('.pwa-lib').scrollIntoView()); await p3.screenshot({path:`${CAP}/${b.carpeta}-mod-biblioteca.png`});
        // 52 noches
        await p3.click('[data-prog="noches52"]'); await p3.waitForSelector('.md-sem'); await p3.waitForTimeout(500);
        await p3.screenshot({path:`${CAP}/${b.carpeta}-n52-portada.png`});
        await p3.click('[data-acc="sem"][data-n="1"]'); await p3.waitForTimeout(300); await p3.click('[data-acc="ir"]'); await p3.waitForTimeout(700);
        await p3.screenshot({path:`${CAP}/${b.carpeta}-n52-semana.png`});
        r.n52=await p3.evaluate(()=>[document.querySelectorAll('.md-sem li').length,document.querySelector('.pg-stats b').textContent,document.querySelectorAll('.md-sem summary.ok').length]);
        await p3.reload({waitUntil:'networkidle'}); await p3.waitForTimeout(500);
        await p3.click('[data-prog="noches52"]'); await p3.waitForSelector('.md-sem'); r.n52_persiste=await p3.evaluate(()=>document.querySelector('.pg-stats b').textContent);
        await p3.click('#pg-salir'); await p3.waitForTimeout(300);
        // cupones
        await p3.click('[data-prog="cupones"]'); await p3.waitForSelector('.md-cup'); await p3.click('[data-acc="cup"][data-n="0"]'); await p3.waitForTimeout(400);
        await p3.screenshot({path:`${CAP}/${b.carpeta}-cupones.png`});
        r.cupones=await p3.evaluate(()=>[document.querySelectorAll('.md-cup li').length,document.querySelectorAll('.md-cup li.ok').length]);
        await p3.click('#pg-salir'); await p3.waitForTimeout(300);
        // mensajes
        await p3.click('[data-prog="mensajes"]'); await p3.waitForSelector('.md-msg'); await p3.click('[data-acc="copy"][data-n="0"]'); await p3.click('[data-acc="msg"][data-n="0"]'); await p3.waitForTimeout(400);
        r.mensajes=await p3.evaluate(()=>[document.querySelectorAll('.md-msg li').length,document.querySelectorAll('.md-msg li.ok').length]);
        r.portapapeles=(await p3.evaluate(()=>navigator.clipboard.readText().catch(()=>''))).slice(0,40);
        await p3.screenshot({path:`${CAP}/${b.carpeta}-mensajes.png`});
        r.mod_pdf=await p3.evaluate(()=>/\bPDF\b/i.test(document.body.innerText));
        await c3.close();
      } finally { fs.writeFileSync(f,viejo); r.compras_restauradas=fs.readFileSync(f,'utf8')===viejo; }
    }
    r.errores=errs; out.push(r); console.log(JSON.stringify(r)); await ctx.close();
  }
  fs.writeFileSync(CAP+'/resultado.json',JSON.stringify(out,null,1)); await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
