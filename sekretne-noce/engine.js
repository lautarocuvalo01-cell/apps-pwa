export function startEngine(CONFIG,CONTENT){

const DATA = {[CONFIG.idioma]:CONTENT.data};
const EST = CONTENT.estructura;
const ILUS = CONTENT.ilustraciones;
const IDIOMA_TIENDA = CONFIG.idioma;
const TIENDA = {mazos:Object.fromEntries(CONFIG.mazos.map(m=>[m.id,{pago:m.link_pago,precio:m.precio,tachado:m.tachado}]))};   /* {mazos:{id:{pago,precio}}} de esta tienda; vacio = sin mazos extra a la venta */
const EXTRAS = CONTENT.extras;   /* {id:{tit,sup,lema,jak,cartas}} en el idioma de la tienda */
const PWA = null;         /* {name,short,lang,desc,i192,i512}: el manifest lo arma la pagina (Impultienda no deja subir archivos) */
/* v3: textos opcionales del idioma. Sin "venta" -> hoja de siempre; sin "pwa" -> sin boton de instalar */
const V = ()=>DATA[L].venta||null, P = ()=>DATA[L].pwa||null;
const GRATIS = ((TIENDA&&TIENDA.gratis)||[]).filter(id=>EXTRAS[id]);
const GUIAS = (TIENDA&&TIENDA.guias)||{};   /* piloto: {id:{tit,gancho,dato,dolores,trae,muestra,para,garantia,faq,cta,precio,tachado,img}} sin link de pago */
/* Medicion: vista de pagina de venta y clic en pagar, por producto y por lugar de la app. Queda en este telefono
   (localStorage "ns2-eventos", window.nsResumen()), va a window.dataLayer si existe y a NS_MEDIR_URL si algun dia se configura
   un receptor (sendBeacon). El lugar tambien viaja en el link de pago (client_reference_id) para cruzarlo con Stripe. */
const NS_MEDIR_URL = (TIENDA&&TIENDA.medir)||"";  /* base del receptor del VPS (POST /evento y /resena, JSON como text/plain, 204); vacio = no se manda */
const nsEnviar=(ruta,obj)=>{try{if(!NS_MEDIR_URL)return;const u=NS_MEDIR_URL.replace(/\/$/,"")+ruta,b=JSON.stringify(obj);
  if(!(navigator.sendBeacon&&navigator.sendBeacon(u,b))) fetch(u,{method:"POST",body:b,keepalive:true,mode:"no-cors"}).catch(()=>{})}catch(e){}};
function medir(tipo,prod,lugar){
  const ev={t:Date.now(),tipo,prod,lugar,tienda:IDIOMA_TIENDA,app:(()=>{try{return matchMedia("(display-mode: standalone)").matches}catch(e){return false}})()};
  try{const l=JSON.parse(localStorage.getItem("ns2-eventos")||"[]");l.push(ev);localStorage.setItem("ns2-eventos",JSON.stringify(l.slice(-400)))}catch(e){}
  try{(window.dataLayer=window.dataLayer||[]).push({event:"ns_"+tipo,ns_producto:prod,ns_lugar:lugar})}catch(e){}
  nsEnviar("/evento",{t:tipo,prod,lugar,tienda:(TIENDA&&TIENDA.slug)||IDIOMA_TIENDA,idioma:IDIOMA_TIENDA,ts:ev.t,app:ev.app});
}
window.nsResumen=()=>{const r={};try{JSON.parse(localStorage.getItem("ns2-eventos")||"[]").forEach(e=>{const k=e.prod+" @ "+e.lugar;r[k]=r[k]||{vistas:0,clics:0};e.tipo==="vista"?r[k].vistas++:r[k].clics++})}catch(e){}return r};

const SVG = {
  cerrar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  atras:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  tick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  arriba:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  abajo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  otra:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5"/></svg>',
  luna:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  reloj:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>',
  candado:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  mezclar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.8 0 3.1-1.6 4.3-3.5M13.2 9.5C14.4 8 15.7 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  imprimir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3.5h10V9M7 17.5H4.5v-7A1.5 1.5 0 0 1 6 9h12a1.5 1.5 0 0 1 1.5 1.5v7H17"/><path d="M7 14h10v6.5H7z"/></svg>',
  rombo:'<svg viewBox="0 0 12 12"><path fill="currentColor" d="M6 0l6 6-6 6-6-6z"/></svg>',
  instalar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11.5l3 3 3-3M10.5 18.5h3"/></svg>',
  regalo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v8h14v-8M12 8.5v12M12 8.5C10.5 5 7 4.5 7 6.5S10 8.5 12 8.5zM12 8.5c1.5-3.5 5-4 5-2s-3 2-5 2z"/></svg>',
  escudo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.6"/></svg>',
  equis:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9"/></svg>',
  llama:'<svg viewBox="0 0 15 19"><path fill="currentColor" d="M7.5 0C8.6 4 13 6 13 11.3A5.6 5.6 0 0 1 7.5 19 5.6 5.6 0 0 1 2 11.3C2 8.7 3.6 7.4 4.4 5.8c.6 1.8 1.3 2.6 2.3 3C6.7 5.9 6.5 3 7.5 0Z"/></svg>'
};
const COLOR_PAPEL = {marfil:"#efe3cb",champan:"#e6cfa6",rosa:"#e8c3b8",vino:"#8a2a40",granate:"#6a1424",noche:"#e2774a",esmeralda:"#2f6b55"};
const ROM = Array.from({length:60},(_,i)=>{let n=i+1,r="";[[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]].forEach(([v,l])=>{while(n>=v){r+=l;n-=v}});return r});  /* v8: etapas de hasta 38 cartas */
const PAPEL_EXTRA = Object.fromEntries((EST.extras||[]).map(x=>[x.id,x.papel]));
const A_LA_VENTA = Object.keys((TIENDA&&TIENDA.mazos)||{}).filter(id=>EXTRAS[id]&&TIENDA.mazos[id].pago);
/* Combo (TIENDA.combo = {pago,precio,tachado,off,ids}): se ofrece primero mientras queden 2 o mas de sus mazos sin abrir */
const COMBO = (TIENDA&&TIENDA.combo&&TIENDA.combo.pago)?TIENDA.combo:null;
const comboVivo = ()=>COMBO&&COMBO.ids.filter(id=>EXTRAS[id]&&!desbloqueados().includes(id)).length>=2;
const precioHTML = t=>`<span class="v-precio">${t.tachado?`<s>${esc(t.tachado)}</s>`:""}<span class="ahora">${esc(t.precio)}</span>${t.off?`<span class="v-off">${fmt(U().off_badge,{n:t.off})}</span>`:""}</span>`;
const offMax = ()=>Math.max(0,...bloqueados().map(id=>TIENDA.mazos[id].off||0),comboVivo()?(COMBO.off||0):0);
/* Upsells: los mazos a la venta que esta pareja todavia no desbloqueo, el de mas impacto primero */
const bloqueados = ()=>{const b=A_LA_VENTA.filter(id=>!desbloqueados().includes(id));return ["afterdark","sincensura","sinlimites","secretos"].filter(x=>b.includes(x)).concat(b.filter(x=>!["afterdark","sincensura","sinlimites","secretos"].includes(x)))};
const HALO={vino:"rgba(170,40,70,.55)",granate:"rgba(150,28,48,.55)",noche:"rgba(226,119,74,.38)",champan:"rgba(216,182,112,.42)",rosa:"rgba(220,140,130,.45)",marfil:"rgba(216,182,112,.35)",esmeralda:"rgba(40,130,100,.45)"};
const muestra=id=>{const n=EXTRAS[id].cartas.length;return [...new Set([0,Math.floor(n/2),n-1])]};
function ofertaHTML(id){
  const x=EXTRAS[id], t=TIENDA.mazos[id], u=U(), m=muestra(id), orden=m.length===3?[m[0],m[1],m[2]]:m;
  const badge=t.off?`<span class="v-off">${fmt(u.off_badge,{n:t.off})}</span>`:"";
  return `<button class="vitrina" data-extra="${id}" aria-label="${esc(x.tit)} · ${esc(t.precio)}">
    ${x.portada?`<div class="v-portada"><img src="${x.portada}" alt="" loading="lazy">${badge}<span class="sello-c">${SVG.candado}</span></div>`:`<div class="v-abanico" style="--halo:${HALO[PAPEL_EXTRA[id]]||HALO.noche}">${badge}${orden.map((i,k)=>`<div class="carta vc${orden.length===3?k:1}" aria-hidden="true">${frenteExtra(id,i)}</div>`).join("")}
      <span class="sello-c">${SVG.candado}</span></div>`}
    <span class="v-info"><span class="eyebrow">${esc(u.mazo_extra)} · ${fmt(u.n_cartas,{n:x.cartas.length})}</span><b>${esc(x.tit)}</b>${x.lema?`<span class="lema">${esc(x.lema)}</span>`:""}
    ${precioHTML(t)}<span class="v-cta">${SVG.candado}${fmt(u.desbloquear_btn,{precio:t.precio})}</span></span></button>`;
}
function comboHTML(){
  const u=U(), ids=COMBO.ids.filter(id=>EXTRAS[id]), n=ids.length;
  return `<button class="vitrina combo" data-combo="1" aria-label="${esc(fmt(u.combo_tit,{n}))} · ${esc(COMBO.precio)}">
    <div class="v-combo">${COMBO.off?`<span class="v-off" style="position:absolute;z-index:3;left:18px;top:18px">${fmt(u.off_badge,{n:COMBO.off})}</span>`:""}${ids.slice(0,4).map(id=>EXTRAS[id].portada?`<img src="${EXTRAS[id].portada}" alt="" loading="lazy">`:`<span class="mini-mazo">${esc(EXTRAS[id].tit)}</span>`).join("")}</div>
    <span class="v-info"><span class="eyebrow">${esc(u.mazo_extra)} · ${fmt(u.n_cartas,{n:ids.reduce((a,id)=>a+EXTRAS[id].cartas.length,0)})}</span><b>${fmt(u.combo_tit,{n})}</b><span class="lema">${esc(u.combo_sub)}</span>
    ${precioHTML(COMBO)}<span class="v-cta">${SVG.candado}${fmt(u.combo_btn,{n,precio:COMBO.precio})}</span></span></button>`;
}
function estanteHTML(tit,sub){
  return ""; const b=bloqueados(); if(!b.length) return "";
  const m=offMax(), t=tit&&m?`${tit} · ${fmt(U().hasta_off,{n:m})}`:tit;
  return `<div class="seccion" style="gap:10px">${t?`<h2 class="h2" style="font-size:1.35rem">${t===tit?esc(t):esc(tit)+" · <span style=\"color:#e0566f\">"+fmt(U().hasta_off,{n:m})+"</span>"}</h2>`:""}${sub?`<p class="lead" style="margin-top:-6px">${esc(sub)}</p>`:""}
    <div class="vitrinas">${comboVivo()?comboHTML():""}${b.map(ofertaHTML).join("")}</div></div>`;
}

/* ---------- utilidades ---------- */
const $app = document.getElementById("app");
const store = {
  get(k,d){try{const v=localStorage.getItem("pwa-"+CONFIG.id+"-"+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("pwa-"+CONFIG.id+"-"+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem("pwa-"+CONFIG.id+"-"+k)}catch(e){}}
};
const esc = s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = (s,o)=>esc(s).replace(/\{(\w+)\}/g,(m,k)=>o&&k in o?esc(o[k]):m);
const mezclar = a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const mmss = s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const ETAPAS = EST.etapas, IDX = Object.fromEntries(ETAPAS.map((e,i)=>[e.id,i]));
const ETAPA_DE = {}; ETAPAS.forEach(e=>e.cartas.forEach(c=>ETAPA_DE[c]=e.id));

function idiomaInicial(){
  const q=new URLSearchParams(location.search).get("lang"); if(q&&DATA[q]) return q;
  const g=store.get("idioma"); if(g&&DATA[g]) return g;
  if(DATA[IDIOMA_TIENDA]) return IDIOMA_TIENDA;
  const n=(navigator.language||"es").slice(0,2).toLowerCase(), m={cs:"cz"}[n]||n;
  return DATA[m]?m:"es";
}
let L = idiomaInicial();
const D = ()=>DATA[L], U = ()=>DATA[L].ui;
let cfg = store.get("cfg",{n1:"",n2:"",tiempo:"hora",afuera:[],amb:[],palabra:""});
let noche = store.get("noche",null);
let libre = null, vista = "inicio", hojaAbierta = null, paso = 1;
const desbloqueados = ()=>[...new Set([...GRATIS,...store.get("extras",[])])];  /* los GRATIS (bono) siempre abiertos */
let venta = null;  /* v3: {id (mazo o "combo"), volver (vista de donde vino), lugar} */
const noches = ()=>store.get("noches",0);
/* Oferta por momento de uso: una por vez, rota con cada noche terminada (el combo entra en la rueda si quedan 2+ mazos) */
function ofertaDelMomento(){const l=bloqueados().concat(comboVivo()?["combo"]:[]);return l.length?l[noches()%l.length]:null}
const ofertaUnaHTML = x=>x==="combo"?comboHTML():ofertaHTML(x);
/* Link de pago con el lugar de la app donde se vendio (Stripe lo guarda en la sesion: client_reference_id) */
const pagoURL=(u,id)=>{try{const x=new URL(u);x.searchParams.set("client_reference_id",("app_"+((venta&&venta.lugar)||vista)+"_"+id).replace(/[^\w-]/g,"").slice(0,200));return x.toString()}catch(e){return u}};
function abrirVenta(id,lugar){
  const esG=String(id).startsWith("g:");
  if(esG&&id==="g:pack"&&!(V()&&GPACK)) return;
  if(esG&&id!=="g:pack"&&(!V()||!GUIAS[id.slice(2)])) return;
  if(esG&&id!=="g:pack"&&guiaMia(id.slice(2))){ hojaGuias([id.slice(2)]); return; }  /* ya es suya: abre el PDF */
  if(!esG&&(!V()||(id==="combo"?!COMBO:!(EXTRAS[id]&&TIENDA.mazos[id])))){ id==="combo"?abrirCombo():abrirExtra(id); return; }  /* idioma sin textos v3: hoja de siempre */
  cerrarHoja(); venta={id,volver:vista==="venta"?((venta&&venta.volver)||"inicio"):vista,lugar:lugar||vista};
  medir("vista",id,venta.lugar); ir("venta");
}
/* v3.1 (2026-11-12): guias A LA VENTA con Payment Link propio (GUIAS[id].pago/llave/pdf) + pack (TIENDA.guias_pack).
   Se desbloquean con ?abrir=<llave>&k=<token> (llave g_<guia> o g_pack) y abren su PDF publico. Textos: TIENDA.guias_txt. */
const GT = (TIENDA&&TIENDA.guias_txt)||{};
const GPACK = (TIENDA&&TIENDA.guias_pack&&TIENDA.guias_pack.pago)?TIENDA.guias_pack:null;
const guiaPorLlave = k=>Object.keys(GUIAS).find(id=>GUIAS[id].llave===k);
const guiasMias = ()=>{try{return JSON.parse(localStorage.getItem("ns2-guias")||"[]").filter(id=>GUIAS[id])}catch(e){return []}};
const guiaMia = id=>guiasMias().includes(id);
const packVivo = ()=>!!GPACK&&GPACK.ids.filter(id=>GUIAS[id]&&!guiaMia(id)).length>=2;
function desbloquearGuias(ids,abrir=true){
  const n=(ids||[]).filter(id=>GUIAS[id]); if(!n.length) return false;
  try{localStorage.setItem("ns2-guias",JSON.stringify([...new Set([...guiasMias(),...n])]))}catch(e){}
  if(abrir){ if(vista==="venta"){venta=null;vista="inicio"} pintar(); hojaGuias(n); }
  toast(n.length>1?(GT.toast_pack||GT.toast||""):(GT.toast||"")); return true;
}
function hojaGuias(ids){  /* hoja con el boton al PDF de cada guia abierta */
  const v=V(), uno=ids.length===1;
  hoja(`<div class="agarre"></div><h2 class="h2" style="font-size:1.5rem">${esc(uno?GUIAS[ids[0]].tit:(GT.pack_tit||""))}</h2>
    <p class="lead">${esc(GT.abierta_txt||"")}</p>
    ${ids.map(id=>`<a class="btn ${uno?"btn-oro":"btn-linea"}" href="${esc(GUIAS[id].pdf)}" target="_blank" rel="noopener" data-pdf="${esc(id)}">${esc(uno?(GT.pdf_btn||"PDF"):GUIAS[id].tit)}</a>`).join("")}
    <button class="btn btn-texto" id="g-cerrar">${esc(v?v.volver:U().volver)}</button>`,true);
  const c=document.getElementById("g-cerrar"); if(c) c.onclick=cerrarHoja;
  document.querySelectorAll("[data-pdf]").forEach(a=>a.addEventListener("click",()=>medir("abrir_pdf",a.dataset.pdf,"hoja")));
}
const offG = t=>t.off?`<span class="v-off">${fmt(U().off_badge,{n:t.off})}</span>`:"";
function guiaHTML(id){
  const g=GUIAS[id], v=V(), c=C(), mia=guiaMia(id);
  const precio=mia?`<span class="md-chips"><span class="chip-ok">${esc(c?c.abierto:"")}</span></span>`:
    g.pago?`<span class="v-precio">${g.tachado?`<s>${esc(g.tachado)}</s>`:""}<span class="ahora">${esc(g.precio)}</span>${offG(g)}</span>`:
    g.precio?`<span class="v-precio">${g.tachado?`<s>${esc(g.tachado)}</s>`:""}<span class="ahora">${esc(g.precio)}</span><span class="chip-prop">${esc(v.precio_propuesto)}</span></span>`:`<span class="v-precio"><span class="chip-prop">${esc(v.precio_propuesto)}: —</span></span>`;
  return `<button class="vitrina" data-guia="${esc(id)}" aria-label="${esc(g.tit)}">
    <div class="v-guia">${g.img?`<img src="${g.img}" alt="" loading="lazy">`:`<span class="ph">${esc(g.tit)}</span>`}${mia?"":`<span class="sello-c">${SVG.candado}</span>`}</div>
    <span class="v-info"><span class="eyebrow">${esc(v.guia)}</span><b>${esc(g.tit)}</b>${g.gancho?`<span class="lema">${esc(g.gancho)}</span>`:""}
    ${precio}<span class="v-cta">${mia?esc(c?c.abrir:""):SVG.candado+esc(ctaGuia(g))}</span></span></button>`;
}
function packHTML(){
  const ids=GPACK.ids.filter(id=>GUIAS[id]);
  return `<button class="vitrina combo" data-guia="pack" aria-label="${esc(GT.pack_tit)} · ${esc(GPACK.precio)}">
    <div class="v-guia">${GPACK.img?`<img src="${GPACK.img}" alt="" loading="lazy">`:`<span class="ph">${esc(GT.pack_tit)}</span>`}${GPACK.off?`<span class="v-off" style="position:absolute;z-index:3;left:12px;top:12px">${fmt(U().off_badge,{n:GPACK.off})}</span>`:""}<span class="sello-c">${SVG.candado}</span></div>
    <span class="v-info"><span class="eyebrow">${esc(V().guia)} · ${ids.length}</span><b>${esc(GT.pack_tit)}</b><span class="lema">${esc(GT.pack_sub||"")}</span>
    <span class="v-precio"><s>${esc(GPACK.tachado)}</s><span class="ahora">${esc(GPACK.precio)}</span></span><span class="v-cta">${SVG.candado}${esc(GT.pack_cta||ctaGuia(null))}</span></span></button>`;
}
function guiasHTML(){
  const v=V(), ids=Object.keys(GUIAS); if(!v||!ids.length) return "";
  const orden=ids.filter(id=>!guiaMia(id)).concat(ids.filter(guiaMia));  /* lo bloqueado primero, lo abierto al final */
  return `<div class="seccion" style="gap:10px" id="guias"><h2 class="h2" style="font-size:1.35rem">${esc(v.guias_tit)}</h2><p class="lead" style="margin-top:-6px">${esc(v.guias_sub)}</p>
    <div class="guias-fila">${packVivo()?packHTML():""}${orden.map(guiaHTML).join("")}</div></div>`;
}

/* ---------- sonido, vibracion, pantalla encendida ---------- */
let actx=null, wake=null;
function campana(){
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;
    [523.25,783.99,1046.5].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.12,t+i*.12+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.12+1.6);
      o.connect(g).connect(actx.destination);o.start(t+i*.12);o.stop(t+i*.12+1.7)});}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}
}
async function mantenerPantalla(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>wake=null)}}catch(e){}}

