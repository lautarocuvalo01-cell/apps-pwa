// 21/12 medicion de uso de las apps (Pecado y Casos) -> receptor VPS /ns/evento. Anonimo: id de dispositivo al azar, sin mail.
(()=>{try{
  const id=document.documentElement.dataset.app||location.pathname.split('/').filter(Boolean)[0]||'app';
  const fam=/^casos|case|dosare|spisy|ejfeli|polnocy/.test(id)?'casos':'pecado';
  const RX='https://2-25-162-96.sslip.io/ns/evento';
  const L=localStorage,S=sessionStorage;
  let dev=L.getItem('ns-dev'),nuevo=false;
  if(!dev){dev=Math.random().toString(36).slice(2)+Date.now().toString(36);L.setItem('ns-dev',dev);nuevo=true}
  const solo=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
  const ua=navigator.userAgent,plat=/iphone|ipad|ipod/i.test(ua)?'ios':/android/i.test(ua)?'android':'pc';
  const seg=location.pathname.split('/').filter(Boolean)[0]||id;const base={app:id,tienda:seg,familia:fam,idioma:(document.documentElement.lang||'').slice(0,5),dev,solo,plat};
  const m=(t,x)=>{try{fetch(RX,{method:'POST',body:JSON.stringify(Object.assign({t,ts:Date.now()},base,x||{})),keepalive:true}).catch(()=>{})}catch(e){}};
  const k='ns-ses-'+id,ult=+S.getItem(k)||0;
  if(Date.now()-ult>30*60e3){m('sesion',{nuevo,push:typeof Notification!=='undefined'?Notification.permission:'na'})}
  S.setItem(k,Date.now());
  addEventListener('appinstalled',()=>m('instalada'));
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    if(/^https:\/\/buy\.stripe\.com\//.test(a.href)){try{const x=new URL(a.href);x.searchParams.set('client_reference_id',dev);a.href=x.href;L.setItem('ns-pago',Date.now())}catch(_){}}
    const h=a.href;if(/checkout|impultienda|stripe|whop|\/pay|buy\.|shop/i.test(h)&&!h.startsWith(location.origin))m('clic_compra',{dest:h.slice(0,120)})},true);
}catch(e){}})();
