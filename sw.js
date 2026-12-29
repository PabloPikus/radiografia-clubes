/* Club360 · funciona sin conexión. Generado por tools/armar.mjs: no editar a mano. */
const V='83da8de285',APP='rc-app-'+V,FOTOS='rc-fotos',MAXF=140,ESCUDOS='rc-escudos',MAXE=2600;
const SHELL=["./","css/app.css?v=83da8de285","js/core.js?v=83da8de285","js/datos.js?v=83da8de285","js/globo.js?v=83da8de285","js/vistas.js?v=83da8de285","js/fed.js?v=83da8de285","js/gente.js?v=83da8de285","js/sponsors.js?v=83da8de285","js/club.js?v=83da8de285","js/radar.js?v=83da8de285","js/reunion.js?v=83da8de285","js/ia.js?v=83da8de285","js/app.js?v=83da8de285","vendor/globe.gl.min.js","geo/world.json","img/earth.jpg","img/topo.jpg","manifest.webmanifest","icons/club360-192.png","icons/club360-180.png","icons/club360-fav.png","fonts/barlow-400.woff2","fonts/barlow-500.woff2","fonts/barlow-600.woff2","fonts/barlow-condensed-600.woff2","fonts/barlow-condensed-700.woff2"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(APP);await c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rc-app-')&&k!==APP)await caches.delete(k);await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({v:V})})())});
/* las páginas van primero a la red (así llega siempre la última versión) y, si no hay conexión, a la copia guardada */
async function page(req){const c=await caches.open(APP);const saved=()=>c.match('./',{ignoreSearch:true});
 try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),3500);const r=await fetch(req.url,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);if(r.ok)return r;return (await saved())||r}catch(e){return (await saved())||Response.error()}}
async function asset(req){const c=await caches.open(APP);const h=await c.match(req);if(h)return h;const r=await fetch(req);if(r.ok&&r.type==='basic')c.put(req,r.clone()).catch(()=>{});return r}
/* fotos de estadios y escudos: se guardan aparte para verlos sin conexión */
const esEscudo=p=>/\/(120|250)px-/.test(p)||!/\/thumb\//.test(p)&&/\.(png|gif)$/i.test(p);
async function foto(req,name,max){const c=await caches.open(name);const h=await c.match(req.url);if(h)return h;const r=await fetch(req.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)c.put(req.url,r.clone()).then(async()=>{const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i])}).catch(()=>{});return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.hostname==='upload.wikimedia.org'||u.hostname==='thumb.wikimedia.org'){const s=esEscudo(u.pathname);e.respondWith(foto(q,s?ESCUDOS:FOTOS,s?MAXE:MAXF));return}
 if(u.origin!==location.origin)return;
 if(q.mode==='navigate'){e.respondWith(page(q));return}
 if(/\/data\//.test(u.pathname)||/\/sw\.js$/.test(u.pathname))return;
 e.respondWith(asset(q))});