/* ---------- nombres y turnos ---------- */
const nombres = ()=>[cfg.n1.trim()||U().nombre1_def, cfg.n2.trim()||U().nombre2_def];
const inicial = n=>esc((n||"?").trim().charAt(0).toUpperCase());
function lineaTurno(id,turno){
  const q=(EST.meta[id]||{}).q||"D", [a,b]=turno===0?nombres():nombres().reverse();
  if(q==="D") return `<div class="turno"><span class="avatar">${inicial(nombres()[0])}</span><span class="avatar par">${inicial(nombres()[1])}</span><b>${esc(U().turno_dos)}</b></div>`;
  const txt = q==="T"? fmt(U().turno_turnos,{a,b}) : fmt(U().turno_uno,{a});
  return `<div class="turno"><span class="avatar">${inicial(a)}</span><b>${txt}</b></div>`;
}

/* ---------- la carta ---------- */
function dorso(){return `<div class="cara dorso"><div class="grano"></div><div class="marco"></div>
  <div class="marca-d dorado">${esc(D().marca)}</div><div class="medallon"><b class="dorado">${esc(D().mono)}</b></div>
  <div class="leyenda">18+</div></div>`}

function frente(id,papel,numero){
  const c=D().cartas[id]||{}, m=EST.meta[id]||{}, et=D().etapas[ETAPA_DE[id]]||{};
  const rom=ROM[(numero||1)-1]||"";
  let extra="";
  if(m.il!=null) extra+=`<div class="f-ilus"><img src="${ILUS[m.il]}" alt=""></div>`;
  let pie="";
  if(m.pl!=null){
    const pips=v=>`<div class="pips">${[1,2,3,4].map(k=>`<i class="${k<=v?"on":""}"></i>`).join("")}</div>`;
    pie=`<div class="f-meta"><div><span>${esc(U().placer)}</span>${pips(m.pl)}</div><div><span>${esc(U().dificultad)}</span>${pips(m.df)}</div></div>`;
  } else if(m.fl){
    pie=`<div class="llamas" aria-label="${esc(U().intensidad)} ${m.fl}/4">${[1,2,3,4].map(k=>SVG.llama.replace("<svg",`<svg class="${k<=m.fl?"":"off"}"`)).join("")}</div>`;
  }
  const timer=m.s?`<button class="timer" data-timer="${m.s}">${SVG.reloj}<span>${fmt(U().timer_iniciar,{t:mmss(m.s)})}</span></button>`:"";
  return `<div class="cara frente papel-${papel}"><div class="grano"></div><div class="marco"></div>
    <div class="indice ar"><b>${rom}</b>${SVG.rombo}</div><div class="indice ab"><b>${rom}</b>${SVG.rombo}</div>
    <div class="f-etapa">${esc(et.nombre)}</div>
    <div class="f-orn"><i></i>${SVG.rombo}<i></i></div>
    <div class="f-cuerpo">${extra}<h2 class="f-tit">${esc(c.t)}</h2><p class="f-txt">${esc(c.b)}</p>${c.n?`<p class="f-nota">${esc(c.n)}</p>`:""}
    ${pie}<div>${timer}</div></div></div>`;
}
function frenteExtra(mz,i){
  const x=EXTRAS[mz], c=x.cartas[i], papel=PAPEL_EXTRA[mz]||"noche", rom=String(i+1);
  const br=t=>esc(t).split("|").join("<br>");
  let h="";
  if(c.c) h+=`<p class="f-nota" style="margin-bottom:-1cqi">${esc(c.c)}</p>`;
  h+=`<h2 class="f-tit">${br(c.t)}</h2>`;
  if(c.q) h+=`<p class="f-txt it" style="font-family:var(--display);font-size:calc(5cqi * var(--esc,1))">«${esc(c.q)}»</p>`;
  (c.p||[]).forEach(t=>h+=`<p class="f-txt">${esc(t)}</p>`);
  if(c.d) h+=`<div class="f-orn" style="margin:0"><i></i>${SVG.rombo}<i></i></div><p class="f-txt" style="font-weight:500">${esc(c.d)}</p>`;
  if(c.lab) h+=`<div><span class="f-etapa" style="display:block;margin-bottom:1.5cqi">${esc(c.lab)}</span><p class="f-txt">${esc(c.lt)}</p></div>`;
  if(c.i) h+=`<p class="f-nota">${esc(c.i)}</p>`;
  return `<div class="cara frente papel-${papel}"><div class="grano"></div><div class="marco"></div>
    <div class="indice ar"><b>${rom}</b>${SVG.rombo}</div><div class="indice ab"><b>${rom}</b>${SVG.rombo}</div>
    <div class="f-etapa">${esc(x.tit)}</div><div class="f-orn"><i></i>${SVG.rombo}<i></i></div>
    <div class="f-cuerpo">${h}</div></div>`;
}
function cartaHTML(id,numero,vuelta,clase){
  if(String(id).startsWith("x:")){ const [,mz,i]=id.split(":");
    return `<div class="carta-wrap"><div class="carta ${vuelta?"vuelta":""} ${clase||""}" id="carta" role="button" tabindex="0" aria-label="${esc(U().toca)}">
    <div class="pila p2"></div><div class="pila"></div>${dorso()}${frenteExtra(mz,+i)}</div></div>`; }
  const papel=(ETAPAS[IDX[ETAPA_DE[id]]]||{}).papel||"marfil";
  return `<div class="carta-wrap"><div class="carta ${vuelta?"vuelta":""} ${clase||""}" id="carta" role="button" tabindex="0" aria-label="${esc(U().toca)}">
    <div class="pila p2"></div><div class="pila"></div>${dorso()}${frente(id,papel,numero)}</div></div>`;
}

/* ---------- noche guiada: armado de colas ---------- */
function candidatas(etId){
  const fuera=new Set(cfg.afuera);
  return ETAPAS[IDX[etId]].cartas.filter(id=>{const m=EST.meta[id]||{};return !m.libre&&!(m.tags||[]).some(t=>fuera.has(t))});
}
/* v8: noches que no se repiten. "hist" = cartas jugadas en noches anteriores (en este telefono); cada noche usa primero las nunca jugadas */
const hist = ()=>store.get("hist",[]);
function marcarVista(id){ if(String(id).startsWith("x:")) return; const h=hist(); if(!h.includes(id)){h.push(id);store.set("hist",h)} }
const favs = ()=>store.get("favs",[]).filter(id=>ETAPA_DE[id]||String(id).startsWith("x:"));
function favBtn(id){ const on=favs().includes(id), u=U();
  return `<button class="fav ${on?"on":""}" data-fav="${esc(id)}" aria-pressed="${on}" aria-label="${esc(on?u.fav_no:u.fav_si)}" title="${esc(on?u.fav_no:u.fav_si)}"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg></button>`; }
