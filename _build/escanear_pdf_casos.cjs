// Recorre gate, estante, casos, soluciones y extras (bloqueados y desbloqueados) de las 27 apps de Casos y cuenta "pdf" visible.
const pw=require('/Users/lautarocuvalo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs=require('fs');
const R='/Users/lautarocuvalo/apps-pwa';
const B=JSON.parse(fs.readFileSync(R+'/_build/ultimo-build-casos.json'));
const T=JSON.parse(fs.readFileSync('/Users/lautarocuvalo/cerebro/_staging/casos-criminales-app/tiendas.json'));
const SALIDA=process.env.SALIDA||'/dev/null';
(async()=>{const br=await pw.chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const out=[];
 for(const b of B){const ctx=await br.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();const errs=[];
  pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  const base=`http://127.0.0.1:8790/${b.carpeta}/`;let pantallas=0;const hits=[];
  const leer=async(n)=>{pantallas++;const t=await pg.evaluate(()=>document.body.innerText+' '+[...document.querySelectorAll('[aria-label],[title],[placeholder]')].map(e=>(e.getAttribute('aria-label')||'')+' '+(e.getAttribute('title')||'')+' '+(e.getAttribute('placeholder')||'')).join(' '));
   for(const m of t.matchAll(/.{0,50}pdf.{0,30}/gi))hits.push(n+': '+m[0])};
  const saltar=async()=>{if(await pg.$('.pwa-g-s'))await pg.click('.pwa-g-s',{force:true}).catch(()=>{});await pg.waitForTimeout(250)};
  const recorrer=async(et)=>{await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(1200);await saltar();await leer(et+'/estante');
   const casos=await pg.$$eval('[data-caso]',a=>a.map(x=>x.dataset.caso));
   for(const c of casos){await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(700);await saltar();
    await pg.click(`[data-caso="${c}"]`,{force:true});await pg.waitForTimeout(400);
    for(let i=0;i<25;i++){const s=await pg.$('[data-abrir-sobre]');if(!s)break;await s.click({force:true}).catch(()=>{});await pg.waitForTimeout(80)}
    await leer(et+'/caso-'+c);
    if(await pg.$('#romper')){await pg.click('#romper',{force:true});await pg.waitForTimeout(150);await leer(et+'/seguro-'+c);await pg.click('#si',{force:true});await pg.waitForTimeout(300)}
    await leer(et+'/sol-'+c)}
   await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(800);await saltar();
   const ex=await pg.$$eval('[data-extra]',a=>[...new Set(a.map(x=>x.dataset.extra))]);
   for(const e of ex){await pg.click(`[data-extra="${e}"]`,{force:true}).catch(()=>{});await pg.waitForTimeout(400);await leer(et+'/extra-'+e);
    await pg.evaluate(()=>{const c=document.querySelector('#ta-hoja .cerrar');if(c)c.click()});await pg.waitForTimeout(200)}};
  await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(1500);await leer('gate');
  await recorrer('sin-compra');
  const ll=T[b.tienda].llaves||{};
  for(const [k,v] of Object.entries(ll)){await pg.goto(`${base}?abrir=${k}&k=${encodeURIComponent(v)}`,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(700);await leer('abrir-'+k)}
  await recorrer('con-compra');
  const r={carpeta:b.carpeta,pantallas,pdf:hits.length,ejemplos:hits.slice(0,6),errores:errs};out.push(r);console.log(JSON.stringify(r));await ctx.close()}
 fs.writeFileSync(SALIDA,JSON.stringify(out,null,1));await br.close()})().catch(e=>{console.error(e);process.exit(1)});
