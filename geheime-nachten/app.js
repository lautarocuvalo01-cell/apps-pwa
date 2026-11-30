import {startEngine} from './engine.js';
const requested=new URLSearchParams(location.search).get('tienda')||'pecado-nl';
const id=/^[a-z0-9-]+$/.test(requested)?requested:'pecado-nl';
try{
  const configResponse=await fetch(`config/${id}.json`);
  if(!configResponse.ok)throw new Error('config');
  const config=await configResponse.json();
  const contentResponse=await fetch(config.contenido);
  if(!contentResponse.ok)throw new Error('content');
  const content=await contentResponse.json();
  document.title=config.marca;document.documentElement.lang=config.locale;
  Object.entries(config.colores).forEach(([key,value])=>document.documentElement.style.setProperty('--'+key,value));
  startEngine(config,content);
  if('serviceWorker' in navigator){await navigator.serviceWorker.register('./sw.js',{scope:'./'});}
}catch{
  document.getElementById('access-status').textContent='De app kan niet worden geladen. Controleer je verbinding en probeer het opnieuw.';
}