function armarCola(etId,cuantas){
  const orden=ETAPAS[IDX[etId]].cartas, jugadas=new Set(noche.jugadas);
  let pool=candidatas(etId).filter(id=>!jugadas.has(id));
  if(etId==="cierre"){
    const z=candidatas("cierre");
    if(!EST.por_etapa_cierre) return z;  /* v8: el cierre tambien se elige (z01 primero, z04 ultima) */
  }
  const ini=pool.filter(id=>EST.meta[id].fijo==="inicio"), fin=pool.filter(id=>EST.meta[id].fijo==="fin");
  const resto=pool.filter(id=>!EST.meta[id].fijo);
  const n=Math.max(0,cuantas-ini.length-fin.length), h=new Set(hist());
  const elegidas=[...mezclar(resto.filter(id=>!h.has(id))),...mezclar(resto.filter(id=>h.has(id)))].slice(0,n).sort((a,b)=>orden.indexOf(a)-orden.indexOf(b));
  let cola=[...ini,...elegidas,...fin];
  if(cola.length>cuantas) cola=[...ini,...elegidas].slice(0,cuantas-fin.length).concat(fin);
  return cola;
}
const cuantasPara = etId => etId==="posiciones"?EST.por_etapa_posiciones[cfg.tiempo]:etId==="cierre"&&EST.por_etapa_cierre?EST.por_etapa_cierre[cfg.tiempo]:EST.por_etapa[cfg.tiempo];
function entrarEtapa(etIdx){
  noche.etapa=etIdx; noche.cola=armarCola(ETAPAS[etIdx].id,cuantasPara(ETAPAS[etIdx].id)); noche.i=0; noche.vuelta=false;
  if(!noche.cola.length){ siguienteEtapa(); return; }
  noche.max=Math.max(noche.max||0,etIdx); guardarNoche(); ir("etapa");
}
function siguienteEtapa(){
  const cierre=IDX.cierre;
  if(noche.etapa>=cierre){ ir("fin"); return; }
  entrarEtapa(Math.min(noche.etapa+1,cierre));
}
function guardarNoche(){store.set("noche",noche)}
function empezarNoche(){
  noche={etapa:0,cola:[],i:0,jugadas:[],turno:0,max:0,vuelta:false,num:noches()+1};
  entrarEtapa(0);
}
function cartaHecha(pasada){
  const id=noche.cola[noche.i];
  if(!pasada){ noche.jugadas.push(id); marcarVista(id); const q=(EST.meta[id]||{}).q; if(q==="A"||q==="T") noche.turno=1-noche.turno; }
  else {
    const usados=new Set([...noche.jugadas,...noche.cola]);
    const alt=candidatas(ETAPAS[noche.etapa].id).filter(x=>!usados.has(x)&&!EST.meta[x].fijo);
    noche.jugadas.push(id);
    if(alt.length){ noche.cola.splice(noche.i+1,0,mezclar(alt)[0]); }
    toast(U().pasada);
  }
  noche.i++; noche.vuelta=false; guardarNoche();
  if(noche.i>=noche.cola.length){
    if(ETAPAS[noche.etapa].id==="cierre"){ ir("fin"); return; }
    siguienteEtapa(); return;  /* v8: sin hoja de check-in entre etapas (quejas 24-26/11): pasa sola al capitulo siguiente */
  }
  animarCambio();
}

/* ---------- vistas ---------- */
function ir(v){
  if(v==="fin"&&noche&&!noche.contada){noche.contada=true;guardarNoche();store.set("noches",noches()+1)}  /* cuenta noches para la oferta del momento */
  vista=v;pintar()
}
function barraIdioma(){
  if(Object.keys(DATA).length<2) return "<span></span>";
  const op=Object.keys(DATA).map(k=>`<option value="${k}"${k===L?" selected":""}>${k.toUpperCase()}</option>`).join("");
  return `<label class="pill"><span class="sr" hidden>${esc(U().idioma)}</span><select id="idioma" aria-label="${esc(U().idioma)}">${op}</select></label>`;
}
function legacyInicio(){
  if(C()&&V()) return vInicio3();
  const hay=noche&&vista==="inicio"&&noche.jugadas&&noche.jugadas.length&&noche.etapa<IDX.cierre;
  const muestra=["h01","m2-12","m3-17"];
  const v=V(), p=P();
  return `${TIENDA.aviso?`<div class="aviso-piloto">${esc(TIENDA.aviso)}</div>`:""}<div class="barra"><span></span>${barraIdioma()}</div>
  <div class="hero"><div class="abanico">
    <div class="carta">${frente(muestra[0],"marfil",1).replace('class="cara frente','class="cara frente')}</div>
    <div class="carta">${frente(muestra[1],"vino",12)}</div>
    <div class="carta">${dorso()}</div></div></div>
  <div class="marca-h"><div class="sello"><i></i>${esc(U().juego)}<i></i></div>
    <h1 class="h1 dorado">${esc(D().marca)}</h1><p class="lead it" style="font-size:1.15rem">${esc(U().portada_lema)}</p></div>
  <div class="pie">
    ${hay?`<button class="btn btn-oro btn-col" id="seguir"><span>${esc(U().seguir_noche)}</span><span class="sub">${esc(D().etapas[ETAPAS[noche.etapa].id].nombre)}</span></button>`:""}
    <button class="btn ${hay?"btn-linea":"btn-oro"} btn-col" id="empezar"><span>${esc(U().empezar)}</span><span class="sub">${esc(U().empezar_sub)}</span></button>
    ${v?GRATIS.map(id=>`<button class="btn btn-linea btn-col" data-xmazo="${id}" style="border-color:rgba(216,182,112,.55)"><span style="display:flex;align-items:center;gap:8px">${SVG.regalo.replace("<svg",'<svg style="width:18px;height:18px;color:var(--oro)"')}${esc(EXTRAS[id].tit)}</span><span class="sub">${esc(v.gratis)} · ${fmt(U().n_cartas,{n:EXTRAS[id].cartas.length})}</span></button>`).join(""):""}
    ${estanteHTML(U().up_tit,U().up_sub)}
    ${guiasHTML()}
    ${juegaHTML()}
    ${pdfBtn()}
    ${sorpresaBtn()}
    <button class="btn btn-linea" id="ir-mazos">${esc(U().libre)}</button>
    ${p&&!instalada()?`<button class="btn btn-texto" id="ir-instalar">${SVG.instalar}<span>${esc(p.boton)}</span></button>`:""}
    ${imprimirChico()}
    <button class="btn btn-texto" id="ir-reglas">${esc(U().como)}</button>
  </div>`;
}
/* 13/11 (dueno): boton visible para bajar el PDF del juego en el idioma de la tienda (Drive publico, regla 27). TIENDA.pdf={url,txt} */
/* v8: boton GRANDE "Descargar para imprimir" en portada y final. Con TIENDA.pdf.url baja el PDF; sin url arma el imprimible de la app */
function pdfBtn(){ const x=TIENDA&&TIENDA.pdf, u=U(), n=ETAPAS.reduce((a,e)=>a+e.cartas.length,0);
  const dentro=`<span class="pdf-ic">${SVG.imprimir}</span><span class="pdf-tx"><b>${esc(u.pdf_btn)}</b><small>${fmt(u.pdf_sub,{n})}</small></span>`;
  if(x&&x.url) return `<a class="btn btn-pdf" id="pdf-juego" href="${esc(x.url)}" target="_blank" rel="noopener" download>${dentro}</a>`;
  return `<button class="btn btn-pdf" id="pdf-app">${dentro}</button>`; }
