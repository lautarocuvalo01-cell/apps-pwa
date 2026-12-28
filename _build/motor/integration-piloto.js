// Adapter around the existing guided-night engine. Content remains in JSON.
const ui=CONFIG.ui;
const moneyLink=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:')return '';u.searchParams.set('utm_source','app');return u.href}catch{return ''}};
const grants=ids=>{
  const result=new Set(ids.filter(x=>EXTRAS[x]));
  for(const m of CONFIG.mazos) if(result.has(m.id)) (m.incluye||[]).forEach(x=>result.add(x));
  for(const m of CONFIG.mazos) if(m.incluye?.length&&m.incluye.every(x=>result.has(x))) result.add(m.id);
  return [...result];
};
function applyGrants(ids){store.set('extras',grants([...desbloqueados(),...ids]));}
function shelf(){return `<section class="pwa-shelf"><h2 class="h2">${esc(ui.shelf)}</h2><div class="pwa-decks">${CONFIG.mazos.map(m=>{
  const owned=desbloqueados().includes(m.id),link=moneyLink(m.link_pago);
  return `<article class="pwa-deck" data-deck="${esc(m.id)}" data-owned="${owned}"><div class="pwa-cover"><span>${esc(D().mono)}</span>${owned?'':SVG.candado}<strong>${esc(m.nombre)}</strong></div><h3>${esc(m.nombre)}</h3><p>${fmt(U().n_cartas,{n:EXTRAS[m.id].cartas.length})}</p>${owned?`<button class="btn btn-oro" data-xmazo="${esc(m.id)}">${esc(ui.open)}</button>`:`<p class="pwa-price"><s>${esc(m.tachado)}</s> <b>${esc(m.precio)}</b></p>${link?`<a class="btn btn-linea" href="${esc(link)}" rel="noopener noreferrer">${esc(ui.buy)}</a>`:`<button class="btn btn-linea" disabled>${esc(ui.pending)}</button>`}`}</article>`;
}).join('')}</div></section>`;}
function vInicio(){return legacyInicio()+shelf();}
function vMazos(){return `<div class="barra"><button class="btn btn-texto" id="a-inicio">${esc(U().volver)}</button></div>${shelf()}<h2 class="h2">${esc(U().mazos_tit)}</h2><div class="etapas-lista">${ETAPAS.map(e=>`<button class="btn btn-linea btn-col" data-mazo="${e.id}"><span>${esc(D().etapas[e.id].nombre)}</span><small>${fmt(U().n_cartas,{n:e.cartas.length})}</small></button>`).join('')}</div>`;}
// Use static manifest and never persist return-link secrets or carry them into installed URLs.
guardarLlave=()=>{};
const oldUnlock=desbloquearLista;
desbloquearLista=function(ids,open=true){const expanded=grants(ids);applyGrants(expanded);return oldUnlock(expanded,open)};
window.desbloquearLista=desbloquearLista;
const status=document.getElementById('access-status');
async function comprasVivas(h){try{const r=await fetch(`https://2-25-162-96.sslip.io/ns/compras?app=${CONFIG.id}&h=${h}`,{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!r.ok)return null;const d=await r.json();return Array.isArray(d.ids)?d.ids.filter(x=>typeof x==='string'):null}catch{return null}}
let esperasCompra=[4000,8000,20000,40000];
function reintentarCompras(hay){if(hay||!esperasCompra.length)return;setTimeout(()=>{if(!document.hidden)purchases()},esperasCompra.shift());}
async function purchases(){
  const hash=store.get('identity',null); if(!hash)return;
  try{
    // 27/12: primero el VPS (compra recien pagada, al instante); el archivo publicado queda de respaldo.
    const [vivo,data]=await Promise.all([comprasVivas(hash),fetch(`compras/${CONFIG.id}.json`,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]);
    if(!vivo&&(!data||typeof data!=='object'||Array.isArray(data)))throw new Error('purchases unavailable');
    const ids=[...new Set([...(vivo||[]),...((data&&data[hash])||[])])];
    reintentarCompras(ids.length);
    if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string'))throw new Error('invalid grants');
    applyGrants(ids); status.textContent=ids.length?'':ui.empty;
    if(!document.getElementById('email-gate'))pintar();
  }catch{status.textContent=navigator.onLine?ui.error:ui.offline;}
}
async function sha(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function login(){
  $app.innerHTML=`<section class="pwa-login" id="email-gate"><div class="pwa-mark">${esc(D().mono)}</div><p class="eyebrow">${esc(CONFIG.marca)}</p><h1 class="h1 dorado">${esc(ui.emailTitle)}</h1><p class="lead">${esc(ui.emailSub)}</p><form id="email-form"><label for="email">${esc(ui.emailLabel)}</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254"><button class="btn btn-oro" type="submit">${esc(ui.continue)}</button></form><p class="lead pwa-privacy">${esc(ui.privacy)}</p></section>`;
  document.getElementById('email-form').onsubmit=async e=>{e.preventDefault();const input=document.getElementById('email'); const value=input.value.trim().toLowerCase();if(!value)return;store.set('identity',await sha(value+CONFIG.sal));input.value='';pintar();await purchases();};
}
const toolbar=document.getElementById('toolbar');
toolbar.innerHTML=`<button id="install" class="btn btn-texto">${esc(ui.install)}</button><button id="refresh" class="btn btn-texto">${esc(ui.refresh)}</button><button id="change-email" class="btn btn-texto">${esc(ui.change)}</button>`;
document.getElementById('refresh').onclick=refresh;
document.getElementById('change-email').onclick=login;
document.getElementById('install').onclick=async()=>{
  if(promptInst){const e=promptInst;promptInst=null;await e.prompt();await e.userChoice;return;}
  hoja(`<h2 class="h2">${esc(ui.install)}</h2>${plataforma().ios?`<svg class="share-icon" aria-label="Deel" viewBox="0 0 24 24"><path d="M12 16V2m-4 4 4-4 4 4M7 9H4v13h16V9h-3"/></svg><p>${esc(ui.ios)}</p>`:`<p>${esc(ui.installOther)}</p>`}<button id="install-close" class="btn btn-oro">${esc(ui.close)}</button>`,true);
  document.getElementById('install-close').onclick=cerrarHoja;
};
const banner=document.getElementById('offer'); let offerTimer;
async function offers(){
  clearTimeout(offerTimer);banner.replaceChildren();banner.hidden=true;
  try{const r=await fetch(`ofertas/${CONFIG.id}.json`,{cache:'no-store'});if(!r.ok)return;
    let L=await r.json();L=Array.isArray(L)?L:[L];const n0=Date.now();const o=L.find(x=>Date.parse(x.desde)<=n0&&n0<Date.parse(x.hasta)&&!desbloqueados().includes(x.mazo))||L.find(x=>n0<Date.parse(x.desde))||L[0],from=Date.parse(o.desde),until=Date.parse(o.hasta),now=Date.now();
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
    if(valid){desbloquearLista(id==='todo'?CONFIG.mazos.filter(m=>!m.incluye).map(m=>m.id):[id],true);store.set('link-access',true);}else status.textContent=U().codigo_invalido_link;
  }
  applyGrants([]);
  if(!valid){if(store.get('identity',null)||store.get('link-access',false))pintar();else login();}
  await refresh();
}
init().catch(()=>{status.textContent=ui.error});

}
