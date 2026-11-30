// Adapter around the existing guided-night engine. Content remains in JSON.
// v2 (30/11): estante con mockups, biblioteca de lo comprado y modulo "programa" (kegel).
const ui=CONFIG.ui;
const moneyLink=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:')return '';u.searchParams.set('utm_source','app');return u.href}catch{return ''}};
const MZ=Object.fromEntries(CONFIG.mazos.map(m=>[m.id,m]));
const esProg=id=>MZ[id]&&MZ[id].tipo==='programa';
const conocido=x=>!!(EXTRAS[x]||MZ[x]);
const grants=ids=>{
  const result=new Set(ids.filter(conocido));
  for(const m of CONFIG.mazos) if(result.has(m.id)) (m.incluye||[]).forEach(x=>result.add(x));
  for(const m of CONFIG.mazos) if(m.incluye?.length&&m.incluye.every(x=>result.has(x))) result.add(m.id);
  return [...result];
};
function applyGrants(ids){store.set('extras',grants([...desbloqueados(),...ids]));}
const tiene=id=>desbloqueados().includes(id);
/* "3 990 Ft", "€ 5,90", "₹2,599", "1.399 TL", "$11.90" -> numero */
const num=s=>{let t=String(s||'').replace(/[^\d.,]/g,'');if(!t)return 0;const c=t.lastIndexOf(','),p=t.lastIndexOf('.'),d=Math.max(c,p);
  if(d>=0&&t.length-d-1<=2&&t.length-d-1>0){return parseFloat(t.slice(0,d).replace(/[.,]/g,'')+'.'+t.slice(d+1))}return parseFloat(t.replace(/[.,]/g,''))||0};
const offDe=m=>{if(m.off)return m.off;const p=num(m.precio),t=num(m.tachado);return p&&t>p?Math.round((1-p/t)*100):0};
const nombreDe=id=>(MZ[id]&&MZ[id].nombre)||(EXTRAS[id]&&EXTRAS[id].tit)||id;
const lemaDe=m=>m.tipo==='programa'?(m.lema||ui.programa):m.incluye?`${ui.incluye||''}: ${m.incluye.map(nombreDe).join(' + ')}`:((EXTRAS[m.id]&&EXTRAS[m.id].lema)||'');
const nDe=m=>m.tipo==='programa'?ui.programa:m.incluye?fmt(U().n_cartas,{n:m.incluye.reduce((a,i)=>a+((EXTRAS[i]&&EXTRAS[i].cartas.length)||0),0)}):fmt(U().n_cartas,{n:(EXTRAS[m.id]&&EXTRAS[m.id].cartas.length)||0});
const img=m=>m.mock?`<img src="${esc(m.mock)}" alt="" loading="lazy" decoding="async">`:`<span class="pwa-noimg">${esc(m.nombre)}</span>`;
function biblioteca(){
  const mios=CONFIG.mazos.filter(m=>!m.incluye&&tiene(m.id));
  if(!mios.length)return '';
  return `<section class="pwa-lib"><h2 class="h2">${esc(ui.library||ui.shelf)}</h2><div class="pwa-lib-l">${mios.map(m=>`<button class="pwa-lib-i" ${m.tipo==='programa'?`data-prog="${esc(m.id)}"`:`data-xmazo="${esc(m.id)}"`}>
    <span class="pwa-lib-img">${img(m)}</span><span class="pwa-lib-tx"><b>${esc(m.nombre)}</b><small>${nDe(m)}</small></span><span class="pwa-lib-cta">${esc(ui.open)} ›</span></button>`).join('')}</div></section>`;
}
function shelf(){
  const venta=CONFIG.mazos.filter(m=>!tiene(m.id)&&!(m.incluye&&m.incluye.some(tiene)));
  venta.sort((a,b)=>(b.tipo==='programa')-(a.tipo==='programa'));
  if(!venta.length)return biblioteca();
  return biblioteca()+`<section class="pwa-shelf"><h2 class="h2">${esc(ui.shelf)}</h2><div class="pwa-decks">${venta.map(m=>{
    const link=moneyLink(m.link_pago),off=offDe(m);
    return `<article class="pwa-deck" data-deck="${esc(m.id)}"><div class="pwa-mock">${img(m)}${off?`<span class="pwa-off">-${off}%</span>`:''}${SVG.candado}</div>
      <div class="pwa-deck-tx"><h3>${esc(m.nombre)}</h3><p class="pwa-lema">${esc(lemaDe(m))}</p><p class="pwa-n">${nDe(m)}</p>
      <p class="pwa-price">${m.tachado?`<s>${esc(m.tachado)}</s>`:''}<b>${esc(m.precio||'')}</b></p>
      ${link?`<a class="btn btn-oro pwa-buy" href="${esc(link)}" rel="noopener noreferrer">${esc(ui.buy)} →</a>`:`<button class="btn btn-linea" disabled>${esc(ui.pending)}</button>`}</div></article>`;
  }).join('')}</div></section>`;
}
function vInicio(){return legacyInicio()+shelf();}
function vMazos(){return `<div class="barra"><button class="btn btn-texto" id="a-inicio">${esc(U().volver)}</button></div>${shelf()}<h2 class="h2">${esc(U().mazos_tit)}</h2><div class="etapas-lista">${ETAPAS.map(e=>`<button class="btn btn-linea btn-col" data-mazo="${e.id}"><span>${esc(D().etapas[e.id].nombre)}</span><small>${fmt(U().n_cartas,{n:e.cartas.length})}</small></button>`).join('')}</div>`;}