const imprimirChico = ()=>TIENDA&&TIENDA.pdf&&TIENDA.pdf.url?`<button class="btn btn-texto" id="ir-imprimir">${SVG.imprimir}<span>${esc(U().imprimir)}</span></button>`:"";
function juegaHTML(){ const u=U(); return `<div class="juega"><p><span>1</span>${esc(u.juega_1)}</p><p><span>2</span>${esc(u.juega_2)}</p><p><span>3</span>${esc(u.juega_3)}</p></div>`; }
const sorpresaBtn = ()=>`<button class="btn btn-linea btn-col" id="sorpresa"><span>${esc(U().sorpresa)}</span><span class="sub">${esc(U().sorpresa_sub)}</span></button>`;
function vPreparar(){
  const u=U(), barra=`<div class="barra"><button class="icono" id="p-atras" aria-label="${esc(u.atras)}">${SVG.atras}</button>
    <div class="eyebrow">${fmt(u.paso,{n:paso})}</div><span style="width:44px"></span></div>
    <div class="pasos">${[1,2,3,4].map(k=>`<i class="${k<=paso?"on":""}"></i>`).join("")}</div>`;
  let cuerpo="";
  if(paso===1) cuerpo=`<h2 class="h2">${esc(u.nombres_tit)}</h2><p class="lead">${esc(u.nombres_sub)}</p>
    <div class="campo"><label for="n1">I</label><input id="n1" maxlength="18" autocomplete="off" placeholder="${esc(u.nombre1_ph)}" value="${esc(cfg.n1)}"></div>
    <div class="y">&amp;</div>
    <div class="campo"><label for="n2">II</label><input id="n2" maxlength="18" autocomplete="off" placeholder="${esc(u.nombre2_ph)}" value="${esc(cfg.n2)}"></div>`;
  if(paso===2){
    const t=["corto","hora","noche"];
    cuerpo=`<h2 class="h2">${esc(u.noche_tit)}</h2>
    <div class="subt">${esc(u.tiempo_tit)}</div>
    <div class="segmentos" role="radiogroup">${u.tiempos.map((x,i)=>`<button class="segmento" role="radio" aria-checked="${cfg.tiempo===t[i]}" data-tiempo="${t[i]}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></button>`).join("")}</div>
    <div class="subt" style="margin-top:10px">${esc(u.afuera_tit)}</div>
    <p class="lead" style="font-size:.9rem;margin-top:-4px">${esc(u.afuera_sub)}</p>
    <div class="chips">${Object.entries(u.afuera).map(([k,v])=>`<button class="chip tachado" aria-pressed="${cfg.afuera.includes(k)}" data-afuera="${k}">${esc(v)}</button>`).join("")}</div>`;
  }
  if(paso===3) cuerpo=`<h2 class="h2">${esc(u.ambiente_tit)}</h2><p class="lead">${esc(u.ambiente_sub)}</p>
    <div class="opciones">${u.ambiente.map((x,i)=>`<button class="opcion" role="checkbox" aria-checked="${cfg.amb.includes(i)}" data-amb="${i}"><span class="tick">${SVG.tick}</span><b>${esc(x)}</b></button>`).join("")}</div>`;
  if(paso===4) cuerpo=`<h2 class="h2">${esc(u.pacto_tit)}</h2>
    <div class="reglas-l">${u.pacto.map(x=>`<p><span>${esc(x)}</span></p>`).join("")}</div>
    <div class="subt" style="margin-top:8px">${esc(u.palabra_tit)}</div>
    <p class="lead" style="font-size:.9rem;margin-top:-4px">${esc(u.palabra_sub)}</p>
    <div class="chips">${u.palabras.map(p=>`<button class="chip" aria-pressed="${cfg.palabra===p}" data-palabra="${esc(p)}">${esc(p)}</button>`).join("")}</div>
    <div class="campo"><input id="palabra-otra" maxlength="20" autocomplete="off" placeholder="${esc(u.palabra_ph)}" value="${esc(u.palabras.includes(cfg.palabra)?"":cfg.palabra)}" style="font-size:1.2rem"></div>`;
  const listo=paso===4;
  return barra+`<div class="vista" style="gap:18px">${cuerpo}</div>
    <div class="pie"><button class="btn btn-oro" id="p-sig"${listo&&!cfg.palabra?" disabled":""}>${esc(listo?u.pacto_ok:u.siguiente)}</button></div>`;
}
function vEtapa(){
  const et=ETAPAS[noche.etapa], t=D().etapas[et.id], u=U(), total=ETAPAS.length;
  return `<div class="barra"><button class="icono" id="salir" aria-label="${esc(u.salir)}">${SVG.cerrar}</button>
    ${cfg.palabra?`<span class="palabra-chip">${fmt(u.recordatorio,{p:cfg.palabra})}</span>`:"<span></span>"}</div>
  <div class="termo">${ETAPAS.map((e,i)=>`<i class="${i<=noche.etapa?"on":""}" style="--c:${COLOR_PAPEL[e.papel]}"></i>`).join("")}</div>
  <div class="capitulo">${noche.num?`<div class="noche-n">${fmt(u.noche_n,{n:noche.num})}</div>`:""}<div class="num">${fmt(u.etapa_de,{n:noche.etapa+1,total})}</div>
    <h1 class="h1 dorado">${esc(t.nombre)}</h1><p class="lead it" style="font-size:1.2rem;color:var(--tinta)">${esc(t.sub)}</p>
    <p class="lead">${esc(t.intro)}</p><div class="eyebrow" style="margin-top:6px">${fmt(u.cartas_etapa,{n:noche.cola.length})}</div></div>
  <div class="pie"><button class="btn btn-oro" id="arrancar">${esc(u.empezar_etapa)}</button></div>`;
}
function vJuego(){
  const u=U(), et=ETAPAS[noche.etapa], id=noche.cola[Math.min(noche.i,noche.cola.length-1)];
  const pos=et.cartas.indexOf(id)+1;
  return `<div class="barra"><button class="icono" id="salir" aria-label="${esc(u.salir)}">${SVG.cerrar}</button>
    <div class="centro"><div class="eyebrow">${esc(D().etapas[et.id].nombre)}</div>
      <div class="progreso">${noche.cola.map((_,k)=>`<i class="${k<=noche.i?"on":""}"></i>`).join("")}</div></div>
    ${cfg.palabra?`<span class="palabra-chip" title="${esc(fmt(u.recordatorio,{p:cfg.palabra}))}">${esc(cfg.palabra)}</span>`:"<span style='width:44px'></span>"}</div>
  ${lineaTurno(id,noche.turno)}
  ${cartaHTML(id,pos,noche.vuelta,"llega")}
  <div class="toca" id="toca">${noche.vuelta?"":esc(u.toca)}</div>
  <div class="acciones"><button class="btn btn-linea" id="pasar">${esc(u.pasar)}</button><button class="btn btn-oro" id="hecho">${esc(u.hecho)}</button></div>
  <div class="ctrl"><button id="c-otra">${SVG.otra}<span>${esc(u.ctrl_otra)}</span></button>${noche.etapa>0&&et.id!=="cierre"?`<button id="c-bajar">${SVG.abajo}<span>${esc(u.ctrl_bajar)}</span></button>`:""}${favBtn(id)}${et.id!=="cierre"?`<button id="c-terminar">${SVG.luna}<span>${esc(u.ctrl_terminar)}</span></button>`:""}</div>`;
}
function vFin(){
  const u=U(), hasta=D().etapas[ETAPAS[Math.min(noche.max||0,IDX.cierre-1)].id].nombre;
  return `<div class="barra"><span></span>${barraIdioma()}</div>
  <div class="capitulo"><div class="medallon" style="position:relative;left:auto;top:auto;transform:none;width:120px;height:120px;--x:1">
    <b class="dorado" style="font-size:3rem">${esc(D().mono)}</b></div>
    ${noche.num?`<div class="noche-n">${fmt(u.noche_n,{n:noche.num})}</div>`:""}<h1 class="h1 dorado">${esc(u.fin_tit)}</h1>
    <p class="lead">${fmt(u.fin_sub,{n:noche.jugadas.length,etapa:hasta})}</p>
    <p class="lead it" style="font-size:1.15rem;color:var(--tinta)">${esc(u.fin_frase)}</p></div>
  ${(()=>{const v=V(), x=v&&ofertaDelMomento(); if(!v) return estanteHTML(u.fin_upsell_tit,""); if(!x) return "";
    return `<div class="seccion" style="gap:10px"><h2 class="h2" style="font-size:1.35rem">${esc(v.momento_tit)}</h2>${ofertaUnaHTML(x)}
      ${bloqueados().length>1||(x!=="combo"&&comboVivo())?`<button class="btn btn-texto" id="ir-mazos">${esc(v.ver_todos)}</button>`:""}</div>`})()}
  ${C()?resenasHTML():""}
  <div class="pie"><button class="btn btn-oro" id="otra-noche">${esc(u.otra_noche)}</button>${pdfBtn()}<button class="btn btn-texto" id="a-inicio">${esc(u.inicio)}</button></div>`;
}
function favsFila(){ const f=favs().filter(id=>ETAPA_DE[id]), u=U(); if(!f.length) return "";
  return `<button class="favs-fila" id="ir-favs"><span class="fav on" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg></span><span><b>${esc(u.favs_tit)}</b><small>${esc(u.favs_sub)} · ${fmt(u.n_cartas,{n:f.length})}</small></span></button>`; }
function legacyMazos(){
  if(C()&&V()) return vMazos3();
  const u=U(), des=desbloqueados();
  const mini=(id,papel,nombre,n,bloq)=>`<button class="mini" ${bloq?`data-extra="${id}"`:`data-mazo="${id}"`}>
    <div class="carta"><div class="cara frente papel-${papel}" style="transform:none"><div class="grano"></div><div class="marco"></div>
      <div class="lomo"><em>${esc(D().mono)}</em></div>${bloq?`<span class="candado">${SVG.candado}</span>`:""}</div></div>
    <b>${esc(nombre)}</b><small>${bloq?esc(u.bloqueado):fmt(u.n_cartas,{n})}</small></button>`;
  return `<div class="barra"><button class="icono" id="a-inicio" aria-label="${esc(u.volver)}">${SVG.atras}</button>${barraIdioma()}</div>
  ${estanteHTML(u.up_tit,u.up_sub)}
  ${favsFila()}
  <div class="seccion"><h1 class="h2">${esc(u.mazos_tit)}</h1><p class="lead">${esc(u.mazos_sub)}</p>
    <div class="grilla">${ETAPAS.map(e=>mini(e.id,e.papel,D().etapas[e.id].nombre,e.cartas.length,false)).join("")}</div></div>
  ${(()=>{const v=V(), lista=Object.keys(EXTRAS).filter(id=>desbloqueados().includes(id)), bq=v?bloqueados():[];
    if(!lista.length&&!bq.length) return "";
    const abierto=id=>{let h=mini(id,PAPEL_EXTRA[id],EXTRAS[id].tit,EXTRAS[id].cartas.length,false).replace('data-mazo="'+id+'"','data-xmazo="'+id+'"');
      if(v&&GRATIS.includes(id)) h=h.replace(/<small>[^<]*<\/small>/,`<small class="regalo">${esc(v.gratis)} · ${fmt(u.n_cartas,{n:EXTRAS[id].cartas.length})}</small>`); return h};
    const cerrado=id=>mini(id,PAPEL_EXTRA[id],EXTRAS[id].tit,EXTRAS[id].cartas.length,true).replace('<span class="candado">',`<span class="nuevo">${esc(v.nuevo)}</span><span class="candado">`)
      .replace(/<small>[^<]*<\/small>/,`<small>${esc(TIENDA.mazos[id].precio)}</small>`);
    return `<div class="seccion" style="margin-top:14px"><h2 class="h2" style="font-size:1.4rem">${esc(u.extras_tit)}</h2>
    <div class="grilla">${lista.map(abierto).join("")}${bq.map(cerrado).join("")}</div></div>`})()}`;
}
function vLibre(){
  const u=U(), id=libre.cola[libre.i], et=ETAPAS[IDX[libre.etapa]]||{cartas:[]};
  const nombre=libre.tit||(libre.extra?EXTRAS[libre.extra].tit:D().etapas[et.id].nombre);
  const num=libre.extra?0:String(id).startsWith("x:")?0:(ETAPAS[IDX[ETAPA_DE[id]]]||{cartas:[]}).cartas.indexOf(id)+1;
  return `<div class="barra"><button class="icono" id="a-mazos" aria-label="${esc(u.volver)}">${SVG.atras}</button>
    <div class="centro"><div class="eyebrow">${esc(nombre)}</div><div class="eyebrow" style="letter-spacing:.14em;color:var(--tinta-3)">${fmt(u.carta_de,{n:libre.i+1,total:libre.cola.length})}</div></div>
    <button class="icono" id="l-mezclar" aria-label="${esc(u.mezclar)}">${SVG.mezclar}</button></div>
  ${cartaHTML(id,num,libre.vuelta,"llega")}
  <div class="toca" id="toca">${libre.vuelta?"":esc(u.toca)}</div>
  <div class="acciones"><button class="btn btn-linea" id="l-ant"${libre.i===0?" disabled":""}>${esc(u.anterior)}</button><button class="btn btn-oro" id="l-sig">${esc(u.siguiente)}</button></div>
  ${String(id).startsWith("x:")?"":`<div class="ctrl">${favBtn(id)}</div>`}`;
}
function vReglas(){
  const u=U();
  const html=u.reglas.map(([k,v])=>k==="h"?`<h3>${esc(v)}</h3>`:k==="n"?`<div class="n">${esc(v)}</div>`:`<p>${esc(v)}</p>`).join("");
  return `<div class="barra"><button class="icono" id="a-inicio" aria-label="${esc(u.volver)}">${SVG.atras}</button>${barraIdioma()}</div>
  <h1 class="h2">${esc(u.como)}</h1><div class="texto-largo">${html}${P()?`<button class="btn btn-linea" id="ir-instalar" style="margin-top:10px">${SVG.instalar}<span>${esc(P().boton)}</span></button>`:`<p class="instalar">${esc(u.instalar)}</p>`}</div>`;
}

/* ---------- v3: pagina de venta propia de cada mazo (y del combo) ---------- */
/* ---------- v3: marco de la pagina de venta (movil: una columna + barra fija; escritorio: 2 columnas con compra fija) ---------- */
function ventaMarco(eyebrow,izq,der,compra,barra){
  return `${TIENDA.aviso?`<div class="aviso-piloto">${esc(TIENDA.aviso)}</div>`:""}
  <div class="barra"><button class="icono" id="vt-volver" aria-label="${esc(V().volver)}">${SVG.atras}</button>
    <div class="vt-top"><span class="eyebrow">${eyebrow}</span><span class="chip-nuevo">${esc(V().nuevo)}</span></div><span style="width:44px"></span></div>
  <div class="vista venta"><div class="vt-grid"><aside class="vt-izq">${izq}<div class="vt-compra">${compra}</div></aside><div class="vt-der">${der}</div></div></div>
  <div class="vt-barra"><div class="in">${barra}</div></div>`;
}
/* CTA de la guia: el del copy si es indirecto (nunca comprar/acceder); si no, el generico del idioma */
const ctaGuia=g=>(g&&g.cta&&!/compr|acced|acceso|buy|purchase|vásárl|megvesz|megvás/i.test(g.cta))?g.cta:((C()&&C().cta_guia)||V().guia);
function packGuia(){  /* el pack se muestra con la misma pagina de venta que una guia */
  const ids=GPACK.ids.filter(id=>GUIAS[id]);
  return {tit:GT.pack_tit, gancho:GT.pack_gancho||GT.pack_sub||"", dato:GT.pack_dato||"", dolores:[], trae:ids.map(id=>GUIAS[id].tit+(GUIAS[id].gancho?" · "+GUIAS[id].gancho:"")),
    muestra:[], para:"", garantia:(GUIAS[ids[0]]||{}).garantia||"", faq:(GUIAS[ids[0]]||{}).faq||[], cta:GT.pack_cta, img:GPACK.img,
    pago:GPACK.pago, precio:GPACK.precio, tachado:GPACK.tachado, off:GPACK.off, llave:GPACK.llave};
}
function vVentaGuia(){
  const v=V(), id=venta.id.slice(2), g=id==="pack"?packGuia():GUIAS[id];
  const li=(l,ic)=>`<ul class="vt-lista${ic==="equis"?" dolor":""}">${l.map(x=>`<li>${SVG[ic]}<span>${esc(x)}</span></li>`).join("")}</ul>`;
  const dato=Array.isArray(g.dato)?g.dato:(g.dato?["",g.dato]:null);
  const precio=`<span class="v-precio">${g.tachado?`<s>${esc(g.tachado)}</s>`:""}<span class="ahora">${esc(g.precio||"—")}</span>${g.pago?offG(g):""}</span>`;
  const boton=g.pago?`<a class="btn btn-oro x-pagar" href="${esc(pagoURL(g.pago,g.llave||id))}" rel="noopener">${esc(id==="pack"?(g.cta||ctaGuia(null)):ctaGuia(g))}</a>`
    :`<a class="btn btn-oro x-pagar" href="#" aria-disabled="true">${esc(ctaGuia(g))}</a>`;
  const nota=g.pago?`<p class="vt-email">${esc(v.mismo_email)}</p><p class="lead" style="font-size:.8rem">${esc(GT.pago_seguro||U().pago_seguro)}</p>`
    :`<p class="lead"><span class="chip-prop">${esc(v.precio_propuesto)}</span> ${esc(v.sin_link)}</p>`;
  const izq=`<div class="vt-hero"><div class="v-guia">${g.img?`<img src="${g.img}" alt="">`:`<span class="ph">${esc(g.tit)}</span>`}</div></div>
    <div class="vt-cab"><h1 class="h1 dorado">${esc(g.tit)}</h1>${g.gancho?`<p class="lead it" style="font-size:1.15rem;color:var(--tinta)">${esc(g.gancho)}</p>`:""}</div>`;
  const der=`${dato?`<div class="vt-dato" style="${dato[0]?"":"grid-template-columns:1fr"}">${dato[0]?`<b class="dorado">${esc(dato[0])}</b>`:""}<span>${esc(dato[1])}</span></div>`:""}
    ${g.dolores.length?`<div class="vt-sec"><h2>${esc(v.les_pasa)}</h2>${li(g.dolores,"equis")}</div>`:""}
    ${g.trae.length?`<div class="vt-sec"><h2>${esc(v.trae_tit)}</h2>${li(g.trae,"ok")}</div>`:""}
    ${g.muestra.length?`<div class="vt-sec"><h2>${esc(v.muestra_tit)}</h2><div class="vt-muestra-g">${g.muestra.map((x,k)=>`<blockquote class="${k?"tapada-g":""}">${esc(x)}</blockquote>`).join("")}</div></div>`:""}
    ${g.para?`<div class="vt-sec"><h2>${esc(v.para_quien_tit)}</h2><p class="lead" style="color:var(--tinta)">${esc(g.para)}</p></div>`:""}
    ${g.garantia?`<div class="vt-garantia"><span class="ic">${SVG.escudo}</span><span><b>${esc(GT.garantia_tit||v.garantia_tit)}</b><small>${esc(g.garantia)}</small></span></div>`:""}
    ${g.faq.length?`<div class="vt-sec vt-faq"><h2>${esc(v.faq_tit)}</h2>${g.faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`:""}`;
  const notaBarra=g.pago?`<p class="vt-email">${esc(v.mismo_email)}</p>`:nota;
  return ventaMarco(esc(v.guia),izq,der,precio+boton+nota,`<div class="vt-fila">${precio}${boton.replace('class="btn btn-oro x-pagar"','class="btn btn-oro x-pagar" id="x-pagar"')}</div>${notaBarra}`);
}
function vVenta(){
  if(String(venta.id).startsWith("g:")) return vVentaGuia();
  const v=V(), u=U(), c=C(), id=venta.id, esCombo=id==="combo", t=esCombo?COMBO:TIENDA.mazos[id];
  const ids=esCombo?COMBO.ids.filter(x=>EXTRAS[x]):[id], total=ids.reduce((a,x)=>a+EXTRAS[x].cartas.length,0);
  const o={n:esCombo?ids.length:total,total}, m=(v.mazos||{})[esCombo?"combo":id]||{};
  const tit=esCombo?fmt(u.combo_tit,{n:ids.length}):esc(EXTRAS[id].tit);
  const badge=t.off?`<span class="v-off">${fmt(u.off_badge,{n:t.off})}</span>`:"";
  let hero;
  if(esCombo) hero=`<div class="vt-hero"><div class="v-combo">${badge}${ids.slice(0,4).map(x=>EXTRAS[x].portada?`<img src="${EXTRAS[x].portada}" alt="">`:`<span class="mini-mazo">${esc(EXTRAS[x].tit)}</span>`).join("")}</div></div>`;
  else if(EXTRAS[id].portada) hero=`<div class="vt-hero"><img src="${EXTRAS[id].portada}" alt="">${badge}</div>`;
  else { const mm=muestra(id); hero=`<div class="vt-hero"><div class="v-abanico" style="--halo:${HALO[PAPEL_EXTRA[id]]||HALO.noche}">${badge}${mm.map((i,k)=>`<div class="carta vc${mm.length===3?k:1}" aria-hidden="true">${frenteExtra(id,i)}</div>`).join("")}</div></div>`; }
  /* adelanto: la primera carta entera, las otras tapadas a medias (se ve que existen, se leen al desbloquear) */
  const ad=esCombo?ids.map(x=>[x,Math.floor(EXTRAS[x].cartas.length/2)]):muestra(id).map(i=>[id,i]);
  const adelanto=ad.map(([x,i],k)=>`<div class="carta${k?" tapada":""}"><div class="pila"></div>${frenteExtra(x,i).replace('<div class="cara frente','<div style="transform:none" class="cara frente')}
    ${k?`<div class="tapa-txt">${SVG.candado}<span>${esc(v.tapada)}</span></div>`:""}</div>`).join("");
  const titulos=esCombo?"":(()=>{const cs=EXTRAS[id].cartas, k=Math.min(8,cs.length);return `<div class="vt-sec"><h2>${fmt(v.todo_tit,{n:cs.length})}</h2><div class="incluye">${cs.slice(0,k).map(z=>`<span>${esc(String(z.t).split("|").join(" "))}</span>`).join("")}${cs.length>k?`<span class="mas">${fmt(u.y_mas,{n:cs.length-k})}</span>`:""}</div></div>`})();
  const li=(l,ic)=>`<ul class="vt-lista${ic==="equis"?" dolor":""}">${l.map(x=>`<li>${SVG[ic]}<span>${fmt(x,o)}</span></li>`).join("")}</ul>`;
  const trae=(m.trae||[]).concat(esCombo?ids.map(x=>EXTRAS[x].tit+" · "+fmt(u.n_cartas,{n:EXTRAS[x].cartas.length})):[]).concat(v.trae_comun||[]);
  /* CTA indirecto (nunca "comprar"): "Abrir este mazo" / "Sumar los 4 a nuestras noches"; sin textos "casa", el de siempre */
  const txt=c?(esCombo?fmt(c.cta_combo,{n:ids.length}):esc(c.cta_mazo)):(esCombo?fmt(u.combo_btn,{n:ids.length,precio:t.precio}):fmt(u.desbloquear_btn,{precio:t.precio}));
  const href=esc(pagoURL(t.pago,id));
  const izq=`${hero}<div class="vt-cab"><h1 class="h1 dorado">${tit}</h1><p class="lead it" style="font-size:1.15rem;color:var(--tinta)">${esc(m.gancho||(esCombo?u.combo_sub:EXTRAS[id].lema))}</p></div>`;
  const der=`${m.dato?`<div class="vt-dato"><b class="dorado">${fmt(m.dato[0],o)}</b><span>${fmt(m.dato[1],o)}</span></div>`:""}
    ${(m.dolores||[]).length?`<div class="vt-sec"><h2>${esc(v.les_pasa)}</h2>${li(m.dolores,"equis")}</div>`:""}
    <div class="vt-sec"><h2>${esc(v.trae_tit)}</h2>${li(trae,"ok")}</div>
    <div class="vt-sec"><h2>${esc(v.muestra_tit)}</h2><div class="muestras">${adelanto}</div><div class="puntos">${ad.map((_,k)=>`<i class="${k?"":"on"}"></i>`).join("")}</div></div>
    ${titulos}
    <div class="vt-garantia"><span class="ic">${SVG.escudo}</span><span><b>${esc(v.garantia_tit)}</b><small>${esc(v.garantia_txt)} ${esc(u.pago_seguro)}</small></span></div>
    <div class="vt-sec vt-faq"><h2>${esc(v.faq_tit)}</h2>${(v.faq||[]).map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
    ${u.ya_compraste&&!esCombo?`<p class="ya-compraste">${esc(u.ya_compraste)}</p>`:""}
    <button class="btn btn-texto" id="x-tengo">${esc(u.ya_lo_tengo)}</button>
    <p class="lead" id="x-tengo-txt" style="font-size:.88rem" hidden>${esc(u.ya_lo_tengo_txt)}</p>`;
  const compra=`${precioHTML(t)}<a class="btn btn-oro x-pagar" href="${href}" rel="noopener">${txt}</a><p class="vt-email">${esc(v.mismo_email)}</p><p class="lead" style="font-size:.8rem">${esc(u.pago_seguro)}</p>`;
  return ventaMarco(`${esc(u.mazo_extra)} · ${fmt(u.n_cartas,{n:total})}`,izq,der,compra,
    `<div class="vt-fila">${precioHTML(t)}<a class="btn btn-oro x-pagar" id="x-pagar" href="${href}" rel="noopener">${txt}</a></div><p class="vt-email">${esc(v.mismo_email)}</p>`);
}

/* ---------- v3: bienvenida, portada con panel de coleccion (estilo Calistenia), mazos con descripcion, resenas ---------- */
const C = ()=>DATA[L].casa||null;
const totalCartas = ()=>ETAPAS.reduce((a,e)=>a+e.cartas.length,0);
function vBienvenida(){
  const c=C(), u=U(), g=GRATIS[0];
  const o={marca:D().marca,cartas:totalCartas(),etapas:ETAPAS.length};
  return `${TIENDA.aviso?`<div class="aviso-piloto">${esc(TIENDA.aviso)}</div>`:""}<div class="barra"><span></span>${barraIdioma()}</div>
  <div class="bv">
    <div class="bv-cab"><div class="medallon bv-med"><b class="dorado">${esc(D().mono)}</b></div>
      <div class="eyebrow">${esc(c.bienvenida_eyebrow)}</div><h1 class="h1 dorado">${esc(c.bienvenida_tit)}</h1>
      <p class="lead" style="color:var(--tinta);font-size:1.05rem">${fmt(c.bienvenida_txt,o)}</p></div>
    <ol class="bv-pasos">${c.pasos.map(([t,x])=>`<li><b>${esc(t)}</b><span>${fmt(x,o)}</span></li>`).join("")}</ol>
    ${g?`<div class="bv-regalo">${SVG.regalo}<span>${fmt(c.regalo_txt,{mazo:EXTRAS[g].tit})}</span></div>`:""}
    <div class="pie"><button class="btn btn-oro btn-col" id="empezar"><span>${esc(u.empezar)}</span><span class="sub">${esc(u.empezar_sub)}</span></button>
      <button class="btn btn-linea" id="ver-todo">${esc(c.ver_todo)}</button></div>
  </div>`;
}
function moduloHTML(k){
  const c=C(), u=U(), v=V();
  const thumbCarta=(papel,txt)=>`<div class="carta md-carta"><div class="cara frente papel-${papel}" style="transform:none"><div class="grano"></div><div class="marco"></div><div class="lomo"><em>${txt}</em></div></div></div>`;
  if(k==="juego") return `<button class="modulo" data-ir="mazos"><span class="md-img">${thumbCarta("vino",esc(D().mono))}</span>
    <span class="md-info"><span class="md-chips"><span class="chip-ok">${esc(c.incluido)}</span></span><b>${fmt(c.juego_tit,{n:ETAPAS.length})}</b><small>${fmt(c.juego_sub,{cartas:totalCartas()})}</small><span class="md-cta">${esc(c.abrir)} ${SVG.atras.replace("<svg",'<svg style="transform:rotate(180deg)"')}</span></span></button>`;
  if(k==="combo"){ const ids=COMBO.ids.filter(x=>EXTRAS[x]), n=ids.length;
    return `<button class="modulo bloq ancho" data-combo="1"><span class="md-img md-combo">${ids.slice(0,4).map(x=>EXTRAS[x].portada?`<img src="${EXTRAS[x].portada}" alt="">`:`<i></i>`).join("")}</span>
    <span class="md-info"><span class="md-chips"><span class="chip-nuevo">${esc(v.nuevo)}</span></span><b>${fmt(u.combo_tit,{n})}</b><small>${esc(u.combo_sub)}</small>
    ${precioHTML(COMBO)}<span class="md-cta oro">${SVG.candado}${fmt(c.cta_combo,{n})}</span></span></button>`; }
  const x=EXTRAS[k], abierto=desbloqueados().includes(k), t=(TIENDA.mazos||{})[k];
  const img=x.portada?`<img src="${x.portada}" alt="">`:thumbCarta(PAPEL_EXTRA[k]||"noche",esc(D().mono));
  if(abierto) return `<button class="modulo" data-xmazo="${k}"><span class="md-img">${img}</span>
    <span class="md-info"><span class="md-chips"><span class="chip-ok">${esc(GRATIS.includes(k)?v.gratis:c.abierto)}</span></span><b>${esc(x.tit)}</b><small>${esc(x.lema||"")}</small><small class="md-n">${fmt(u.n_cartas,{n:x.cartas.length})}</small><span class="md-cta">${esc(c.abrir)} ${SVG.atras.replace("<svg",'<svg style="transform:rotate(180deg)"')}</span></span></button>`;
  return `<button class="modulo bloq" data-extra="${k}"><span class="md-img">${img}<span class="md-candado">${SVG.candado}</span></span>
    <span class="md-info"><span class="md-chips"><span class="chip-nuevo">${esc(v.nuevo)}</span></span><b>${esc(x.tit)}</b><small>${esc(x.lema||"")}</small>
    ${precioHTML(t)}<span class="md-cta oro">${SVG.candado}${esc(c.cta_mazo)}</span></span></button>`;
}
function panelHTML(){
  const c=C(), b=bloqueados();
  /* como Calistenia: lo que se puede sumar va PRIMERO, con candado, y al lado lo que ya tienen */
  const lista=(comboVivo()?["combo"]:[]).concat(b,["juego"],Object.keys(EXTRAS).filter(id=>desbloqueados().includes(id)));
  return `<section class="seccion panel"><div><h2 class="h2" style="font-size:1.5rem">${esc(c.panel_tit)}</h2><p class="lead">${esc(c.panel_sub)}</p></div>
    <div class="modulos">${lista.map(moduloHTML).join("")}</div></section>`;
}
function resenasHTML(){
  const c=C(), r=store.get("resena_borrador",{e:0,t:""}), hecha=store.get("resenas",[]).length>0;
  return `<section class="seccion resenas" id="resenas"><div><h2 class="h2" style="font-size:1.4rem">${esc(c.resenas_tit)}</h2><p class="lead">${esc(c.resenas_sub)}</p></div>
    <textarea id="resena-txt" rows="4" maxlength="2000" placeholder="${esc(c.resena_ph)}">${esc(r.t)}</textarea>
    <button class="btn btn-oro" id="resena-enviar">${esc(c.enviar)}</button>
    <p class="lead resena-ok" id="resena-ok"${hecha?"":" hidden"}>${esc(c.gracias)}</p>
    ${TIENDA.soporte?`<a class="btn btn-texto" id="resena-mail" href="#">${esc(c.por_mail)} · <span style="user-select:all">${esc(TIENDA.soporte)}</span></a>`:""}</section>`;
}
function engancharResenas(){
  const c=C(); if(!c||!document.getElementById("resena-enviar")) return;
  const borr=()=>store.get("resena_borrador",{e:0,t:""});
  const ta=document.getElementById("resena-txt"); ta.oninput=()=>{const r=borr();r.t=ta.value;store.set("resena_borrador",r)};
  document.getElementById("resena-enviar").onclick=()=>{
    const r=borr(); if(!(r.t||"").trim()){toast(c.resena_ph);return}
    const ev={t:Date.now(),tipo:"resena",estrellas:null,texto:(r.t||"").trim(),tienda:IDIOMA_TIENDA,marca:D().marca,noches:noches(),abiertos:desbloqueados()};
    const l=store.get("resenas",[]); l.push(ev); store.set("resenas",l.slice(-20));
    nsEnviar("/resena",{tienda:(TIENDA&&TIENDA.slug)||IDIOMA_TIENDA,idioma:IDIOMA_TIENDA,estrellas:null,texto:ev.texto,noches:ev.noches,abiertos:ev.abiertos,ts:ev.t});
    medir("resena","texto",vista);
    document.getElementById("resena-ok").hidden=false; toast(c.gracias);
  };
  const m=document.getElementById("resena-mail");
  if(m) m.onclick=e=>{ /* alternativa mientras no exista el receptor central: abre el mail con el texto */
    const r=borr(), cuerpo=`${r.t||""}\n\n— ${D().marca} (${IDIOMA_TIENDA})`;
    m.href=`mailto:${TIENDA.soporte}?subject=${encodeURIComponent(fmt(c.mail_asunto,{marca:D().marca}).replace(/&amp;/g,"&"))}&body=${encodeURIComponent(cuerpo)}`;
  };
}
function vInicio3(){
  const hay=noche&&noche.jugadas&&noche.jugadas.length&&noche.etapa<IDX.cierre, u=U(), c=C(), p=P();
  const muestra=["h01","m2-12","m3-17"];
  return `${TIENDA.aviso?`<div class="aviso-piloto">${esc(TIENDA.aviso)}</div>`:""}<div class="barra"><span></span>${barraIdioma()}</div>
  <div class="casa-grid"><div class="casa-izq">
    <div class="hero"><div class="abanico">
      <div class="carta">${frente(muestra[0],"marfil",1)}</div><div class="carta">${frente(muestra[1],"vino",12)}</div><div class="carta">${dorso()}</div></div></div>
    <div class="marca-h"><div class="sello"><i></i>${esc(u.juego)}<i></i></div>
      <h1 class="h1 dorado">${esc(D().marca)}</h1><p class="lead it" style="font-size:1.15rem">${esc(u.portada_lema)}</p></div>
    <div class="pie">
      ${hay?`<button class="btn btn-oro btn-col" id="seguir"><span>${esc(u.seguir_noche)}</span><span class="sub">${esc(D().etapas[ETAPAS[noche.etapa].id].nombre)}</span></button>`:""}
      <button class="btn ${hay?"btn-linea":"btn-oro"} btn-col" id="empezar"><span>${esc(u.empezar)}</span><span class="sub">${esc(u.empezar_sub)}</span></button>
      ${juegaHTML()}
      ${pdfBtn()}
      ${sorpresaBtn()}
      <div class="links">
        <button class="btn btn-texto" id="ver-bienvenida">${esc(c.ver_bienvenida)}</button>
        ${p&&!instalada()?`<button class="btn btn-texto" id="ir-instalar">${SVG.instalar}<span>${esc(p.boton)}</span></button>`:""}
        ${imprimirChico()}
        <button class="btn btn-texto" id="ir-reglas">${esc(u.como)}</button></div>
    </div></div>
  <div class="casa-der">${panelHTML()}${guiasHTML()}${resenasHTML()}</div></div>`;
}
function vMazos3(){
  const u=U(), c=C();
  const fila=(attr,papel,nom,sub,n,chip)=>`<button class="etapa-fila" ${attr}><span class="md-img">
      <div class="carta md-carta"><div class="cara frente papel-${papel}" style="transform:none"><div class="grano"></div><div class="marco"></div><div class="lomo"><em>${esc(D().mono)}</em></div></div></div></span>
    <span class="md-info">${chip||""}<b>${esc(nom)}</b><small>${esc(sub)}</small><small class="md-n">${fmt(u.n_cartas,{n})}</small></span></button>`;
  const ab=Object.keys(EXTRAS).filter(id=>desbloqueados().includes(id));
  return `<div class="barra"><button class="icono" id="a-inicio" aria-label="${esc(u.volver)}">${SVG.atras}</button>${barraIdioma()}</div>
  ${favsFila()}
  <div class="seccion"><h1 class="h2">${esc(u.mazos_tit)}</h1><p class="lead">${esc(u.mazos_sub)}</p>
    <div class="etapas-lista">${ETAPAS.map((e,i)=>fila(`data-mazo="${e.id}"`,e.papel,`${ROM[i]} · ${D().etapas[e.id].nombre}`,D().etapas[e.id].sub+" "+D().etapas[e.id].intro,e.cartas.length,"")).join("")}</div></div>
  ${ab.length?`<div class="seccion"><h2 class="h2" style="font-size:1.4rem">${esc(u.extras_tit)}</h2><div class="etapas-lista">${ab.map(id=>fila(`data-xmazo="${id}"`,PAPEL_EXTRA[id]||"noche",EXTRAS[id].tit,EXTRAS[id].lema||"",EXTRAS[id].cartas.length,`<span class="md-chips"><span class="chip-ok">${esc(GRATIS.includes(id)?V().gratis:c.abierto)}</span></span>`)).join("")}</div></div>`:""}
  ${bloqueados().length?panelHTML().replace(/<div><h2[\s\S]*?<\/div>/,`<div><h2 class="h2" style="font-size:1.4rem">${esc(u.up_tit)}</h2><p class="lead">${esc(u.up_sub)}</p></div>`).replace(/<button class="modulo" data-ir="mazos">[\s\S]*?<\/button>/,"").replace(/<button class="modulo" data-xmazo="[^"]+">[\s\S]*?<\/button>/g,""):""}`;
}

/* ---------- v3: instalar la app (PWA) ---------- */
let promptInst=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptInst=e});
window.addEventListener("appinstalled",()=>{promptInst=null;if(P())toast(P().ya)});
const instalada=()=>{try{return matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true}catch(e){return false}};
function plataforma(){
  const ua=navigator.userAgent||"", ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  return {ios, and:/Android/.test(ua), redes:/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Line\//.test(ua)};
}
/* Manifest armado por la propia pagina (blob URL en el <head>): Impultienda pega el HTML en el body y no deja subir archivos */
function ponerManifest(q){
  try{
    if(!PWA||!PWA.i512||!/^https?:$/.test(location.protocol)||!document.head) return;
    const base=location.origin+location.pathname;
    const man={name:PWA.name,short_name:PWA.short,description:PWA.desc,lang:PWA.lang,id:location.pathname,start_url:base+(q||""),scope:base,
      display:"standalone",orientation:"portrait",background_color:"#0f0a0c",theme_color:"#0f0a0c",
      icons:[{src:PWA.i192,sizes:"192x192",type:"image/png",purpose:"any"},{src:PWA.i512,sizes:"512x512",type:"image/png",purpose:"any"},{src:PWA.i512,sizes:"512x512",type:"image/png",purpose:"maskable"}]};
    let l=document.head.querySelector('link[rel="manifest"]'); if(!l){l=document.createElement("link");l.rel="manifest";document.head.appendChild(l)}
    const viejo=l.href; l.href=URL.createObjectURL(new Blob([JSON.stringify(man)],{type:"application/manifest+json"}));
    if(viejo&&viejo.startsWith("blob:")) setTimeout(()=>URL.revokeObjectURL(viejo),5000);
    const tag=(sel,crear)=>{if(!document.head.querySelector(sel)) document.head.appendChild(crear())};
    tag('link[rel="apple-touch-icon"]',()=>{const x=document.createElement("link");x.rel="apple-touch-icon";x.href=PWA.i192;return x});
    [["apple-mobile-web-app-capable","yes"],["mobile-web-app-capable","yes"],["apple-mobile-web-app-title",PWA.short],["apple-mobile-web-app-status-bar-style","black-translucent"],["theme-color","#0f0a0c"]]
      .forEach(([n,c])=>tag(`meta[name="${n}"]`,()=>{const x=document.createElement("meta");x.name=n;x.content=c;return x}));
  }catch(e){}
}
/* iPhone: la app instalada no comparte memoria con Safari. Las llaves de lo ya desbloqueado viajan en la URL que se instala */
function llavesQuery(){const ll=store.get("llaves",{}), q=Object.entries(ll).map(([i,k])=>i+"."+k).join("~");return q?"?ll="+encodeURIComponent(q):""}
function prepararLlaves(){const q=llavesQuery(); if(!q) return; try{history.replaceState(null,"",location.pathname+q)}catch(e){} ponerManifest(q)}
function abrirInstalar(){
  const p=P(); if(!p) return; const pl=plataforma();
  if(pl.ios) prepararLlaves();
  const bloque=(tit,pasos)=>`<div class="inst"><div class="subt">${esc(tit)}</div><ol class="inst-pasos">${pasos.map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol></div>`;
  const todos=[["ios",p.ios_tit,p.ios],["android",p.android_tit,p.android],["pc",p.pc_tit,p.pc]];
  const mio=todos[pl.ios?0:pl.and?1:2], otros=todos.filter(x=>x!==mio);
  hoja(`<div class="agarre"></div><h2 class="h2" style="font-size:1.5rem">${esc(p.tit)}</h2><p class="lead" style="margin-top:-6px">${esc(p.sub)}</p>
    ${instalada()?`<p class="inst-aviso">${esc(p.ya)}</p>`:""}
    ${pl.redes?`<p class="inst-aviso">${esc(p.redes)}</p><button class="btn btn-linea" id="inst-copiar">${esc(p.copiar)}</button>`:""}
    ${promptInst&&!instalada()?`<button class="btn btn-oro" id="inst-ya">${SVG.instalar}<span>${esc(p.ahora)}</span></button>`:""}
    ${bloque(mio[1],mio[2])}
    <p class="lead" style="font-size:.85rem">${esc(p.mazos_pasan)}</p>
    <details class="inst-otros"><summary>${esc(p.otros)}</summary>${otros.map(x=>bloque(x[1],x[2])).join("")}</details>
    <button class="btn btn-texto" id="inst-no">${esc(U().volver)}</button>`,true);
  const on=(i,f)=>{const e=document.getElementById(i); if(e) e.onclick=f};
  on("inst-no",cerrarHoja);
  on("inst-ya",async()=>{const e=promptInst; if(!e) return; promptInst=null; try{await e.prompt(); await e.userChoice}catch(x){} cerrarHoja(); pintar()});
  on("inst-copiar",async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+llavesQuery());toast(p.copiado)}catch(e){}});
}

