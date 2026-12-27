// 21/12 avisos push + opinion para las apps de Pecado (receptor VPS /ns/suscribir y /ns/resena; solo hash del mail).
(async()=>{
  const id=document.documentElement.dataset.app;let C;try{C=await (await fetch('config/'+id+'.json')).json()}catch(e){return}
  const u=C.fans;if(!u)return;
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LS='pwa-'+id+'-',get=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v?JSON.parse(v):d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
  const RX='https://2-25-162-96.sslip.io/ns',VAPID='BGVOfOlSP_fQ8dGxwEy3QcgHrFDb66tG_b7YGiNledQ3A0E0Gj7Lu3codwx26i88VCMAfomRfUjBzz3wvyQhxNw';
  const mandar=(r,o)=>fetch(RX+r,{method:'POST',body:JSON.stringify(o),keepalive:true}).then(x=>x.ok).catch(()=>false);
  for(let i=0;i<50&&!document.getElementById('install');i++)await new Promise(r=>setTimeout(r,200));
  const tb=document.getElementById('toolbar');if(!tb)return;
  const st=document.getElementById('access-status')||document.createElement('p');
  const avisar=t=>{st.textContent=t;st.scrollIntoView({behavior:'smooth',block:'center'})};
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),solo=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  // 27/12 (dueno): opinion por partes (diseno, facilidad, casos/cartas) + "me falta algo" + aviso UNA vez y nunca en medio del juego
  const op=document.createElement('section');op.id='pwa-op';
  const armarOp=(op,fin)=>{let est=0,envio=false;const asp={};
    op.innerHTML=`<h2>${esc(u.opTit)}</h2><p>${esc(u.opSub)}</p><div class="pwa-est">${[1,2,3,4,5].map(n=>`<button type="button" data-e="${n}" aria-label="${n}">★</button>`).join('')}</div>${u.opA1?[['diseno',u.opA1],['facilidad',u.opA2],['contenido',u.opA3]].map(([k,t])=>`<div class="pwa-asp"><span>${esc(t)}</span><i>${['😞','😐','😍'].map((c,n)=>`<button type="button" data-a="${k}" data-v="${n+1}" aria-label="${esc(t)} ${n+1}/3">${c}</button>`).join('')}</i></div>`).join('')+`<label class="pwa-falta"><input type="checkbox"> <span>${esc(u.opFalta)}</span></label>`:''}<textarea maxlength="2000" rows="3" placeholder="${esc(u.opPh)}"></textarea><button type="button" class="pwa-op-env">${esc(u.opEnviar)}</button><p class="pwa-op-msg" role="status"></p>`;
    const msg=op.querySelector('.pwa-op-msg'),falta=op.querySelector('.pwa-falta input');
    op.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{est=+b.dataset.e;op.querySelectorAll('[data-e]').forEach(x=>x.classList.toggle('on',+x.dataset.e<=est))});
    op.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{asp[b.dataset.a]=+b.dataset.v;op.querySelectorAll(`[data-a="${b.dataset.a}"]`).forEach(x=>x.classList.toggle('on',x===b))});
    op.querySelector('.pwa-op-env').onclick=async()=>{const f=!!(falta&&falta.checked);if(!est&&!f){msg.textContent=u.opElegi;return}if(envio)return;envio=true;const ta=op.querySelector('textarea');
      const ok=await mandar('/resena',{tienda:C.tienda||location.pathname.split('/').filter(Boolean)[0],app:id,familia:'pecado',idioma:C.idioma,estrellas:est||null,aspectos:asp,falta:f,texto:ta.value.trim(),comprador:!!get('identity',null),compra:f?(get('identity',null)||''):'',dev:localStorage.getItem('ns-dev')||'',donde:fin?'aviso':'pagina',ts:Date.now(),url:location.host+location.pathname});
      envio=false;if(!ok){msg.textContent=u.error||'⚠️';return}
      set('opino',Date.now());ta.value='';msg.textContent=u.opGracias;if(fin)setTimeout(fin,1600)}};
  armarOp(op,null);tb.after(op);
  const pedirOp=()=>{if(!u.opLuego||get('opino',0)||Date.now()-get('opPidio',0)<21*864e5||document.getElementById('pwa-gate')||document.getElementById('pwa-pop'))return;set('opPidio',Date.now());
    const p=document.createElement('div');p.id='pwa-pop';const s=document.createElement('section');s.className='pwa-op';p.append(s);const cerrar=()=>p.remove();armarOp(s,cerrar);
    const n=document.createElement('button');n.type='button';n.className='pwa-luego';n.textContent=u.opLuego;n.onclick=cerrar;s.append(n);p.onclick=e=>{if(e.target===p)cerrar()};document.body.append(p)};
  {const hoy=new Date().toDateString();let n=get('dias',0);if(get('ultDia','')!==hoy){n++;set('dias',n);set('ultDia',hoy);if(n>=2)setTimeout(pedirOp,1200)}}
  const mk=(t,f)=>{const b=document.createElement('button');b.className='btn btn-texto';b.textContent=t;b.onclick=f;tb.prepend(b);return b};
  mk(u.opBtn,()=>op.scrollIntoView({behavior:'smooth'}));
  const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
  const kb=k=>btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const pushOk='PushManager' in window&&'serviceWorker' in navigator&&'Notification' in window;
  if(!(pushOk||(ios&&!solo)))return;
  const bn=mk(get('avisos',0)&&pushOk&&Notification.permission==='granted'?u.avisosOk:u.avisos,async()=>{
    if(!pushOk)return avisar(u.avisosIos);
    if(await Notification.requestPermission()!=='granted')return avisar(u.avisosNo);
    try{const reg=await navigator.serviceWorker.ready;const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
      const ok=await mandar('/suscribir',{endpoint:sub.endpoint,p256dh:kb(sub.getKey('p256dh')),auth:kb(sub.getKey('auth')),app:id,familia:'pecado',tienda:C.tienda||location.pathname.split('/').filter(Boolean)[0],idioma:C.idioma,comprador:get('identity',null)||'',url:location.origin+location.pathname});
      if(ok){set('avisos',1);bn.textContent=u.avisosOk;avisar(u.avisosOk)}}catch(e){avisar(u.avisosNo)}});
  bn.id='pwa-av';
})();
