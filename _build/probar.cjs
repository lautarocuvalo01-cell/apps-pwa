// node probar.cjs [carpetas...]  -> prueba cada app servida en 127.0.0.1:8790 a 390x844
const pw=require('/Users/lautarocuvalo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const R='/Users/lautarocuvalo/apps-pwa',CAP='/Users/lautarocuvalo/cerebro/_staging/app-propia/capturas-todas';
const T=JSON.parse(fs.readFileSync('/Users/lautarocuvalo/herramientas/portero-app/tiendas.json'));
const B=JSON.parse(fs.readFileSync(R+'/_build/ultimo-build.json'));
const KEGEL=(process.env.KEGEL||'').split(',').filter(Boolean);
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
    r.errores=errs; out.push(r); console.log(JSON.stringify(r)); await ctx.close();
  }
  fs.writeFileSync(CAP+'/resultado.json',JSON.stringify(out,null,1)); await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