/* ---------- hojas ---------- */
function irCierre(){ entrarEtapa(IDX.cierre); }
function abrirSalir(){
  const u=U();
  hoja(`<div class="agarre"></div><h2 class="h2">${esc(u.salir_tit)}</h2>
    <button class="btn btn-oro" id="s-si">${esc(u.salir_si)}</button><button class="btn btn-linea" id="s-no">${esc(u.salir_no)}</button>`,true);
  document.getElementById("s-si").onclick=()=>{cerrarHoja(); if(ETAPAS[noche.etapa].id==="cierre") ir("fin"); else irCierre();};
  document.getElementById("s-no").onclick=cerrarHoja;
}
function abrirExtra(id){
  const u=U(), x=EXTRAS[id], t=TIENDA.mazos[id];
  if(!x||!t){return}
  hoja(`<div class="agarre"></div><div class="eyebrow">${esc(u.mazo_extra)} · ${fmt(u.n_cartas,{n:x.cartas.length})}</div>
    <h2 class="h2">${esc(x.tit)}</h2><p class="lead it" style="color:var(--tinta);margin-top:-6px">${esc(x.lema)}</p>
    <div class="subt">${esc(u.vista_previa)}</div>
    <div class="muestras">${muestra(id).map(i=>`<div class="carta"><div class="pila"></div>${frenteExtra(id,i).replace('<div class="cara frente','<div style="transform:none" class="cara frente')}</div>`).join("")}</div>
    <div class="puntos">${muestra(id).map((_,k)=>`<i class="${k?"":"on"}"></i>`).join("")}</div>
    <div class="subt">${esc(u.incluye)}</div>
    <div class="incluye">${x.cartas.slice(0,4).map(c=>`<span>${esc(String(c.t).split("|").join(" "))}</span>`).join("")}${x.cartas.length>4?`<span class="mas">${fmt(u.y_mas,{n:x.cartas.length-4})}</span>`:""}</div>
    ${precioHTML(t).replace('class="v-precio"','class="v-precio" style="justify-content:center;margin:0 0 2px"')}
    ${u.ya_compraste?`<p class="ya-compraste">${esc(u.ya_compraste)}</p>`:""}
    <a class="btn btn-oro" id="x-pagar" href="${esc(t.pago)}" rel="noopener">${fmt(u.desbloquear_btn,{precio:t.precio})}</a>
    <p class="lead" style="font-size:.82rem;text-align:center;margin-top:-4px">${esc(u.pago_seguro)}</p>
    <button class="btn btn-texto" id="x-tengo">${esc(u.ya_lo_tengo)}</button>
    <p class="lead" id="x-tengo-txt" style="font-size:.88rem" hidden>${esc(u.ya_lo_tengo_txt)}</p>`,true);
  hojaAbierta.querySelectorAll(".carta").forEach(ajustarTexto);
  const ms=hojaAbierta.querySelector(".muestras"), ps=hojaAbierta.querySelectorAll(".puntos i");
  if(ms) ms.onscroll=()=>{const w=ms.querySelector(".carta").offsetWidth+14, k=Math.round(ms.scrollLeft/w); ps.forEach((p,j)=>p.classList.toggle("on",j===k))};
  document.getElementById("x-tengo").onclick=()=>{document.getElementById("x-tengo-txt").hidden=false};
}
function abrirCombo(){
  if(!COMBO) return;
  const u=U(), ids=COMBO.ids.filter(id=>EXTRAS[id]), n=ids.length;
  hoja(`<div class="agarre"></div><div class="eyebrow">${esc(u.mazo_extra)} · ${fmt(u.n_cartas,{n:ids.reduce((a,id)=>a+EXTRAS[id].cartas.length,0)})}</div>
    <h2 class="h2">${fmt(u.combo_tit,{n})}</h2><p class="lead it" style="color:var(--tinta);margin-top:-6px">${esc(u.combo_sub)}</p>
    <div class="subt">${esc(u.incluye)}</div>
    <div class="lista-combo">${ids.map(id=>`<span><b>${esc(EXTRAS[id].tit)}</b><em>${fmt(u.n_cartas,{n:EXTRAS[id].cartas.length})}</em></span>`).join("")}</div>
    ${precioHTML(COMBO).replace('class="v-precio"','class="v-precio" style="justify-content:center;margin:0 0 2px"')}
    <a class="btn btn-oro" id="x-pagar" href="${esc(COMBO.pago)}" rel="noopener">${fmt(u.combo_btn,{n,precio:COMBO.precio})}</a>
    <p class="lead" style="font-size:.82rem;text-align:center;margin-top:-4px">${esc(u.pago_seguro)}</p>`,true);
}
/* Desbloqueo: unico punto de entrada. Lo usan la vuelta de Stripe (?abrir=<mazo|todo>&k=), el QR de los PDFs y, mas
   adelante, el "portero" (webhook de Impultienda -> VPS) que va a abrir solo lo que el comprador pago: desbloquearLista(ids). */
