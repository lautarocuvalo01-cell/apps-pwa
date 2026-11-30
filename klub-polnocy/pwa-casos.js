// Capa PWA para la app de Casos (30/11): mail -> hash -> compras/<id>.json -> desbloquearLista(ids, llaves); instalar; sin red.
(async()=>{
  const id=document.documentElement.dataset.app;
  const LS='pwa-'+id+'-',get=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v?JSON.parse(v):d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let C;try{C=await (await fetch('config/'+id+'.json')).json()}catch(e){return}
  const u=C.ui;
  const st=document.createElement('p');st.id='pwa-status';st.setAttribute('role','status');document.body.prepend(st);
  async function sha(v){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  async function compras(){const h=get('identity',null);if(!h)return;
    try{const r=await fetch('compras/'+id+'.json',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();const ids=Array.isArray(d[h])?d[h].filter(x=>typeof x==='string'):[];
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
  addEventListener('online',compras);addEventListener('offline',()=>st.textContent=u.offline);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)compras()});
  const linkAbre=new URLSearchParams(location.search).get('abrir');
  if(!get('identity',null)&&!get('skip',0)&&!linkAbre)gate();else await compras();
  if('serviceWorker' in navigator){try{await navigator.serviceWorker.register('./sw.js',{scope:'./'})}catch(e){}}
})();
