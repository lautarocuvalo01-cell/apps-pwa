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
  const op=document.createElement('section');op.id='pwa-op';let est=0;
  op.innerHTML=`<h2>${esc(u.opTit)}</h2><p>${esc(u.opSub)}</p><div class="pwa-est">${[1,2,3,4,5].map(n=>`<button type="button" data-e="${n}" aria-label="${n}">★</button>`).join('')}</div><textarea maxlength="2000" rows="4" placeholder="${esc(u.opPh)}"></textarea><button type="button" class="pwa-op-env">${esc(u.opEnviar)}</button><p class="pwa-op-msg" role="status"></p>`;
  tb.after(op);const msg=op.querySelector('.pwa-op-msg');
  op.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{est=+b.dataset.e;op.querySelectorAll('[data-e]').forEach(x=>x.classList.toggle('on',+x.dataset.e<=est))});
  op.querySelector('.pwa-op-env').onclick=async()=>{if(!est){msg.textContent=u.opElegi;return}const ta=op.querySelector('textarea');
    await mandar('/resena',{tienda:C.tienda||location.pathname.split('/').filter(Boolean)[0],app:id,familia:'pecado',idioma:C.idioma,estrellas:est,texto:ta.value.trim(),comprador:!!get('identity',null),ts:Date.now(),url:location.host+location.pathname});
    ta.value='';msg.textContent=u.opGracias};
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