function desbloquearLista(ids, abrir=true){
  const nuevos=(ids||[]).filter(id=>EXTRAS[id]); if(!nuevos.length) return false;
  store.set("extras",[...new Set([...desbloqueados(),...nuevos])]);
  if(abrir){ const id=nuevos[0]; libre={extra:id,cola:mezclar(EXTRAS[id].cartas.map((_,i)=>"x:"+id+":"+i)),i:0,vuelta:false}; ir("libre"); }
  toast(U().desbloqueado_toast); return true;
}
window.desbloquearLista = desbloquearLista;
async function llaveValida(id,k){
  try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(id+":"+k));
    const hex=[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("");
    return ((EST.codigos||{})[id]||[]).includes(hex)&&(id==="todo"?A_LA_VENTA.length>0:id==="g_pack"?!!GPACK:id.startsWith("g_")?!!guiaPorLlave(id):!!EXTRAS[id]);}catch(e){return false}
}
let guardarLlave=(id,k)=>{const ll=store.get("llaves",{});ll[id]=k;store.set("llaves",ll)};
async function desbloqueoPorLink(){
  const q=new URLSearchParams(location.search), id=q.get("abrir"), k=q.get("k"), ll=q.get("ll");
  if(!(id&&k)&&!ll) return;
  try{history.replaceState(null,"",location.pathname)}catch(e){}
  if(ll){  /* app recien instalada en iPhone: trae las llaves de lo que ya se habia abierto en Safari */
    const ids=[];
    for(const par of ll.split("~")){const [i,kk]=par.split("."); if(i&&kk&&await llaveValida(i,kk)){guardarLlave(i,kk);
      if(i.startsWith("g_")){desbloquearGuias(i==="g_pack"?GPACK.ids:[guiaPorLlave(i)],false);continue}
      ids.push(...(i==="todo"?(COMBO?COMBO.ids:A_LA_VENTA):[i]))}}
    if(!(id&&k)){ if(ids.length) desbloquearLista(ids,false); pintar(); }
    if(!(id&&k)) return;
  }
  const ok=await llaveValida(id,k);
  if(!ok){ toast(U().codigo_invalido_link); return; }
  guardarLlave(id,k);
  if(id.startsWith("g_")){ desbloquearGuias(id==="g_pack"?GPACK.ids:[guiaPorLlave(id)]); return; }  /* guia o pack de guias: abre el PDF */
  desbloquearLista(id==="todo"?(COMBO?COMBO.ids:A_LA_VENTA):[id]);  /* "todo": VIP / Quiero todo / combo -> todos los mazos de la app */
}
/* ---------- imprimible: todas las cartas (y los mazos extra desbloqueados), 9 por hoja ---------- */
function cartasImprimibles(){
  const l=[]; ETAPAS.forEach(e=>e.cartas.forEach((id,i)=>l.push(frente(id,e.papel,i+1))));
  desbloqueados().filter(id=>EXTRAS[id]).forEach(mz=>EXTRAS[mz].cartas.forEach((_,i)=>l.push(frenteExtra(mz,i))));
  return l;
}
function abrirImprimible(){
  const u=U();
  hoja(`<div class="agarre"></div><h2 class="h2" style="font-size:1.5rem">${esc(u.imprimir)}</h2>
    <p class="lead">${esc(fmt(u.imprimir_sub,{n:cartasImprimibles().length}))}</p>
    <button class="btn btn-oro" id="imp-ir">${esc(u.imprimir_btn)}</button>
    <p class="lead" style="font-size:.88rem">${esc(u.imprimir_ayuda)}</p>
    <button class="btn btn-texto" id="imp-no">${esc(u.volver)}</button>`,true);
  document.getElementById("imp-ir").onclick=imprimir;
  document.getElementById("imp-no").onclick=cerrarHoja;
}
async function imprimir(){
  cerrarHoja();
  const viejo=document.getElementById("imprimible"); if(viejo) viejo.remove();
  const cs=cartasImprimibles(), cont=document.createElement("div"); let h="";
  for(let i=0;i<cs.length;i+=9) h+=`<div class="imp-hoja">${cs.slice(i,i+9).map(c=>`<div class="imp-carta">${c}</div>`).join("")}</div>`;
  cont.id="imprimible"; cont.setAttribute("aria-hidden","true"); cont.innerHTML=h;
  document.body.appendChild(cont);
  await Promise.all([...cont.querySelectorAll("img")].map(im=>im.decode?im.decode().catch(()=>{}):0));
  cont.querySelectorAll(".imp-carta").forEach(ajustarTexto);
  const titulo=document.title; document.title=D().marca+" - "+U().imprimir;
  const fin=()=>{document.title=titulo;cont.remove();window.removeEventListener("afterprint",fin)};
  window.addEventListener("afterprint",fin);
  try{window.print()}catch(e){fin();toast(U().imprimir_ayuda)}
}
function hoja(html,cerrable){
  cerrarHoja();
  const f=document.createElement("div"); f.className="hoja-fondo"; f.innerHTML=`<div class="hoja" role="dialog" aria-modal="true">${html}</div>`;
  if(cerrable) f.addEventListener("click",e=>{if(e.target===f)cerrarHoja()});
  document.body.appendChild(f); hojaAbierta=f;
  const p=f.querySelector("button,input"); p&&p.focus({preventScroll:true});
}
function cerrarHoja(){ if(hojaAbierta){hojaAbierta.remove();hojaAbierta=null} }
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1800)}