/* ---------- modulo PROGRAMA (kegel): portada, como encontrar, 21 dias con check y racha, sesion guiada, tecnicas ---------- */
const PC={};let prog=null,ses=null;
const hoyStr=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pst=id=>store.get('prog-'+id,{hechos:{}});
function racha(id){const h=Object.values(pst(id).hechos);const set=new Set(h);let d=new Date(),n=0;if(!set.has(hoyStr(d)))d.setDate(d.getDate()-1);while(set.has(hoyStr(d))){n++;d.setDate(d.getDate()-1)}return n}
function proximoDia(id,c){const h=pst(id).hechos;for(const x of c.dias)if(!h[x.dia])return x.dia;return c.dias.length}
async function abrirPrograma(id,pant='portada',dia=null){
  try{if(!PC[id]){const r=await fetch(MZ[id].contenido);if(!r.ok)throw 0;PC[id]=await r.json()}}catch{status.textContent=navigator.onLine?ui.error:ui.offline;return}
  pararSesion();prog={id,pant,dia};pintar();
}
function salirPrograma(){pararSesion();prog=null;vista='inicio';pintar();}
const PU=()=>PC[prog.id].ui||{};
function pasosSesion(dia){const L=[];let tot=0;dia.series.forEach(s=>tot+=s.rondas);let r=0;
  dia.series.forEach(s=>{for(let k=0;k<s.rondas;k++){r++;for(let i=0;i<s.reps;i++){L.push({f:'a',d:s.apretar_s,r,tot,rep:i+1,reps:s.reps,tipo:s.tipo});L.push({f:'s',d:s.soltar_s,r,tot,rep:i+1,reps:s.reps,tipo:s.tipo})}if(r<tot)L.push({f:'p',d:15,r,tot,rep:s.reps,reps:s.reps,tipo:s.tipo})}});return L}
