// 28/12 (dueno): banner de inicio tipo Mercado Libre + pagina interna con los extras que la persona NO compro, a precio de un dia.
// Uno solo para Pecado, Casos y Mesa. Datos: promo/<app>.json. La oferta es real: vale el dia que se muestra y no vuelve por DIAS_PAUSA dias.
(async()=>{
  const yo=document.currentScript,DP=window.__promoDatos,id=DP?.id||yo?.dataset.app||document.documentElement.dataset.app;if(!id)return;
  const base=yo?.dataset.base||'./';
  let P=DP;if(!P)try{const r=await fetch(base+'promo/'+id+'.json',{cache:'no-cache'});if(!r.ok)return;P=await r.json()}catch(e){return}
  const RTL=/^(ar|he)/.test(P.locale),T=P.txt,DIAS_PAUSA=21,LS='promo-'+id+'-';
  const get=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v?JSON.parse(v):d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const f=(t,o)=>esc(t).replace(/\{(\w+)\}/g,(m,k)=>o&&k in o?(k==='nombre'||k==='extra'||k==='fecha'?esc(o[k]):`<b class="pb-nb">${esc(o[k])}</b>`):m);
  const url=u=>{if(!u)return '';try{const x=new URL(u,new URL(base,location.href));if(!/^https?:$/.test(x.protocol))return '';return x.href}catch(e){return ''}};
  const F={
    pecado:{lista:()=>!!window.__app&&!document.getElementById('email-gate'),tengo:()=>window.__app.tengo(),
      donde:()=>{const a=document.getElementById('app');return a&&a.dataset.vista==='inicio'?a.querySelector('.vista')||a:null}},
    casos:{lista:()=>!document.getElementById('pwa-gate'),tengo:()=>{try{return Object.keys(JSON.parse(localStorage.getItem('ta-'+P.slug+'-llaves')||'{}'))}catch(e){return []}},
      donde:()=>{const h=document.querySelector('#ta .hero');return h?h.parentElement:null},antes:'.hero'},
    mesa:{lista:()=>!!window.__sat,tengo:()=>window.__sat.S.abiertos,donde:()=>window.__sat.vista()==='casa'?document.querySelector('#sat-app .sat-vista'):null,antes:'.sat-mesa-fila'}
  }[P.familia];if(!F)return;
  const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const FX={sq:[['e diel','e hënë','e martë','e mërkurë','e enjte','e premte','e shtunë'],['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor']],
    mk:[['недела','понеделник','вторник','среда','четврток','петок','сабота'],['јануари','февруари','март','април','мај','јуни','јули','август','септември','октомври','ноември','декември']]}[P.locale.slice(0,2)];
  const fecha=()=>FX?FX[0][new Date().getDay()]+', '+new Date().getDate()+' '+FX[1][new Date().getMonth()]:new Date().toLocaleDateString(P.locale,{weekday:'long',day:'numeric',month:'long'});
  const plata=n=>{const t=P.dec?n.toFixed(2):String(Math.round(n));let[e,d]=t.split('.');e=e.replace(/\B(?=(\d{3})+(?!\d))/g,P.miles||'');return P.formato.replace('{n}',d?e+(P.coma||',')+d:e)};
  const mandar=(t,x)=>{try{let dev=localStorage.getItem('ns-dev')||'';fetch('https://2-25-162-96.sslip.io/ns/evento',{method:'POST',keepalive:true,body:JSON.stringify({t,app:id,familia:P.familia,idioma:P.locale,dev,ts:Date.now(),...x})}).catch(()=>{})}catch(e){}};
  const faltan=()=>{const y=new Set(F.tengo());return P.items.filter(i=>!y.has(i.id)&&!(i.cubre||[]).some(c=>y.has(c)))};
  const suma=L=>L.reduce((a,i)=>a+i.valor,0);
  // Un dia por vuelta: el primero en que la app se abre con algo por comprar; despues descansa DIAS_PAUSA dias.
  function vigente(){const L=faltan();if(!P.pack.link||L.length<2||suma(L)<P.pack.valor*1.3)return null;
    let d=get('dia','');if(d!==hoy()){if(d&&(Date.now()-Date.parse(d+'T12:00:00'))/864e5<DIAS_PAUSA)return null;d=hoy();set('dia',d)}
    return {L,total:suma(L)}}
  const nombre=()=>String(get('nombre','')||'').trim();
  let visto='',cerrado=null,borrador='';
  const reg=()=>{const n=nombre();return n?f(T.reg_n,{nombre:n}):esc(T.reg)};
  const precios=o=>`<span class="pb-p"><b dir="ltr">${esc(P.pack.precio)}</b><s>${esc(plata(o.total))}</s><em dir="ltr">-${Math.round((1-P.pack.valor/o.total)*100)}%</em></span>`;
  function lamina(o){
    return `<button type="button" class="pb-l" data-pb="oferta"><img src="${esc(url(P.foto))}" alt="" style="object-position:${esc(P.fotoPos||'50% 60%')}"><span class="pb-v"></span><span class="pb-t">
      <small>${f(T.hoy,{fecha:fecha()})}</small><strong>${reg()}</strong>${precios(o)}<span class="pb-b">${esc(T.ver_r)} ${RTL?'←':'→'}</span></span></button>`}
  function destacado(L){const i=L.find(x=>x.id===P.estrella)||L[0];if(!i)return '';
    return `<button type="button" class="pb-l pb-l2" data-pb="extra" data-i="${esc(i.id)}"><img class="pb-fondo" src="${esc(url(P.foto2||P.foto))}" alt=""><span class="pb-v"></span><img class="pb-prod" src="${esc(url(i.img))}" alt=""><span class="pb-t"><strong>${esc(i.nombre)}</strong><span class="pb-d">${esc(i.desc)}</span><span class="pb-b">${esc(T.ver)} · ${esc(i.precio)}</span></span></button>`}
  // Vuelve de pagar o entra con un link de acceso: no se tapa lo que acaba de abrir. ?verregalo=1 la muestra aunque este en pausa (para revisar).
  const llego=(()=>{try{return new URL(performance.getEntriesByType('navigation')[0].name).search}catch(e){return location.search}})();
  let salio=/[?&](abrir|gekocht|ll|imprimir)=/.test(llego),firma='';if(/[?&]verregalo=1/.test(llego))set('dia',hoy());
  const sat=()=>P.familia==='mesa'?document.getElementById('sat'):null;
  function nomForm(alGuardar){const fm=document.createElement('form');fm.className='pb-n';fm.innerHTML=`<label for="pb-nom">${esc(T.nom_q)}</label><span><input id="pb-nom" maxlength="20" autocomplete="given-name" autocapitalize="words" enterkeyhint="done"><button>${esc(T.nom_ok)}</button></span>`;
    const c=fm.querySelector('input');c.value=borrador;c.oninput=()=>{borrador=c.value};
    fm.onsubmit=e=>{e.preventDefault();const v=c.value.replace(/[<>{}]/g,'').trim().slice(0,20);if(!v){c.focus();return}set('nombre',v);c.blur();alGuardar()};return fm}
  function sacar(){const g=document.querySelector('.pr');if(!g)return;g.remove();firma='';document.documentElement.classList.remove('pr-on');const R=sat();if(R)R.dataset.nav=/^(casa|cofre|favs|mas|imprimir|libro)$/.test(R.dataset.vista)||(R.dataset.vista==='jugar'&&matchMedia('(min-width:900px)').matches)?'1':'0'}
  function regalo(){
    if(salio)return;const o=vigente();if(!o){sacar();return}
    const R=sat();if(R){if(R.dataset.nav!=='1')R.dataset.nav='1';const c=R.querySelector('#sat-nav [data-v="casa"]');if(c&&!R.querySelector('#sat-nav [aria-current]'))c.setAttribute('aria-current','page')}
    const k=o.L.map(i=>i.id).join()+nombre();if(firma===k&&document.querySelector('.pr'))return;
    const v=document.querySelector('.pr'),nuevo=!v;if(v)v.remove();firma=k;
    const d=document.createElement('section');d.className='pr pb-'+P.familia;d.setAttribute('aria-label',T.reg);
    d.innerHTML=`<div class="pr-in"><div class="pr-foto"><img src="${esc(url(P.foto))}" alt="" style="object-position:${esc(P.fotoPos||'50% 60%')}"><i></i></div>
      <div class="pr-tx"><p class="pr-f">${f(T.hoy,{fecha:fecha()})}</p><h1>${reg()}</h1><p class="pr-s">${f(T.tit,{precio:P.pack.precio})}</p>
      <div class="pr-m" aria-hidden="true">${o.L.slice(0,o.L.length>5?4:5).map(i=>`<img src="${esc(url(i.img))}" alt="">`).join('')}${o.L.length>5?`<b dir="ltr">+${o.L.length-4}</b>`:''}</div>
      ${precios(o)}<button type="button" class="pl-b pr-v">${esc(T.ver_r)}</button><div class="pr-n"></div><button type="button" class="pr-j">${esc(T.jugar)}</button></div></div>`;
    if(!nombre())d.querySelector('.pr-n').append(nomForm(()=>{regalo();document.querySelectorAll('.pb').forEach(e=>e.remove());pintar()}));
    d.querySelector('.pr-v').onclick=()=>{mandar('banner_toca',{prod:'pack'});abrir()};
    d.querySelector('.pr-j').onclick=()=>{salio=true;mandar('regalo_jugar',{});sacar();try{scrollTo(0,0)}catch(e){}};
    document.documentElement.classList.add('pr-on');document.body.append(d);if(R)d.style.setProperty('--pr-nav',(document.getElementById('sat-nav').offsetHeight||66)+'px');
    if(R&&nuevo&&!R.dataset.prNav){R.dataset.prNav='1';document.getElementById('sat-nav').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||!document.querySelector('.pr'))return;if(b.dataset.v==='casa'){e.stopPropagation();return}salio=true;sacar()},true)}
    if(nuevo)mandar('banner_ve',{prod:'regalo'});
  }
  function pintar(){
    if(!F.lista()){sacar();return}regalo();const z=F.donde();document.documentElement.classList.toggle('pb-hoy',!!(z&&get('dia','')===hoy()&&faltan().length>1));
    if(!z||z.querySelector(':scope > .pb'))return;
    const o=vigente(),L=faltan();document.documentElement.classList.toggle('pb-hoy',!!o);if(!L.length)return;
    const s=document.createElement('section');s.className='pb pb-'+P.familia;const ls=[o?lamina(o):'',destacado(L)].filter(Boolean);
    s.innerHTML=`<div class="pb-car">${ls.join('')}</div>${ls.length>1?`<div class="pb-pts" aria-hidden="true">${ls.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}`;
    const a=F.antes&&z.querySelector(F.antes);a?a.before(s):z.prepend(s);
    const car=s.querySelector('.pb-car'),pts=s.querySelectorAll('.pb-pts i');
    car.addEventListener('scroll',()=>{const k=Math.round(Math.abs(car.scrollLeft)/car.clientWidth);pts.forEach((p,i)=>p.classList.toggle('on',i===k))},{passive:true});
    s.querySelectorAll('[data-pb]').forEach(b=>b.onclick=e=>{e.stopPropagation();mandar('banner_toca',{prod:b.dataset.i||'pack'});abrir(b.dataset.i)});
    if(o&&!nombre())s.append(nomForm(()=>{s.remove();pintar()}));
    const k=hoy()+(o?'o':'x');if(visto!==k){visto=k;mandar('banner_ve',{prod:o?'pack':'extra'})}
  }
  function abrir(foco){
    const o=vigente(),L=faltan();if(!L.length)return;const n=nombre(),mir=L.find(i=>i.id===get('miro',''));
    if(foco)set('miro',foco);
    const d=document.createElement('div');d.className='pl pb-'+P.familia;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',o?T.lista:T.solo_t);
    const orden=foco?[...L].sort((a,b)=>(b.id===foco)-(a.id===foco)):L;
    d.innerHTML=`<div class="pl-in"><button type="button" class="pl-x">${RTL?'→':'←'} ${esc(T.volver)}</button>
      ${o?`<div class="pl-h"><img src="${esc(url(P.foto))}" alt="" style="object-position:${esc(P.fotoPos||'50% 50%')}"><span class="pb-v"></span><p class="pl-f">${f(T.hoy,{fecha:fecha()})}</p></div>
      <h1>${n?f(T.tit_n,{nombre:n,precio:P.pack.precio}):f(T.tit,{precio:P.pack.precio})}</h1><p class="pl-lead">${mir?f(T.lead_x,{extra:mir.nombre}):esc(T.lead)}</p>
      <h2>${esc(T.lista)}</h2><ul class="pl-l">${L.map(i=>`<li><img src="${esc(url(i.img))}" alt="" loading="lazy"><span><b>${esc(i.nombre)}</b><small>${esc(i.desc)}</small></span><s>${esc(i.precio)}</s></li>`).join('')}</ul>
      <div class="pl-c"><p><span>${esc(T.sep)}</span><s>${esc(plata(o.total))}</s></p><p class="pl-g"><span>${esc(T.hoy_c)}</span><b>${esc(P.pack.precio)}</b></p></div>
      <a class="pl-b" data-c="pack" href="${esc(url(P.pack.link))}" rel="noopener noreferrer"><span>${f(T.quiero,{precio:P.pack.precio})}</span></a><p class="pl-s">${esc(T.seguro)}</p>`:''}
      ${o?`<details class="pl-u"${foco?' open':''}><summary>${esc(T.solo_t)}</summary>`:`<h1>${esc(T.solo_t)}</h1>`}
      <div class="pl-us">${orden.map(i=>`<article><img src="${esc(url(i.img))}" alt="" loading="lazy"><div><b>${esc(i.nombre)}</b><small>${esc(i.desc)}</small><a data-c="${esc(i.id)}" href="${esc(url(i.link))}" rel="noopener noreferrer">${esc(T.solo)} · ${esc(i.precio)}</a></div></article>`).join('')}</div>${o?'</details>':`<p class="pl-s">${esc(T.seguro)}</p>`}</div>`;
    const antes=document.activeElement,over=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';const z=document.querySelector('.pb');if(z)d.style.fontFamily=getComputedStyle(z).fontFamily;d.tabIndex=-1;document.body.append(d);d.focus({preventScroll:true});
    try{history.pushState({pl:1},'')}catch(e){}
    const cerrar=()=>{removeEventListener('popstate',cerrar);document.removeEventListener('keydown',tecla);d.remove();document.documentElement.style.overflow=over;cerrado=null;try{antes&&antes.focus({preventScroll:true})}catch(e){}};
    const tecla=e=>{if(e.key==='Escape')history.back()};cerrado=cerrar;addEventListener('popstate',cerrar);document.addEventListener('keydown',tecla);
    d.querySelector('.pl-x').onclick=()=>history.back();
    d.querySelectorAll('[data-c]').forEach(a=>a.onclick=()=>{set('miro',a.dataset.c==='pack'?get('miro',''):a.dataset.c);mandar('promo_paga',{prod:a.dataset.c})});
  }
  let q=0;const luego=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;pintar()})};
  new MutationObserver(luego).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-vista','data-nav']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){document.querySelectorAll('.pb').forEach(e=>e.remove());pintar()}});
  window.__promo={vigente,faltan,abrir,datos:P};pintar();
})();