/* ---------- carta: girar, brillo, temporizador ---------- */
let reloj=null;
function pararReloj(){ if(reloj){clearInterval(reloj.iv);reloj=null} }
function ajustarTexto(carta){
  const c=carta.querySelector(".frente .f-cuerpo"); if(!c) return; let e=1;
  while(c.scrollHeight>c.clientHeight+1&&e>.7){e-=.04;c.style.setProperty("--esc",e.toFixed(2))}
}
function engancharCarta(estado){
  const carta=document.getElementById("carta"); if(!carta) return;
  ajustarTexto(carta); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>ajustarTexto(carta));
  const girar=()=>{estado.vuelta=!estado.vuelta;carta.classList.toggle("vuelta",estado.vuelta);
    const t=document.getElementById("toca"); if(t) t.textContent=estado.vuelta?"":U().toca; if(estado===noche) guardarNoche();};
  carta.addEventListener("click",e=>{ if(e.target.closest(".timer")) return; girar(); });
  carta.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();girar()}});
  carta.addEventListener("pointermove",e=>{const r=carta.getBoundingClientRect();const x=(e.clientX-r.left)/r.width;
    carta.querySelectorAll(".cara").forEach(c=>c.style.setProperty("--bx",(130-x*100)+"%"))});
  const tb=carta.querySelector(".timer");
  if(tb){
    tb.addEventListener("click",e=>{
      e.stopPropagation(); const total=+tb.dataset.timer, span=tb.querySelector("span");
      if(tb.classList.contains("fin")){tb.classList.remove("fin");span.textContent=fmt(U().timer_iniciar,{t:mmss(total)});return}
      if(reloj&&reloj.el===tb){ if(reloj.iv){clearInterval(reloj.iv);reloj.iv=null;tb.classList.remove("corre");span.textContent=U().timer_seguir+" · "+mmss(reloj.r)} else correr(); return; }
      pararReloj(); reloj={el:tb,r:total,iv:null}; correr();
      function correr(){ tb.classList.add("corre"); span.textContent=mmss(reloj.r); mantenerPantalla();
        reloj.iv=setInterval(()=>{reloj.r--; span.textContent=mmss(reloj.r);
          if(reloj.r<=0){clearInterval(reloj.iv);reloj=null;tb.classList.remove("corre");tb.classList.add("fin");span.textContent=U().timer_fin;campana()}},1000); }
    });
  }
}
function animarCambio(){
  const c=document.getElementById("carta");
  pararReloj();
  if(c&&!matchMedia("(prefers-reduced-motion: reduce)").matches){ c.classList.add("sale"); setTimeout(pintar,330); } else pintar();
}