function pararSesion(){if(ses&&ses.iv)clearInterval(ses.iv);ses=null}
function vibrar(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function progHTML(){
  const c=PC[prog.id],u=PU(),h=pst(prog.id).hechos,hechos=c.dias.filter(x=>h[x.dia]).length,back=`<div class="barra"><button class="btn btn-texto" id="pg-atras">${SVG.atras} ${esc(U().volver)}</button></div>`;
  if(prog.pant==='encontrar'){const i=c.intro||{};return `${back}<section class="pg"><h1 class="h2">${esc(u.como_encontrar)}</h1><ol class="pg-pasos">${(i.encontrar||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
    ${(i.errores||[]).length?`<div class="pg-caja"><ul>${i.errores.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${i.seguridad?`<p class="pg-nota">${esc(i.seguridad)}</p>`:''}
    <button class="btn btn-oro" id="pg-hoy">${esc(u.empezar)} · ${esc(u.dia)} ${proximoDia(prog.id,c)}</button></section>`}
  if(prog.pant==='tecnicas')return `${back}<section class="pg"><h1 class="h2">${esc(u.ver_tecnicas)}</h1>${(c.tecnicas||[]).map(t=>`<article class="pg-tec"><h3>${esc(t.titulo||t.tit||'')}</h3>${(Array.isArray(t.texto)?t.texto:[t.texto||t.txt||'']).map(p=>`<p>${esc(p)}</p>`).join('')}${(t.pasos||[]).length?`<ol>${t.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:''}</article>`).join('')}</section>`;
  if(prog.pant==='sesion'){const d=c.dias.find(x=>x.dia===prog.dia);
    if(ses&&ses.fin)return `${back}<section class="pg pg-fin"><div class="pg-ok">${SVG.tick}</div><h1 class="h2">${esc(u.completado)}</h1><p class="lead">${esc(u.dia)} ${d.dia}/${c.dias.length} · ${esc(u.racha)}: ${racha(prog.id)}</p><button class="btn btn-oro" id="pg-portada">${esc(u.proximo)} ›</button></section>`;
    return `${back}<section class="pg pg-ses"><p class="eyebrow">${esc(u.dia)} ${d.dia} · ${esc(d.titulo)}</p>
      <div class="pg-aro"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pg-aro-f"/><circle cx="60" cy="60" r="52" class="pg-aro-p" id="pg-arco" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>
      <div class="pg-aro-tx"><b id="pg-fase">${esc(u.empezar)}</b><span id="pg-seg">${d.min?d.min+"'":''}</span></div></div>
      <p class="pg-serie" id="pg-serie">${esc(u.serie)} 1 ${esc(u.de)} ${pasosSesion(d).slice(-1)[0]?.tot||1}</p><p class="pg-rep" id="pg-rep"></p>
      <button class="btn btn-oro" id="pg-play">${esc(ses?(ses.pausa?u.seguir:u.pausa):u.empezar)}</button><p class="pg-nota">${esc(d.nota||'')}</p></section>`}
  if(prog.pant==='dia'){const d=c.dias.find(x=>x.dia===prog.dia);const T={lento:'↕',rapido:'⚡',sostenido:'⏸',ascensor:'⇡'};
    return `${back}<section class="pg"><p class="eyebrow">${esc(d.fase||'')} · ${esc(u.dia)} ${d.dia}/${c.dias.length}</p><h1 class="h2">${esc(d.titulo)}</h1><p class="lead">${esc(d.nota||'')}</p>
      <ul class="pg-series">${d.series.map(s=>`<li><span>${T[s.tipo]||'•'}</span><b>${s.reps}× ${s.apretar_s}s / ${s.soltar_s}s</b><small>× ${s.rondas}</small></li>`).join('')}</ul>
      <button class="btn btn-oro" id="pg-start">${esc(u.empezar)} ${d.min?`· ${d.min} min`:''}</button>${h[d.dia]?`<p class="pg-nota">✓ ${esc(u.hecho_hoy)}</p>`:''}</section>`}
  const prox=proximoDia(prog.id,c),hoyHecho=Object.values(h).includes(hoyStr());let fase='';
  return `<div class="barra"><button class="btn btn-texto" id="pg-salir">${SVG.atras} ${esc(U().volver)}</button></div><section class="pg">
    <div class="pg-hero">${MZ[prog.id].mock?`<img src="${esc(MZ[prog.id].mock)}" alt="">`:''}</div>
    <h1 class="h1 dorado">${esc(c.titulo)}</h1><p class="lead it">${esc(c.subtitulo||'')}</p><p class="lead">${esc(c.promesa||'')}</p>
    <div class="pg-stats"><div><b>${hechos}/${c.dias.length}</b><small>${esc(u.completado)}</small></div><div><b>${racha(prog.id)}</b><small>${esc(u.racha)}</small></div></div>
    ${hoyHecho?`<p class="pg-nota">✓ ${esc(u.hecho_hoy)}</p>`:''}
    <button class="btn btn-oro" data-dia="${prox}">${esc(u.empezar)} · ${esc(u.dia)} ${prox}</button>
    <div class="pg-dos"><button class="btn btn-linea" id="pg-enc">${esc(u.como_encontrar)}</button><button class="btn btn-linea" id="pg-tec">${esc(u.ver_tecnicas)}</button></div>
    <ol class="pg-dias">${c.dias.map(x=>{const f=x.fase!==fase?(fase=x.fase,`<li class="pg-fase">${esc(x.fase)}</li>`):'';return f+`<li><button data-dia="${x.dia}" class="${h[x.dia]?'ok':''}${x.dia===prox?' prox':''}"><span class="pg-chk">${h[x.dia]?SVG.tick:x.dia}</span><span class="pg-dt"><b>${esc(u.dia)} ${x.dia} · ${esc(x.titulo)}</b><small>${x.min?x.min+' min':''}</small></span></button></li>`}).join('')}</ol></section>`;
}
function correrSesion(){
  const c=PC[prog.id],u=PU(),d=c.dias.find(x=>x.dia===prog.dia);
  if(!ses){ses={pasos:pasosSesion(d),i:0,t0:Date.now(),pausa:false,resto:null};vibrar(150)}
  else if(ses.pausa){ses.pausa=false;ses.t0=Date.now()-ses.resto;ses.resto=null}
  else{ses.pausa=true;ses.resto=Date.now()-ses.t0;clearInterval(ses.iv);ses.iv=null;pintarSesion();return}
  mantenerPantalla();
  ses.iv=setInterval(()=>{const p=ses.pasos[ses.i],t=(Date.now()-ses.t0)/1000;
    if(t>=p.d){ses.i++;ses.t0=Date.now();if(ses.i>=ses.pasos.length){clearInterval(ses.iv);const st=pst(prog.id);st.hechos[d.dia]=hoyStr();store.set('prog-'+prog.id,st);ses.fin=true;vibrar([200,100,200]);pintar();return}
      vibrar(ses.pasos[ses.i].f==='a'?120:[50,60,50])}
    pintarSesion()},100);
  pintarSesion();
}
function pintarSesion(){if(!ses||ses.fin)return;const u=PU(),p=ses.pasos[ses.i],t=ses.pausa?ses.resto/1000:(Date.now()-ses.t0)/1000,q=id=>document.getElementById(id);if(!q('pg-fase'))return;
  q('pg-fase').textContent=p.f==='a'?u.apretar:p.f==='s'?u.soltar:u.pausa;q('pg-seg').textContent=Math.max(0,Math.ceil(p.d-t));
  q('pg-arco').setAttribute('stroke-dashoffset',String(Math.min(100,t/p.d*100)));q('pg-arco').dataset.f=p.f;
  q('pg-serie').textContent=`${u.serie} ${p.r} ${u.de} ${p.tot}`;q('pg-rep').textContent=p.f==='p'?'':`${p.rep}/${p.reps}`;q('pg-play').textContent=ses.pausa?u.seguir:u.pausa;}
function engancharPrograma(){
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f};
  on('pg-salir',salirPrograma);on('pg-atras',()=>{if(prog.pant==='sesion'&&!(ses&&ses.fin)){pararSesion();prog.pant='dia'}else{pararSesion();prog.pant='portada'}pintar()});
  on('pg-enc',()=>{prog.pant='encontrar';pintar()});on('pg-tec',()=>{prog.pant='tecnicas';pintar()});
  on('pg-hoy',()=>{prog.dia=proximoDia(prog.id,PC[prog.id]);prog.pant='dia';pintar()});on('pg-portada',()=>{pararSesion();prog.pant='portada';pintar()});
  on('pg-start',()=>{pararSesion();prog.pant='sesion';pintar();correrSesion()});on('pg-play',correrSesion);
  document.querySelectorAll('[data-dia]').forEach(b=>b.onclick=()=>{prog.dia=+b.dataset.dia;prog.pant='dia';pintar()});
  if(prog.pant==='sesion')pintarSesion();
}
const pintarMotor=pintar;
pintar=function(){
  if(prog&&PC[prog.id]){$app.dataset.vista='programa';$app.innerHTML=`<div class="vista">${progHTML()}</div>`;try{window.scrollTo(0,0)}catch(e){}engancharPrograma();return}
  pintarMotor();
  document.querySelectorAll('[data-prog]').forEach(b=>b.onclick=()=>abrirPrograma(b.dataset.prog));
};
// Use static manifest and never persist return-link secrets or carry them into installed URLs.
guardarLlave=()=>{};
const oldUnlock=desbloquearLista;
desbloquearLista=function(ids,open=true){const expanded=grants(ids);applyGrants(expanded);const cartas=expanded.filter(x=>EXTRAS[x]);
  if(cartas.length)return oldUnlock(cartas,open);const p=expanded.find(esProg);if(open&&p)abrirPrograma(p);else pintar()};
window.desbloquearLista=desbloquearLista;
const status=document.getElementById('access-status');
async function purchases(){
  const hash=store.get('identity',null); if(!hash)return;
  try{
    const response=await fetch(`compras/${CONFIG.id}.json`,{cache:'no-store'});
    if(!response.ok)throw new Error('purchases unavailable');
    const data=await response.json();
    if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('invalid purchases');
    const ids=data[hash]||[];
    if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string'))throw new Error('invalid grants');
    applyGrants(ids); status.textContent=ids.length?'':ui.empty;
    if(!document.getElementById('email-gate')&&!(prog&&prog.pant==='sesion'))pintar();
  }catch{status.textContent=navigator.onLine?ui.error:ui.offline;}
}
async function sha(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function login(){
  pararSesion();prog=null;
  $app.innerHTML=`<section class="pwa-login" id="email-gate"><div class="pwa-mark">${esc(D().mono)}</div><p class="eyebrow">${esc(CONFIG.marca)}</p><h1 class="h1 dorado">${esc(ui.emailTitle)}</h1><p class="lead">${esc(ui.emailSub)}</p><form id="email-form"><label for="email">${esc(ui.emailLabel)}</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254"><button class="btn btn-oro" type="submit">${esc(ui.continue)}</button></form><p class="lead pwa-privacy">${esc(ui.privacy)}</p></section>`;
  document.getElementById('email-form').onsubmit=async e=>{e.preventDefault();const input=document.getElementById('email'); const value=input.value.trim().toLowerCase();if(!value)return;store.set('identity',await sha(value+CONFIG.sal));input.value='';pintar();await purchases();};
}
const toolbar=document.getElementById('toolbar');
toolbar.innerHTML=`<button id="install" class="btn btn-texto">${esc(ui.install)}</button><button id="refresh" class="btn btn-texto">${esc(ui.refresh)}</button><button id="change-email" class="btn btn-texto">${esc(ui.change)}</button>`;
document.getElementById('refresh').onclick=refresh;
document.getElementById('change-email').onclick=login;
document.getElementById('install').onclick=async()=>{
  if(promptInst){const e=promptInst;promptInst=null;await e.prompt();await e.userChoice;return;}
  hoja(`<h2 class="h2">${esc(ui.install)}</h2>${plataforma().ios?`<svg class="share-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 16V2m-4 4 4-4 4 4M7 9H4v13h16V9h-3"/></svg><p>${esc(ui.ios)}</p>`:`<p>${esc(ui.installOther)}</p>`}<button id="install-close" class="btn btn-oro">${esc(ui.close)}</button>`,true);
  document.getElementById('install-close').onclick=cerrarHoja;
};
const banner=document.getElementById('offer'); let offerTimer;
async function offers(){
  clearTimeout(offerTimer);banner.replaceChildren();banner.hidden=true;
  try{const r=await fetch(`ofertas/${CONFIG.id}.json`,{cache:'no-store'});if(!r.ok)return;
    let L=await r.json();L=Array.isArray(L)?L:[L];if(!L.length)return;const n0=Date.now();const o=L.find(x=>Date.parse(x.desde)<=n0&&n0<Date.parse(x.hasta)&&!desbloqueados().includes(x.mazo))||L.find(x=>n0<Date.parse(x.desde))||L[0],from=Date.parse(o.desde),until=Date.parse(o.hasta),now=Date.now();
    if(!Number.isFinite(from)||!Number.isFinite(until)||until<=from)return;
    if(now<from){offerTimer=setTimeout(offers,Math.min(from-now,2147483647));return;}
    if(now>=until)return;
    offerTimer=setTimeout(()=>{banner.hidden=true;banner.replaceChildren()},Math.min(until-now,2147483647));
    if(desbloqueados().includes(o.mazo))return;
    const link=moneyLink(o.link);banner.hidden=false;
    banner.innerHTML=`<div class="of-l1"><span class="of-tag">${esc(o.etiqueta||ui.offer)}</span>${o.off?`<span class="of-off">-${esc(o.off)}%</span>`:''}</div><div class="of-reloj"><small>${esc(o.termina||'')}</small><i data-r="h">00</i><em>:</em><i data-r="m">00</i><em>:</em><i data-r="s">00</i></div><strong>${esc(o.titulo)}</strong><div class="pwa-price"><s>${esc(o.tachado)}</s> <b>${esc(o.precio)}</b></div>${link?`<a class="btn of-btn" href="${esc(link)}" rel="noopener noreferrer">${esc(o.boton||ui.buy)} →</a>`:`<small>${esc(ui.pending)}</small>`}`;
    const z=n=>String(n).padStart(2,'0'),tick=()=>{const s=Math.max(0,Math.floor((until-Date.now())/1000));const q=k=>banner.querySelector(`[data-r="${k}"]`);if(!q('h'))return;q('h').textContent=z(Math.floor(s/3600));q('m').textContent=z(Math.floor(s%3600/60));q('s').textContent=z(s%60);if(s>0)setTimeout(tick,1000)};
    if(isFinite(until)&&until-Date.now()<7*864e5)tick();else banner.querySelector('.of-reloj').remove();
  }catch{/* No stale offer is displayed offline. */}
}
async function refresh(){await purchases();await offers();}
window.addEventListener('online',refresh);
window.addEventListener('offline',()=>{status.textContent=ui.offline;banner.hidden=true;banner.replaceChildren()});
window.addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
async function init(){
  const q=new URLSearchParams(location.search),id=q.get('abrir'),k=q.get('k');
  let valid=false;
  if(id&&k){valid=await llaveValida(id,k);const clean=new URL(location.href);clean.searchParams.delete('abrir');clean.searchParams.delete('k');clean.searchParams.delete('ll');history.replaceState(null,'',clean.pathname+clean.search);
    if(valid){desbloquearLista(id==='todo'?CONFIG.mazos.filter(m=>!m.incluye&&EXTRAS[m.id]).map(m=>m.id):[id],true);store.set('link-access',true);}else status.textContent=U().codigo_invalido_link;
  }
  applyGrants([]);
  if(!valid){if(store.get('identity',null)||store.get('link-access',false))pintar();else login();}
  await refresh();
}
init().catch(()=>{status.textContent=ui.error});
