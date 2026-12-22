/* Radiografía de clubes · funciona sin conexión. Generado por tools/armar.mjs: no editar a mano. */
const V='380c7f36fc',APP='rc-app-'+V,FOTOS='rc-fotos',MAXF=140;
const SHELL=["./","css/app.css?v=380c7f36fc","js/core.js?v=380c7f36fc","js/datos.js?v=380c7f36fc","js/globo.js?v=380c7f36fc","js/vistas.js?v=380c7f36fc","js/club.js?v=380c7f36fc","js/radar.js?v=380c7f36fc","js/reunion.js?v=380c7f36fc","js/ia.js?v=380c7f36fc","js/app.js?v=380c7f36fc","vendor/globe.gl.min.js","geo/world.json","img/earth.jpg","img/topo.jpg","manifest.webmanifest","icons/icon-192.png","icons/apple-touch-icon.png","icons/favicon.png","fonts/barlow-400.woff2","fonts/barlow-500.woff2","fonts/barlow-600.woff2","fonts/barlow-condensed-600.woff2","fonts/barlow-condensed-700.woff2"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(APP);await c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rc-app-')&&k!==APP)await caches.delete(k);await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({v:V})})())});
/* las páginas van primero a la red (así llega siempre la última versión) y, si no hay conexión, a la copia guardada */
async function page(req){const c=await caches.open(APP);const saved=()=>c.match('./',{ignoreSearch:true});
 try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),3500);const r=await fetch(req.url,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);if(r.ok)return r;return (await saved())||r}catch(e){return (await saved())||Response.error()}}
async function asset(req){const c=await caches.open(APP);const h=await c.match(req);if(h)return h;const r=await fetch(req);if(r.ok&&r.type==='basic')c.put(req,r.clone()).catch(()=>{});return r}
async function foto(req){const c=await caches.open(FOTOS);const h=await c.match(req.url);if(h)return h;const r=await fetch(req.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)c.put(req.url,r.clone()).then(async()=>{const k=await c.keys();for(let i=0;i<k.length-MAXF;i++)await c.delete(k[i])}).catch(()=>{});return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.hostname==='upload.wikimedia.org'){e.respondWith(foto(q));return}
 if(u.origin!==location.origin)return;
 if(q.mode==='navigate'){e.respondWith(page(q));return}
 if(/\/data\//.test(u.pathname)||/\/sw\.js$/.test(u.pathname))return;
 e.respondWith(asset(q))});