/* ---------- pintar ---------- */
function pintar(){
  document.documentElement.lang=D().lang||L;
  if(vista==="venta"&&!venta) vista="inicio";
  if(vista==="bienvenida"&&!C()) vista="inicio";
  if(vista==="bienvenida") store.set("bienvenida",1);
  $app.dataset.vista=vista;
  const VV={inicio:vInicio,preparar:vPreparar,etapa:vEtapa,juego:vJuego,fin:vFin,mazos:vMazos,libre:vLibre,reglas:vReglas,venta:vVenta,bienvenida:vBienvenida}[vista];
  $app.innerHTML=vista==="venta"?VV():`<div class="vista">${VV()}</div>`;
  /* en Impultienda scrollea el body o el html, y el html tiene scroll suave: se sube al instante */
  const arriba=()=>{try{const h=document.documentElement,b=h.style.scrollBehavior;h.style.scrollBehavior="auto";window.scrollTo({top:0,left:0,behavior:"instant"});document.body.scrollTop=0;h.scrollTop=0;h.style.scrollBehavior=b}catch(e){}};
  arriba(); requestAnimationFrame(arriba); setTimeout(arriba,60);
  const on=(id,f)=>{const el=document.getElementById(id); if(el) el.onclick=f};
  const sel=document.getElementById("idioma"); if(sel) sel.onchange=e=>{L=e.target.value;store.set("idioma",L);pintar()};
  on("empezar",()=>{paso=1;ir("preparar")});
  on("seguir",()=>{ir(noche.i>=noche.cola.length?"etapa":"juego")});
  on("ir-mazos",()=>ir("mazos")); on("ir-reglas",()=>ir("reglas")); on("ir-imprimir",abrirImprimible); on("a-inicio",()=>ir("inicio"));
  on("ir-instalar",abrirInstalar);
  on("vt-volver",()=>{const r=(venta&&venta.volver)||"inicio";venta=null;ir(r==="venta"?"inicio":r);
    if(r==="juego"&&noche&&noche.i>=noche.cola.length) siguienteEtapa();});
  on("x-tengo",()=>{const e=document.getElementById("x-tengo-txt"); if(e) e.hidden=false});
  on("ver-todo",()=>ir("inicio")); on("ver-bienvenida",()=>ir("bienvenida"));
  document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>ir(b.dataset.ir));
  engancharResenas();
  if(vista==="venta"){
    document.querySelectorAll(".venta .carta").forEach(ajustarTexto);
    const ms=document.querySelector(".venta .muestras"), ps=document.querySelectorAll(".venta .puntos i");
    if(ms) ms.onscroll=()=>{const w=ms.querySelector(".carta").offsetWidth+14, k=Math.round(ms.scrollLeft/w); ps.forEach((p,j)=>p.classList.toggle("on",j===k))};
  }
  on("a-mazos",()=>ir("mazos"));
  if(vista==="preparar"){
    const n1=document.getElementById("n1"),n2=document.getElementById("n2"),po=document.getElementById("palabra-otra");
    if(n1){n1.oninput=()=>{cfg.n1=n1.value;store.set("cfg",cfg)};n2.oninput=()=>{cfg.n2=n2.value;store.set("cfg",cfg)}}
    document.querySelectorAll("[data-tiempo]").forEach(b=>b.onclick=()=>{cfg.tiempo=b.dataset.tiempo;store.set("cfg",cfg);pintar()});
    document.querySelectorAll("[data-afuera]").forEach(b=>b.onclick=()=>{const k=b.dataset.afuera;cfg.afuera=cfg.afuera.includes(k)?cfg.afuera.filter(x=>x!==k):[...cfg.afuera,k];store.set("cfg",cfg);b.setAttribute("aria-pressed",cfg.afuera.includes(k))});
    document.querySelectorAll("[data-amb]").forEach(b=>b.onclick=()=>{const k=+b.dataset.amb;cfg.amb=cfg.amb.includes(k)?cfg.amb.filter(x=>x!==k):[...cfg.amb,k];store.set("cfg",cfg);b.setAttribute("aria-checked",cfg.amb.includes(k))});
    document.querySelectorAll("[data-palabra]").forEach(b=>b.onclick=()=>{cfg.palabra=b.dataset.palabra;store.set("cfg",cfg);pintar()});
    if(po) po.oninput=()=>{cfg.palabra=po.value.trim();store.set("cfg",cfg);
      document.querySelectorAll("[data-palabra]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.palabra===cfg.palabra));
      const s=document.getElementById("p-sig"); if(s) s.disabled=!cfg.palabra};
    on("p-atras",()=>{if(paso>1){paso--;pintar()}else ir("inicio")});
    on("p-sig",()=>{if(paso<4){paso++;pintar()}else empezarNoche()});
  }
  on("arrancar",()=>{mantenerPantalla();ir("juego")});
  on("salir",abrirSalir);
  on("hecho",()=>cartaHecha(false)); on("pasar",()=>cartaHecha(true));
  /* v8: controles discretos del juego (no bloquean): una mas de esta etapa, bajar un cambio, terminar */
  on("c-otra",()=>{const et=ETAPAS[noche.etapa].id, usados=new Set([...noche.jugadas,...noche.cola]);
    const alt=candidatas(et).filter(x=>!usados.has(x)&&!EST.meta[x].fijo), h=new Set(hist());
    const x=[...mezclar(alt.filter(i=>!h.has(i))),...mezclar(alt.filter(i=>h.has(i)))][0];
    if(!x){toast(U().pasada);return}
    noche.cola.splice(noche.i+1,0,x); guardarNoche(); toast(U().toast_otra); pintar();});
  on("c-bajar",()=>{noche.etapa=Math.max(0,noche.etapa-1); noche.cola=armarCola(ETAPAS[noche.etapa].id,Math.min(2,cuantasPara(ETAPAS[noche.etapa].id))); noche.i=0; noche.vuelta=false;
    if(!noche.cola.length){siguienteEtapa();return} guardarNoche(); toast(U().toast_bajar); ir("etapa");});
  on("c-terminar",abrirSalir);
  document.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.fav, f=store.get("favs",[]);
    const on=!f.includes(id); store.set("favs",on?[...f,id]:f.filter(x=>x!==id));
    b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); const t=on?U().fav_no:U().fav_si; b.setAttribute("aria-label",t); b.title=t;});
  on("ir-favs",()=>{const f=favs().filter(id=>ETAPA_DE[id]); if(!f.length) return; libre={cola:mezclar(f),i:0,vuelta:false,tit:U().favs_tit}; ir("libre")});
  on("sorpresa",()=>{const fuera=new Set(cfg.afuera), h=new Set(hist());
    const todas=ETAPAS.flatMap(e=>e.cartas).filter(id=>{const m=EST.meta[id]||{};return !m.libre&&!m.fijo&&!(m.tags||[]).some(t=>fuera.has(t))});
    const nuevas=todas.filter(id=>!h.has(id)); libre={cola:mezclar(nuevas.length?nuevas:todas),i:0,vuelta:false,tit:U().sorpresa}; ir("libre")});
  on("pdf-app",abrirImprimible);
  on("otra-noche",()=>{store.del("noche");noche=null;paso=1;ir("preparar")});
  document.querySelectorAll("[data-mazo]").forEach(b=>b.onclick=()=>{const e=b.dataset.mazo;libre={etapa:e,cola:mezclar(ETAPAS[IDX[e]].cartas),i:0,vuelta:false};ir("libre")});
  document.querySelectorAll("[data-extra]").forEach(b=>b.onclick=()=>abrirVenta(b.dataset.extra));
  document.querySelectorAll("[data-combo]").forEach(b=>b.onclick=()=>abrirVenta("combo"));
  document.querySelectorAll("[data-guia]").forEach(b=>b.onclick=()=>abrirVenta("g:"+b.dataset.guia));
  if(vista==="venta") document.querySelectorAll(".x-pagar").forEach(a=>a.addEventListener("click",e=>{ if(a.getAttribute("aria-disabled")==="true"){e.preventDefault();return}
    medir("clic_pagar",venta.id,venta.lugar)}));
  document.querySelectorAll(".v-abanico .carta").forEach(ajustarTexto);
  document.querySelectorAll("[data-xmazo]").forEach(b=>b.onclick=()=>{const id=b.dataset.xmazo;libre={extra:id,cola:mezclar(EXTRAS[id].cartas.map((_,i)=>"x:"+id+":"+i)),i:0,vuelta:false};ir("libre")});
  on("l-sig",()=>{if(libre.tit) marcarVista(libre.cola[libre.i]); if(libre.i+1>=libre.cola.length){libre.cola=mezclar(libre.cola);libre.i=0}else libre.i++;libre.vuelta=false;animarCambio()});
  on("l-ant",()=>{if(libre.i>0){libre.i--;libre.vuelta=false;pintar()}});
  on("l-mezclar",()=>{libre.cola=mezclar(libre.cola);libre.i=0;libre.vuelta=false;toast(U().mezclar);pintar()});
  if(vista==="juego") engancharCarta(noche);
  if(vista==="libre"){
    engancharCarta(libre);
    const c=document.getElementById("carta"); let x0=null;
    c.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
    c.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(dx<-60)document.getElementById("l-sig").click();if(dx>60)document.getElementById("l-ant").click()});
  }
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(hojaAbierta)cerrarHoja();else if(vista==="venta"){const b=document.getElementById("vt-volver");b&&b.click()}}});
// Adapter around the existing guided-night engine. Content remains in JSON.
// v2 (30/11): estante con mockups, biblioteca de lo comprado y modulo "programa" (kegel).
const ui=CONFIG.ui;
const moneyLink=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:')return '';u.searchParams.set('utm_source','app');return u.href}catch{return ''}};
const MZ=Object.fromEntries(CONFIG.mazos.map(m=>[m.id,m]));
const MODS=['programa','calendario','cupones','mensajes'];
const esMod=m=>!!m&&MODS.includes(m.tipo);
const esProg=id=>esMod(MZ[id]);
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
const lemaDe=m=>esMod(m)?(m.lema||ui.programa):m.incluye?`${ui.incluye||''}: ${m.incluye.map(nombreDe).join(' + ')}`:((EXTRAS[m.id]&&EXTRAS[m.id].lema)||'');
const nDe=m=>esMod(m)?esc(m.n_txt||ui.programa):m.incluye?fmt(U().n_cartas,{n:m.incluye.reduce((a,i)=>a+((EXTRAS[i]&&EXTRAS[i].cartas.length)||0),0)}):fmt(U().n_cartas,{n:(EXTRAS[m.id]&&EXTRAS[m.id].cartas.length)||0});
const img=m=>m.mock?`<img src="${esc(m.mock)}" alt="" loading="lazy" decoding="async">`:`<span class="pwa-noimg">${esc(m.nombre)}</span>`;
function biblioteca(){
  const mios=CONFIG.mazos.filter(m=>!m.incluye&&tiene(m.id));
  if(!mios.length)return '';
  return `<section class="pwa-lib"><h2 class="h2">${esc(ui.library||ui.shelf)}</h2><div class="pwa-lib-l">${mios.map(m=>`<button class="pwa-lib-i" ${esMod(m)?`data-prog="${esc(m.id)}"`:`data-xmazo="${esc(m.id)}"`}>
    <span class="pwa-lib-img">${img(m)}</span><span class="pwa-lib-tx"><b>${esc(m.nombre)}</b><small>${nDe(m)}</small></span><span class="pwa-lib-cta">${esc(ui.open)} ›</span></button>`).join('')}</div></section>`;
}
function shelf(){
  const venta=CONFIG.mazos.filter(m=>!tiene(m.id)&&!(m.incluye&&m.id!=='bf-dic'&&m.incluye.some(tiene)));
  venta.sort((a,b)=>(esMod(b)-esMod(a))||((b.tipo==='programa')-(a.tipo==='programa')));
  if(!venta.length)return biblioteca();
  return biblioteca()+`<section class="pwa-shelf"><h2 class="h2">${esc(ui.shelf)}</h2><div class="pwa-decks">${venta.map(m=>{
    const link=moneyLink(m.link_pago),off=offDe(m);
    return `<article class="pwa-deck" data-deck="${esc(m.id)}"><div class="pwa-mock">${img(m)}${off?`<span class="pwa-off">-${off}%</span>`:''}${SVG.candado}</div>
      <div class="pwa-deck-tx"><h3>${esc(m.nombre)}</h3><p class="pwa-lema">${esc(lemaDe(m))}</p><p class="pwa-n">${nDe(m)}</p>
      <p class="pwa-price">${m.tachado?`<s>${esc(m.tachado)}</s>`:''}<b>${esc(m.precio||'')}</b></p>
      ${link?`<a class="btn btn-oro pwa-buy" href="${esc(link)}" rel="noopener noreferrer">${esc(ui.buy)} →</a>`:(esMod(m)&&m.tipo!=='programa'?'':`<button class="btn btn-linea" disabled>${esc(ui.pending)}</button>`)}</div></article>`;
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

/* ---------- modulos de contenido (30/11): calendario (52 noches), cupones y mensajes; progreso solo en este equipo ---------- */
const rico=s=>esc(s).replace(/&lt;(\/?)b&gt;/g,'<$1b>').replace(/&lt;br\s*\/?&gt;/g,'<br>');
const MU=()=>PC[prog.id].ui||{};
const mst=(k,d)=>store.get(k+'-'+prog.id,d);
const fecha=iso=>{try{return new Date(iso).toLocaleDateString(CONFIG.locale,{day:'numeric',month:'short'})}catch(e){return ''}};
const fmtN=(t,n)=>String(t||'').replace('{n}',n);
function modHero(c,extra=''){const m=MZ[prog.id];return `<div class="barra"><button class="btn btn-texto" id="pg-salir">${SVG.atras} ${esc(U().volver)}</button></div><section class="pg md">
  <div class="pg-hero">${m.mock?`<img src="${esc(m.mock)}" alt="">`:''}</div><h1 class="h1 dorado">${esc(c.titulo)}</h1>${c.sub?`<p class="lead it">${esc(c.sub)}</p>`:''}${extra}`}
function calHTML(){const c=PC[prog.id],u=MU(),h=mst('prog',{hechos:{}}).hechos,nq=mst('nuestro',{});let n=0;
  const todas=c.estaciones.flatMap(e=>e.semanas);const hechas=Object.keys(h).length;const prox=(todas.findIndex((w,i)=>!h[i+1])+1)||todas.length;
  const I=c.intro||{};
  return modHero(c,`${I.lead?`<p class="lead">${rico(I.lead)}</p>`:''}
    <div class="pg-stats"><div><b>${hechas}/${todas.length}</b><small>${esc(u.progreso)}</small></div><div><b>${prox}</b><small>${esc(u.proxima)}</small></div></div>
    <button class="btn btn-oro" data-acc="ir" data-n="${prox}">${esc(u.proxima)} · ${esc(fmtN(c.semana,prox))}</button>
    <details class="md-box"><summary>${esc(I.h1||I.box_t)}</summary>${I.p?`<p>${rico(I.p)}</p>`:''}${(I.box||[]).length?`<h3>${esc(I.box_t)}</h3><ul>${I.box.map(x=>`<li>${rico(x)}</li>`).join('')}</ul>`:''}${I.small?`<p class="pg-nota">${rico(I.small)}</p>`:''}</details>
    ${c.estaciones.map(e=>`<h2 class="md-est">${esc(e.nombre)}</h2><p class="pg-nota">${rico(e.sub)}</p><ol class="md-sem">${e.semanas.map(w=>{n++;const ok=!!h[n];return `<li id="sem-${n}"><details${n===prox&&!ok?' open':''}><summary class="${ok?'ok':''}${n===prox?' prox':''}"><span class="pg-chk">${ok?SVG.tick:n}</span><span class="pg-dt"><b>${esc(w[0])}</b><small>${esc(fmtN(c.semana,n))}${ok?' · ✓ '+esc(fecha(h[n])):''}</small></span></summary>
      <div class="md-txt"><p>${rico(w[1])}</p><button class="btn ${ok?'btn-linea':'btn-oro'}" data-acc="sem" data-n="${n}">${ok?'✓ '+esc(u.hecha):esc(u.marcar)}</button></div></details></li>`}).join('')}</ol>`).join('')}
    ${c.nuestro?`<details class="md-box"><summary>${esc(c.nuestro.h1)}</summary><p class="pg-nota">${rico(c.nuestro.small)}</p>${c.nuestro.lineas.map((l,i)=>`<label class="md-lin">${esc(l)}<input data-nq="${i}" value="${esc(nq[i]||'')}" maxlength="140"></label>`).join('')}</details>`:''}
    ${c.cierre?`<div class="md-cierre"><h2 class="h2 dorado">${esc(c.cierre.titulo)}</h2><p>${rico(c.cierre.texto)}</p></div>`:''}</section>`)}
function cupHTML(){const c=PC[prog.id],u=MU(),k=mst('cup',{});const usados=Object.keys(k).length;
  return modHero(c,`<p class="lead">${rico(c.intro)}</p><div class="pg-stats"><div><b>${usados}/${c.items.length}</b><small>${esc(u.canjeado)}</small></div><div><b>${c.items.length-usados}</b><small>${esc(fmtN(u.n_cupones,''))}</small></div></div>
    <ol class="md-cup">${c.items.map((x,i)=>{const ok=k[i];return `<li class="${ok?'ok':''}"><span class="md-cup-n">${String(i+1).padStart(2,'0')}</span><p>${esc(x)}</p>
      ${ok?`<span class="md-sello">✓ ${esc(u.canjeado)} · ${esc(fecha(ok))}</span><button class="btn btn-texto md-mini" data-acc="cup" data-n="${i}">${esc(u.deshacer)}</button>`:`<button class="btn btn-oro" data-acc="cup" data-n="${i}">${esc(u.canjear)}</button>`}</li>`}).join('')}</ol></section>`)}
function msgHTML(){const c=PC[prog.id],u=MU(),k=mst('msg',{}),I=c.intro||{},R=c.reglas;let j=0;
  return modHero(c,`${(I.p||[]).map(p=>`<p class="lead">${rico(p)}</p>`).join('')}
    ${(I.box||[]).length?`<div class="pg-caja"><h3>${esc(I.box_t)}</h3><ul>${I.box.map(x=>`<li>${rico(x)}</li>`).join('')}</ul></div>`:''}
    ${R?`<details class="md-box"><summary>${esc(R.h1)}</summary>${R.lead?`<p>${rico(R.lead)}</p>`:''}<ol class="pg-pasos">${R.pasos.map(p=>`<li><b>${esc(p[0])}</b> ${rico(p[1])}</li>`).join('')}</ol>${R.oro?`<p class="pg-nota">${rico(R.oro)}</p>`:''}</details>`:''}
    ${I.small?`<p class="pg-nota">${rico(I.small)}</p>`:''}
    ${c.grupos.map(g=>`<h2 class="md-est"><small>${esc(g.nivel||'')}</small>${esc(g.nombre)}</h2>${g.sub?`<p class="pg-nota">${rico(g.sub)}</p>`:''}${g.regla?`<div class="pg-caja"><p>${rico(g.regla)}</p></div>`:''}
      <ul class="md-msg">${g.items.map(x=>{const id=j++,ok=k[id];return `<li class="${ok?'ok':''}">${x.mom?`<small>${esc(x.mom)}</small>`:''}<p class="md-burb">${rico(x.m)}</p>${x.tip?`<p class="pg-nota">🃏 ${rico(x.tip)}</p>`:''}
        <div class="md-acc"><button class="btn btn-linea" data-acc="copy" data-n="${id}">${esc(u.copiar)}</button><button class="btn ${ok?'btn-oro':'btn-linea'}" data-acc="msg" data-n="${id}">${ok?'✓ ':''}${esc(u.enviado)}</button></div></li>`}).join('')}</ul>${g.noche?`<p class="pg-nota">✦ ${rico(g.noche)}</p>`:''}`).join('')}</section>`)}
function modHTML(){const t=MZ[prog.id].tipo;return t==='calendario'?calHTML():t==='cupones'?cupHTML():msgHTML()}
function textoMsg(n){let j=0;for(const g of PC[prog.id].grupos)for(const x of g.items){if(j++===n)return x.m.replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,'')}return ''}
function engancharMod(){
  const s=document.getElementById('pg-salir');if(s)s.onclick=salirPrograma;
  $app.querySelectorAll('[data-nq]').forEach(i=>i.onchange=()=>{const v=mst('nuestro',{});v[i.dataset.nq]=i.value.slice(0,140);store.set('nuestro-'+prog.id,v)});
  $app.querySelectorAll('[data-acc]').forEach(b=>b.onclick=async()=>{const n=+b.dataset.n,a=b.dataset.acc,ahora=new Date().toISOString();
    if(a==='ir'){const el=document.getElementById('sem-'+n);if(el){el.querySelector('details').open=true;el.scrollIntoView({behavior:'smooth',block:'center'})}return}
    if(a==='copy'){const t=textoMsg(n);try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(_){}x.remove()}b.textContent='✓ '+MU().copiado;return}
    const key={sem:'prog',cup:'cup',msg:'msg'}[a];let st=mst(key,key==='prog'?{hechos:{}}:{});const o=key==='prog'?st.hechos:st;const idx=key==='prog'?n:n;
    if(o[idx])delete o[idx];else{o[idx]=ahora;vibrar(60)}
    store.set(key+'-'+prog.id,st);const y=window.scrollY;prog.keep=true;pintar();try{window.scrollTo(0,y)}catch(e){}
    if(a==='sem'){const d=document.querySelector(`#sem-${n} details`);if(d)d.open=true}});
}
const pintarMotor=pintar;
pintar=function(){
  if(prog&&PC[prog.id]){const t=MZ[prog.id].tipo;$app.dataset.vista=t;if(t!=='programa'){$app.innerHTML=`<div class="vista">${modHTML()}</div>`;if(!prog.keep)try{window.scrollTo(0,0)}catch(e){}prog.keep=false;engancharMod();return}
    $app.innerHTML=`<div class="vista">${progHTML()}</div>`;try{window.scrollTo(0,0)}catch(e){}engancharPrograma();return}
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
async function comprasVivas(h){try{const r=await fetch(`https://2-25-162-96.sslip.io/ns/compras?app=${CONFIG.id}&h=${h}`,{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!r.ok)return null;const d=await r.json();return Array.isArray(d.ids)?d.ids.filter(x=>typeof x==='string'):null}catch{return null}}
const refDev=()=>{try{return localStorage.getItem('ns-dev')||''}catch(e){return ''}};
  async function porPago(){const r=refDev();if(!r)return null;try{const x=await fetch('https://2-25-162-96.sslip.io/ns/compras?app='+CONFIG.id+'&ref='+encodeURIComponent(r),{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!x.ok)return null;const d=await x.json();return d&&d.h?d:null}catch(e){return null}}
let esperasCompra=[4000,8000,20000,40000];
function reintentarCompras(hay){if(hay||!esperasCompra.length)return;setTimeout(()=>{if(!document.hidden)purchases()},esperasCompra.shift());}
async function purchases(){
  const pp=await porPago();
  if(pp){if(!store.get('identity',null)){store.set('identity',pp.h);applyGrants(pp.ids);if(!(prog&&prog.pant==='sesion'))pintar()}else applyGrants(pp.ids);}
  const hash=store.get('identity',null); if(!hash){if(Date.now()-(+localStorage.getItem('ns-pago')||0)<36e5)reintentarCompras(0);return}
  try{
    // 27/12: primero el VPS (compra recien pagada, al instante); el archivo publicado queda de respaldo.
    const [vivo,data]=await Promise.all([comprasVivas(hash),fetch(`compras/${CONFIG.id}.json`,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]);
    if(!vivo&&(!data||typeof data!=='object'||Array.isArray(data)))throw new Error('purchases unavailable');
    const ids=[...new Set([...(vivo||[]),...((data&&data[hash])||[])])];
    reintentarCompras(ids.length);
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
window.__app={tengo:()=>desbloqueados()};
init().catch(()=>{status.textContent=ui.error});

}
