const pw=require('/Users/lautarocuvalo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs=require('fs'),crypto=require('crypto');
const R='/Users/lautarocuvalo/apps-pwa',CAP='/Users/lautarocuvalo/cerebro/_staging/app-propia/capturas-todas';
const B=JSON.parse(fs.readFileSync(R+'/_build/ultimo-build-casos.json'));
const T=JSON.parse(fs.readFileSync('/Users/lautarocuvalo/cerebro/_staging/casos-criminales-app/tiendas.json'));
const COMPRA=(process.env.COMPRA||'').split(',');
(async()=>{const br=await pw.chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const out=[];
 for(const b of B){const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const pg=await ctx.newPage();const errs=[];
  pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  const base=`http://127.0.0.1:8790/${b.carpeta}/`;const r={carpeta:b.carpeta,id:b.id};
  await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(1500);r.gate=!!(await pg.$('#pwa-gate'));
  await pg.screenshot({path:`${CAP}/casos-${b.carpeta}-gate.png`});
  await pg.click('.pwa-g-s',{force:true});await pg.waitForTimeout(400);
  const ll=T[b.tienda].llaves||{};const ex=Object.keys(ll).includes('pistas')?'pistas':Object.keys(ll)[0];
  await pg.goto(`${base}?abrir=${ex}&k=${encodeURIComponent(ll[ex])}`,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(1500);
  r.abrir=ex;r.abrir_ok=await pg.evaluate(k=>{const s=Object.keys(localStorage).find(x=>x.startsWith('ta-')&&x.endsWith('llaves'));return !!(s&&JSON.parse(localStorage.getItem(s))[k])},ex);
  await pg.goto(base,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(1200);
  const est=await pg.$('.estante, [data-extra]');if(est){await est.scrollIntoViewIfNeeded();await pg.waitForTimeout(400)}
  await pg.screenshot({path:`${CAP}/casos-${b.carpeta}-estante.png`});
  r.pdf_visible=await pg.evaluate(()=>(document.body.innerText.match(/\bPDF\b/gi)||[]).length);
  if(COMPRA.includes(b.carpeta)){const f=`${R}/${b.carpeta}/compras/${b.id}.json`,viejo=fs.readFileSync(f,'utf8');
   const h=crypto.createHash('sha256').update('pwa-test'+'@'+'example.invalid'+b.sal).digest('hex');fs.writeFileSync(f,JSON.stringify({[h]:['combo']}));
   try{const c2=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('C '+e.message));
    await p2.goto(base,{waitUntil:'domcontentloaded'});await p2.waitForTimeout(1200);await p2.fill('#pwa-mail','pwa-test'+'@'+'example.invalid');await p2.click('#pwa-gate button[type=submit]',{force:true});await p2.waitForTimeout(2500);
    r.compra_abrio=await p2.evaluate(()=>{const s=Object.keys(localStorage).find(x=>x.startsWith('ta-')&&x.endsWith('llaves'));return s?Object.keys(JSON.parse(localStorage.getItem(s))):[]});
    await p2.screenshot({path:`${CAP}/casos-${b.carpeta}-tras-mail.png`,fullPage:false});await c2.close()}finally{fs.writeFileSync(f,viejo)}}
  r.errores=errs;out.push(r);console.log(JSON.stringify(r));await ctx.close()}
 fs.writeFileSync(CAP+'/resultado-casos.json',JSON.stringify(out,null,1));await br.close()})().catch(e=>{console.error(e);process.exit(1)});
