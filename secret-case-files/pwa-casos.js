// Capa PWA para la app de Casos (30/11): mail -> hash -> compras/<id>.json -> desbloquearLista(ids, llaves); instalar; sin red.
(async()=>{
  const id=document.documentElement.dataset.app;
  const LS='pwa-'+id+'-',get=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v?JSON.parse(v):d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let C;try{C=await (await fetch('config/'+id+'.json')).json()}catch(e){return}
  const u=C.ui;
  const st=document.createElement('p');st.id='pwa-status';st.setAttribute('role','status');document.body.prepend(st);
  async function sha(v){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  // 27/12: el VPS sabe al instante lo recien pagado; el archivo publicado queda de respaldo.
  const refDev=()=>{try{return localStorage.getItem('ns-dev')||''}catch(e){return ''}};
  async function porPago(){const r=refDev();if(!r)return null;try{const x=await fetch('https://2-25-162-96.sslip.io/ns/compras?app='+id+'&ref='+encodeURIComponent(r),{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!x.ok)return null;const d=await x.json();return d&&d.h?d:null}catch(e){return null}}
  const esperas=[4000,8000,20000,40000];
  async function vivas(h){try{const r=await fetch('https://2-25-162-96.sslip.io/ns/compras?app='+id+'&h='+h,{cache:'no-store',signal:AbortSignal.timeout(4000)});if(!r.ok)return null;const j=await r.json();return Array.isArray(j.ids)?j.ids:null}catch(e){return null}}
  async function compras(){const pp=await porPago();if(pp){if(!get('identity',null)){set('identity',pp.h);document.getElementById('pwa-gate')?.remove()}if(pp.ids.length&&window.desbloquearLista)await window.desbloquearLista(pp.ids,C.llaves||{})}const h=get('identity',null);if(!h){if(esperas.length&&Date.now()-(+localStorage.getItem('ns-pago')||0)<36e5)setTimeout(()=>{if(!document.hidden)compras()},esperas.shift());return}
    try{const [v,d]=await Promise.all([vivas(h),fetch('compras/'+id+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]);if(!v&&!d)throw 0;const ids=[...new Set([...(v||[]),...(d&&Array.isArray(d[h])?d[h]:[])])].filter(x=>typeof x==='string');
      if(!ids.length&&esperas.length)setTimeout(()=>{if(!document.hidden)compras()},esperas.shift());
      st.textContent=ids.length?'':u.empty;if(ids.length&&window.desbloquearLista)await window.desbloquearLista(ids,C.llaves||{});}
    catch(e){st.textContent=navigator.onLine?u.error:u.offline}}
  function gate(){const g=document.createElement('div');g.id='pwa-gate';
    g.innerHTML=`<div class="pwa-g"><p class="pwa-g-m">${esc(C.marca)}</p><h1>${esc(u.emailTitle)}</h1><p>${esc(u.emailSub)}</p><form><label for="pwa-mail">${esc(u.emailLabel)}</label><input id="pwa-mail" type="email" autocomplete="email" required maxlength="254"><button type="submit">${esc(u.continue)}</button></form><p class="pwa-g-p">${esc(u.privacy)}</p><button class="pwa-g-s" type="button">${esc(u.skip||'')}</button></div>`;
    document.body.append(g);
    g.querySelector('form').onsubmit=async e=>{e.preventDefault();const i=g.querySelector('input'),v=i.value.trim().toLowerCase();if(!v)return;set('identity',await sha(v+C.sal));i.value='';g.remove();await compras()};
    g.querySelector('.pwa-g-s').onclick=()=>{set('skip',1);g.remove()};}
  const tb=document.createElement('nav');tb.id='pwa-bar';
  tb.innerHTML=`<button id="pwa-inst">${esc(u.install)}</button><button id="pwa-ref">${esc(u.refresh)}</button><button id="pwa-chg">${esc(u.change)}</button>`;document.body.append(tb);
  let prompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});
  tb.querySelector('#pwa-ref').onclick=compras;tb.querySelector('#pwa-chg').onclick=gate;
  tb.querySelector('#pwa-inst').onclick=async()=>{if(prompt){const e=prompt;prompt=null;await e.prompt();return}
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);const h=document.createElement('div');h.id='pwa-hoja';
    h.innerHTML=`<div class="pwa-g"><h1>${esc(u.install)}</h1><p>${esc(ios?u.ios:u.installOther)}</p><button type="button">${esc(u.close)}</button></div>`;document.body.append(h);h.querySelector('button').onclick=()=>h.remove()};

  // 21/12 avisos push + opinion (receptor VPS /ns/suscribir y /ns/resena; solo hash del mail, nunca el mail)
  const RX='https://2-25-162-96.sslip.io/ns',VAPID='BGVOfOlSP_fQ8dGxwEy3QcgHrFDb66tG_b7YGiNledQ3A0E0Gj7Lu3codwx26i88VCMAfomRfUjBzz3wvyQhxNw';
  const mandar=(r,o)=>fetch(RX+r,{method:'POST',body:JSON.stringify(o),keepalive:true}).then(x=>x.ok).catch(()=>false);
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),solo=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  // 27/12 (dueno): opinion por partes (diseno, facilidad, casos/cartas) + "me falta algo" + aviso UNA vez y nunca en medio del juego
  const op=document.createElement('section');op.id='pwa-op';
  const armarOp=(op,fin)=>{let envio=false;const asp={};
    op.innerHTML=`<h2>${esc(u.opTit)}</h2><p>${esc(u.opSub)}</p><textarea maxlength="2000" rows="4" aria-label="${esc(u.opPh)}" placeholder="${esc(u.opPh)}"></textarea>${u.opA1?[['diseno',u.opA1],['facilidad',u.opA2],['contenido',u.opA3]].map(([k,t])=>`<div class="pwa-asp"><span>${esc(t)}</span><i>${['😞','😐','😍'].map((c,n)=>`<button type="button" data-a="${k}" data-v="${n+1}" aria-label="${esc(t)} ${n+1}/3">${c}</button>`).join('')}</i></div>`).join('')+`<label class="pwa-falta"><input type="checkbox"> <span>${esc(u.opFalta)}</span></label>`:''}<button type="button" class="pwa-op-env">${esc(u.opEnviar)}</button><p class="pwa-op-msg" role="status"></p>`;
    const msg=op.querySelector('.pwa-op-msg'),falta=op.querySelector('.pwa-falta input');
    op.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{asp[b.dataset.a]=+b.dataset.v;op.querySelectorAll(`[data-a="${b.dataset.a}"]`).forEach(x=>x.classList.toggle('on',x===b))});
    op.querySelector('.pwa-op-env').onclick=async()=>{const f=!!(falta&&falta.checked);const ta=op.querySelector('textarea');if(!ta.value.trim()&&!f){msg.textContent=u.opPh;ta.focus();return}if(envio)return;envio=true;
      const ok=await mandar('/resena',{tienda:C.tienda,app:id,familia:'casos',idioma:C.idioma,estrellas:null,aspectos:asp,falta:f,texto:ta.value.trim(),comprador:!!get('identity',null),compra:f?(get('identity',null)||''):'',dev:localStorage.getItem('ns-dev')||'',donde:fin?'aviso':'pagina',ts:Date.now(),url:location.host+location.pathname});
      envio=false;if(!ok){msg.textContent=u.error||'⚠️';return}
      set('opino',Date.now());ta.value='';msg.textContent=u.opGracias;if(fin)setTimeout(fin,1600);if(f&&!get('identity',null))setTimeout(gate,1700)}};
  armarOp(op,null);document.body.append(op);
  const pedirOp=()=>{if(!u.opLuego||get('opino',0)||Date.now()-get('opPidio',0)<21*864e5||document.getElementById('pwa-gate')||document.getElementById('pwa-pop'))return;set('opPidio',Date.now());
    const p=document.createElement('div');p.id='pwa-pop';const s=document.createElement('section');s.className='pwa-op';p.append(s);const cerrar=()=>p.remove();armarOp(s,cerrar);
    const n=document.createElement('button');n.type='button';n.className='pwa-luego';n.textContent=u.opLuego;n.onclick=cerrar;s.append(n);p.onclick=e=>{if(e.target===p)cerrar()};document.body.append(p)};
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#resuelto'))setTimeout(pedirOp,2500)},true);
  const bo=document.createElement('button');bo.textContent=String(u.opBtn).replace('⭐','💬');bo.onclick=()=>op.scrollIntoView({behavior:'smooth'});tb.prepend(bo);
  const bn=document.createElement('button');bn.id='pwa-av';
  const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
  const kb=k=>btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const pushOk='PushManager' in window&&'serviceWorker' in navigator&&'Notification' in window;
  if(pushOk||(ios&&!solo)){bn.textContent=get('avisos',0)&&pushOk&&Notification.permission==='granted'?u.avisosOk:u.avisos;tb.prepend(bn)}
  bn.onclick=async()=>{
    if(!pushOk){st.textContent=u.avisosIos;st.scrollIntoView({behavior:'smooth'});return}
    const p=await Notification.requestPermission();if(p!=='granted'){st.textContent=u.avisosNo;return}
    try{const reg=await navigator.serviceWorker.ready;const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
      const ok=await mandar('/suscribir',{endpoint:sub.endpoint,p256dh:kb(sub.getKey('p256dh')),auth:kb(sub.getKey('auth')),app:id,familia:'casos',tienda:C.tienda,idioma:C.idioma,comprador:get('identity',null)||'',url:location.origin+location.pathname});
      if(ok){set('avisos',1);bn.textContent=u.avisosOk;st.textContent=u.avisosOk}else st.textContent=u.error}
    catch(e){st.textContent=u.avisosNo}};
  addEventListener('online',compras);addEventListener('offline',()=>st.textContent=u.offline);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)compras()});
  const linkAbre=new URLSearchParams(location.search).get('abrir');
  if(!get('identity',null)&&!get('skip',0)&&!linkAbre)gate();await compras();
  if('serviceWorker' in navigator){try{await navigator.serviceWorker.register('./sw.js',{scope:'./'})}catch(e){}}
})();
