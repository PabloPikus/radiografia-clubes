'use strict';
/* Club360 · arranque, acceso con código, datos, búsqueda, instalación y eventos. */

/* versión de esta página: sirve para avisar solo cuando hay una más nueva */
const APPV=((document.currentScript||{}).src||'').split('v=')[1]||'';

/* ---------- capas: hoja, buscador y modo reunión (el botón «atrás» del celular las cierra) ---------- */
const OV=[];let ovSkip=false;
function pushOv(k){if(OV.includes(k))return;OV.push(k);if(PWA)history.pushState({ov:1},'')}
function dropOv(k){const i=OV.indexOf(k);if(i<0)return;OV.splice(i,1);if(PWA&&history.state&&history.state.ov){ovSkip=true;history.back()}}
const hideOv={sheet(){const o=$('#ov');o.hidden=true;o.innerHTML=''},pal(){$('#pal').hidden=true;S.pick=false},meet:closeMeet};
addEventListener('popstate',()=>{if(ovSkip){ovSkip=false;return}const k=OV.pop();if(k)hideOv[k]()});
function closeAllOverlays(){while(OV.length)hideOv[OV.pop()]()}
/* navegar desde una capa: reemplaza su entrada del historial para que «atrás» no quede vacío */
function goFrom(h){if(OV.length){const had=PWA&&history.state&&history.state.ov;closeAllOverlays();if(had){if(curHash()===h){ovSkip=true;history.back();return}location.replace('#'+h);return}}go(h)}
function openSheet(html,title){const o=$('#ov');o.innerHTML=`<div class="sh" role="dialog" aria-modal="true" aria-label="${esc(title||'')}"><div class="grab" aria-hidden="true"></div><div class="hd"><h2>${esc(title||'')}</h2><button class="ib" type="button" data-closesheet aria-label="Cerrar">${ico('x',21,2)}</button></div>${html}</div>`;o.hidden=false;pushOv('sheet');
 const s=$('.sh',o);let y0=null,dy=0;s.addEventListener('touchstart',e=>{y0=s.scrollTop<=0?e.touches[0].clientY:null;dy=0},{passive:true});s.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0&&s.scrollTop<=0)s.style.transform=`translateY(${dy}px)`},{passive:true});s.addEventListener('touchend',()=>{if(dy>110&&s.scrollTop<=0)closeSheet();else{s.style.transition='transform .2s';s.style.transform='';setTimeout(()=>{s.style.transition=''},220)}y0=null});
 const f=$('[data-closesheet]',o);if(f)f.focus({preventScroll:true})}
function closeSheet(){if($('#ov').hidden)return;hideOv.sheet();dropOv('sheet')}

/* ---------- búsqueda ---------- */
let IX=null,IXr=-1,PI=0;
function index(){if(IX&&IXr===S.rev)return IX;const I={c:[],p:[]};for(const c of S.clubs){I.c.push({c,k:norm(`${c.n} ${c.fn||''} ${c.apodos||''} ${c.city}`),n:norm(c.n)});const q=norm(c.n);for(const x of genteDe(c))I.p.push({c,q,o:norm(x.r),n:x.n,f:x.f||'',r:x.r||'Dirigente',k:norm(`${x.n} ${x.f||''}`),i:x.e?ico('red',21):inic(x.n),h:x.e?c.id:gHref(c,x)})}I.f=fedIdx();IX=I;IXr=S.rev;return I}
function openPal(){const p=$('#pal');p.hidden=false;pushOv('pal');const q=$('#pq');q.value='';palRender();q.focus()}
function closePal(){if($('#pal').hidden)return;hideOv.pal();dropOv('pal')}
function palRender(){const q=norm($('#pq').value.trim()),el=$('#pres');PI=0;$('#pq').placeholder=S.pick==='gente'?'¿De qué club es?':S.pick?'Club para comparar':'Club, dirigente o jugador';const cb=(c,s)=>`<button type="button" data-go="${esc(c.id)}">${badge(c,40)}<div><b>${esc(c.n)}</b><span>${s||`${esc(D_(c.dv).name)}, ${esc(C_(c.c).name)}`}</span></div></button>`;
 if(!q){const r=LS.get('rec',[]).map(id=>S.by[id]).filter(Boolean),f=[...S.favs].map(id=>S.by[id]).filter(c=>c&&!r.includes(c)).slice(0,8);const top=S.clubs.filter(c=>tierOf(c)===1&&c.s26.pos===1);el.innerHTML=`${r.length?`<h4>Recientes</h4>${r.map(c=>cb(c)).join('')}`:''}${f.length?`<h4>Tus clubes</h4>${f.map(c=>cb(c)).join('')}`:''}${!r.length&&!f.length?`<h4>Los primeros de cada liga</h4>${top.map(c=>cb(c)).join('')}`:''}`;palSel();return}
 const w=q.split(/\s+/),hit=k=>w.every(x=>k.includes(x)),sc=k=>k.startsWith(q)?0:k.includes(' '+q)?1:2,I=index();
 const cs=I.c.filter(x=>hit(x.k)).sort((a,b)=>sc(a.n)-sc(b.n)||hit(b.n)-hit(a.n)||tierOf(a.c)-tierOf(b.c)||a.n.localeCompare(b.n)).slice(0,S.pick?20:8),/* apellido y club, o cargo y club («presidente vélez») */pq=x=>w.length>1&&w.every(y=>x.k.includes(y)||x.o.includes(y)||x.q.includes(y))&&w.some(y=>y.length>3&&(x.k.includes(y)||x.o.includes(y))),ps=S.pick?[]:I.p.filter(x=>hit(x.k)||pq(x)).sort((a,b)=>sc(a.k)-sc(b.k)).slice(0,6),fs=S.pick?[]:I.f.filter(x=>hit(x.k)).sort((a,b)=>sc(a.k)-sc(b.k)).slice(0,5),ms=q.length>2&&!S.pick?spoAll().brands.filter(m=>hit(norm(m.n))).sort((a,b)=>sc(norm(a.n))-sc(norm(b.n))||b.cl.length-a.cl.length).slice(0,4):[],pl=q.length>2&&!S.pick?players().filter(p=>hit(p.k)).sort((a,b)=>sc(a.k)-sc(b.k)||(pAge(a)||99)-(pAge(b)||99)).slice(0,10):[];
 el.innerHTML=(cs.length?`<h4>Clubes</h4>${cs.map(x=>cb(x.c)).join('')}`:'')+(ps.length?`<h4>Dirigentes y entrenadores</h4>${ps.map(x=>`<button type="button" data-go="${esc(x.h)}"><span class="av">${x.i}</span><div><b>${esc(x.f&&!w.every(y=>norm(x.n).includes(y))&&hit(x.k)?x.f:x.n)}</b><span>${esc(x.r)}, ${esc(x.c.n)}</span></div></button>`).join('')}`:!S.pick&&!fs.length&&!pl.length&&!ms.length?palGente(q):'')+(fs.length?`<h4>Federaciones, ligas y grupos</h4>${fs.map(x=>`<button type="button" ${x.h?`data-go="${x.h}"`:x.f?`data-go="fed-${x.f.toLowerCase()}"`:`data-conf="${x.conf}"`}>${x.h?`<span class="av">${ico('red',21)}</span>`:fbadge(x.f||x.conf,40)}<div><b>${esc(x.n)}</b><span>${esc(x.r)}</span></div></button>`).join('')}`:'')+(ms.length?`<h4>Sponsors e indumentaria</h4>${ms.map(m=>`<button type="button" data-marca="${esc(m.k)}"><span class="av">${ico('camiseta',21)}</span><div><b>${esc(m.n)}</b><span>${esc([cap1(m.r)||(m.kit?'Indumentaria':''),plural(m.cl.length,'club','clubes')].filter(Boolean).join(', '))}</span></div></button>`).join('')}`:'')+(pl.length?`<h4>Jugadores</h4>${pl.map(p=>`<button type="button" data-p="${p.i}">${badge(S.by[p.c],40)}<div><b>${esc(p.n)}</b><span>${esc([p.np?'':POSN[p.pos],pAge(p)?`${pAge(p)} años`:'',S.by[p.c].n].filter(Boolean).join(', '))}</span></div></button>`).join('')}`:'')||`<div class="empty" style="margin:18px 10px"><b>Sin resultados</b>Probá con el nombre del club, la ciudad, un dirigente o un jugador.</div>`;palSel()}
function palSel(d=0){const b=$$('#pres button');if(!b.length)return;PI=(PI+d+b.length)%b.length;b.forEach((x,i)=>x.setAttribute('aria-selected',DESK.matches&&i===PI));if(d)b[PI].scrollIntoView({block:'nearest'})}

/* ---------- desplazamiento, dock y «tirar para actualizar» ---------- */
let lastY=0;
function onScroll(){const p=$('#page'),y=p.scrollTop,g=$('#page>.gap').offsetHeight;$('#bar').classList.toggle('solid',y>Math.max(8,g-70));
 if(Math.abs(y-lastY)>8){document.body.classList.toggle('down',y>lastY&&y>g+260&&y+p.clientHeight<p.scrollHeight-90);lastY=y}}
/* deslizar empezando sobre la barra de abajo también mueve la página */
function dockInit(){const d=$('#dock'),p=$('#page');let y=null,v=0,t=0,mv=false,raf=0;
 d.addEventListener('touchstart',e=>{y=e.touches[0].clientY;v=0;mv=false;t=e.timeStamp;cancelAnimationFrame(raf)},{passive:true});
 d.addEventListener('touchmove',e=>{if(y==null||DESK.matches)return;const n=e.touches[0].clientY,dy=y-n;if(!mv&&Math.abs(dy)<8)return;mv=true;p.scrollTop+=dy;v=.6*v+.4*dy/Math.max(6,e.timeStamp-t);y=n;t=e.timeStamp},{passive:true});
 d.addEventListener('touchend',()=>{y=null;if(!mv||RM)return;let l=performance.now();const s=n=>{const k=Math.min(40,Math.max(1,n-l));l=n;p.scrollTop+=v*k;v*=Math.pow(.996,k);if(Math.abs(v)>.02)raf=requestAnimationFrame(s)};raf=requestAnimationFrame(s)},{passive:true});
 d.addEventListener('click',e=>{if(mv){mv=false;e.preventDefault();e.stopPropagation()}},true)}
function ptrInit(){const p=$('#page'),r=$('#ptr');let y0=null,d=0;p.addEventListener('touchstart',e=>{y0=p.scrollTop<=0&&document.body.dataset.g==='0'&&S.view.k!=='club'?e.touches[0].clientY:null;d=0},{passive:true});
 p.addEventListener('touchmove',e=>{if(y0==null)return;d=e.touches[0].clientY-y0;if(d>0&&p.scrollTop<=0){r.style.transition='none';const v=Math.min(d*.5,96);r.style.transform=`translateY(calc(${v-70}px - var(--st)*${(1-v/96).toFixed(3)})) rotate(${d*1.6}deg)`}},{passive:true});
 p.addEventListener('touchend',async()=>{if(y0==null)return;y0=null;r.style.transition='transform .25s';if(d>150){buzz();r.style.transform='translateY(18px)';r.classList.add('go');await sync(true);r.classList.remove('go')}r.style.transform='';})}

/* ---------- escudos sin conexión: se guardan de a poco, una sola vez ---------- */
async function warmCrests(){try{const sw=navigator.serviceWorker,cn=navigator.connection;if(!sw||!sw.controller||!('caches' in window)||!navigator.onLine||cn&&cn.saveData)return;
 const l=S.clubs.filter(c=>!DV_(c).asc||S.favs.has(c.id)).sort((a,b)=>(regOf(a.c)!==S.reg)-(regOf(b.c)!==S.reg)).map(c=>(EN(c).cr||[])[0]).filter(p=>p&&p.slice(0,2)!=='F:').map(p=>crURLs(p,true)[0]),key=l.length+'-'+(S.enr.cr_at||'');if(!l.length||LS.get('escudos','')===key)return;for(const f of FD()?[...Object.values(FD().c),...Object.values(FD().conf)]:[])for(const s of [true,false])l.unshift(crURLs(f.cr[0],s)[0]);
 const C=await caches.open('rc-escudos'),q=[];for(const u of l)if(!await C.match(u))q.push(u);let bad=0;
 await Promise.all([0,1,2].map(async()=>{while(q.length&&bad<5){const u=q.shift();try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(!r.ok)bad++}catch(e){bad++}await new Promise(r=>setTimeout(r,80))}}));if(!bad)LS.set('escudos',key)}catch(e){}}

/* ---------- datos: carga con progreso, cifrado y novedades ---------- */
const got={};const EXPECT=PWA?2850000:5060000;
const GLOBE_JS=PWA?'vendor/globe.gl.min.js':'https://cdn.jsdelivr.net/npm/globe.gl@2.46.2/dist/globe.gl.min.js';
function prog(k,n){got[k]=n;const s=Object.values(got).reduce((a,b)=>a+b,0),l=$('#loader');if(!l||l.hidden)return;for(const b of $$('#ldbar,#splash .bar i'))b.style.width=Math.min(100,Math.max(3,s/EXPECT*100))+'%';ldTxt(`Cargando: ${(s/1048576).toFixed(1).replace('.',',')} de ${(EXPECT/1048576).toFixed(1).replace('.',',')} MB`)}
/* pantalla de entrada: el logo gira hasta que aparece la primera vista; después sigue la barra chica, si falta el globo */
const ldTxt=t=>{for(const e of $$('#ldtxt,#splash p'))e.textContent=t};
let SPL=$('#splash');if(SPL)SPL.classList.add('js');
function splashOut(){const s=SPL;if(!s)return;SPL=null;setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),700)},RM?0:Math.max(0,900-performance.now()))}
function loadFail(e){console.error(e);const h=SPL?$('.st',SPL):$('#loader');if(SPL)SPL.classList.add('mal');ldTxt(navigator.onLine===false?'Para abrirla por primera vez necesitás conexión.':'No se pudieron cargar los datos. Revisá la conexión.');$('.bar',h).hidden=true;const b=document.createElement('button');b.className='btn sm';b.type='button';b.textContent='Reintentar';b.onclick=()=>location.reload();h.append(b)}
async function getBuf(url,k,opt){const r=await fetch(url,opt);if(!r.ok)throw new Error(url+' '+r.status);return readBuf(r,k)}
async function readBuf(r,k){const rd=r.body&&r.body.getReader?r.body.getReader():null;if(!rd){const b=await r.arrayBuffer();prog(k,b.byteLength);return b}const parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;prog(k,n)}const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out.buffer}
const js=b=>JSON.parse(new TextDecoder().decode(b));
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error(u));document.head.append(s)})}
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64e=u=>btoa(String.fromCharCode(...u));
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const niceCode=s=>{const n=normCode(s);return n.length>5?n.slice(0,5)+'-'+n.slice(5):n};
async function deriveKey(code,ver){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(normCode(code)),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64d(ver.sal),iterations:ver.vueltas},k,256))}
async function openBin(buf,key){const k=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},k,buf.slice(12));
 if(typeof DecompressionStream==='function')return JSON.parse(await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
 if(!window.fflate)await loadScript('vendor/fflate.min.js');return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(new Uint8Array(pt))))}
async function netVersion(){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(`data/version.json?t=${Date.now()}`,{cache:'no-store',signal:c.signal});if(!r.ok)throw 0;const v=await r.json();if(!v.base||!v.live||!v.sal)throw 0;return v}finally{clearTimeout(t)}}
async function getBin(kind,ver){const u=`data/${kind}.bin?v=${encodeURIComponent(ver[kind].v)}`;let C=null;try{C=await caches.open('rc-datos');const h=await C.match(u);if(h){const b=await h.arrayBuffer();prog(kind,b.byteLength);return b}}catch(e){C=null}
 const b=await getBuf(u,kind,{cache:'no-store'});if(C){try{await C.put(u,new Response(b.slice(0)));for(const k of await C.keys())if(k.url.includes(`/${kind}.bin`)&&!k.url.endsWith(encodeURIComponent(ver[kind].v)))await C.delete(k)}catch(e){}}return b}
function setBase(B){S.clubs=B.clubs;S.meta=B.meta;S.enr=B.enr||{c:{}};S.by={};for(const c of S.clubs)S.by[c.id]=c;CC.length=0;CC.push(...Object.keys(S.meta.countries));if(!REG.some(r=>r.k===S.reg&&CC.some(c=>regOf(c)===r.k)))S.reg='sa';$('#mapbar .rgs').hidden=new Set(CC.map(regOf)).size<2;S.rev++}
function setLive(L){S.live={};S.perfil={};for(const [id,d] of Object.entries(L.clubs||{}))if(S.by[id]&&d&&d.data)S.live[id]=d;for(const [id,d] of Object.entries(L.perfil||{}))if(S.by[id]&&d&&d.data)S.perfil[id]=d;S.estado=L.estado||{};S.spo={};for(const [id,d] of Object.entries(L.sponsors||{}))if(S.by[id]&&d&&d.data)S.spo[id]=d;applyTables();S.liveAt=Math.max(0,+(S.estado.asc||{}).at||0,...S.clubs.map(at));S.rev++}
let VER=null,KEY=null;
async function bootPWA(){let code='';const m=location.hash.match(/^#codigo[=-]([a-z0-9-]{8,})/i);if(m)code=m[1];
 VER=LS.get('ver',null);const k=LS.get('key',null);KEY=k?b64d(k):null;
 if(code&&normCode(code)!==normCode(LS.get('code','')))KEY=null;
 if(!VER||!KEY)VER=await netVersion();
 if(!KEY){const c=code||LS.get('code','');if(c){ldTxt('Abriendo tus datos');KEY=await tryCode(c)}if(!KEY)KEY=await lockScreen(!!code)}
 try{const [b,l]=await Promise.all([getBin('base',VER),getBin('live',VER)]);setBase(await openBin(b,KEY));setLive(await openBin(l,KEY))}
 catch(e){/* cambió la versión o el código: se vuelve a pedir lo último una vez */VER=await netVersion();const [b,l]=await Promise.all([getBin('base',VER),getBin('live',VER)]);let B;try{B=await openBin(b,KEY)}catch(e2){LS.del('key');KEY=await lockScreen(true);B=await openBin(b,KEY)}setBase(B);setLive(await openBin(l,KEY))}
 LS.set('ver',VER)}
async function tryCode(c){const key=await deriveKey(c,VER);try{const p=b64d(VER.prueba);const k=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']);await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},k,p.slice(12));LS.set('code',niceCode(c));LS.set('key',b64e(key));return key}catch(e){return null}}
function lockScreen(bad){return new Promise(ok=>{const l=$('#lock');l.hidden=false;l.innerHTML=`<form novalidate>${MARK(104,'vuelta')}<h1>${WORD(33)}</h1><p>Escribí tu código de acceso. Queda guardado en este dispositivo y no te lo volvemos a pedir.</p><label class="sr" for="cod">Código de acceso</label><input class="inp" id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="14" placeholder="XXXXX-XXXXX"><div class="err" id="codE" style="margin-top:12px"${bad?'':' hidden'}>${bad?'Ese enlace trae un código que ya no sirve. Escribí el código actual.':''}</div><button class="btn pri" type="submit">Entrar</button><p class="small">Está en tu app de Claude: tocá ${ico('sync',17,2)} arriba a la derecha y miralo en «App del celular».</p></form>`;
 const i=$('#cod'),e=$('#codE'),b=$('.btn',l);i.oninput=()=>{const n=normCode(i.value);i.value=n.length>5?niceCode(n):n;e.hidden=true};if(DESK.matches)i.focus();
 $('form',l).onsubmit=async ev=>{ev.preventDefault();if(normCode(i.value).length<8){e.textContent='El código tiene 10 letras y números.';e.hidden=false;return}b.disabled=true;b.textContent='Comprobando';const k=await tryCode(i.value);b.disabled=false;b.textContent='Entrar';if(k){buzz(15);i.blur();l.hidden=true;l.innerHTML='';ok(k)}else{e.textContent='Ese código no es correcto. Revisalo y probá de nuevo.';e.hidden=false;buzz([20,60,20])}}})}
let syncing=false,lastSync=0;
async function sync(manual){if(!PWA||syncing||!KEY)return;syncing=true;const t=$('#syncT');if(manual&&t)t.textContent='Buscando datos nuevos';try{const v=await netVersion();lastSync=Date.now();
  if(v.live.v===VER.live.v&&v.base.v===VER.base.v){if(manual)toast(`Ya tenés los datos más nuevos${S.liveAt?`, del ${dmy(S.liveAt)}`:''}.`)}
  else{const nb=v.base.v!==VER.base.v;const [b,l]=await Promise.all([nb?getBin('base',v):null,getBin('live',v)]);const B=nb?await openBin(b,KEY):null,L=await openBin(l,KEY);if(B)setBase(B);setLive(L);VER=v;LS.set('ver',v);warmG();trackChanges();refreshView();toast(`Datos actualizados al ${dmy(S.liveAt)}.`)}}
 catch(e){if(manual)toast(navigator.onLine===false?'Sin conexión. Seguís viendo los últimos datos guardados.':'No se pudieron buscar datos nuevos. Probá de nuevo en un rato.')}
 finally{syncing=false;const q=$('#syncT');if(q)q.textContent=S.liveAt?`Datos del ${dmy(S.liveAt)}.`:''}}

/* ---------- instalación ---------- */
/* en iPhone el ícono abre la dirección que se ve al instalar: por eso usa un manifiesto sin start_url */
if(PWA&&IOS){const m=$('link[rel=manifest]');if(m)m.href='manifest-ios.webmanifest'}
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e});addEventListener('appinstalled',()=>{bip=null;toast('Listo: la app quedó instalada.');if(S.view.k==='home')refreshView()});
async function install(){if(bip){const e=bip;bip=null;e.prompt();return}
 const code=LS.get('code','');if(IOS){try{history.replaceState(history.state,'','#codigo='+code)}catch(e){}
  openSheet(`<ol class="steps"><li><span>Tocá <b>Compartir</b> ${ico('share',21)}, ${/crios/i.test(navigator.userAgent)?'arriba, al lado de la dirección':'en la barra de Safari. Si abriste el enlace desde otra app, primero elegí «Abrir en Safari»'}.</span></li><li><span>Elegí <b>Agregar a inicio</b>. Si aparece «Abrir como app web», dejalo activado.</span></li><li><span>Tocá <b>Agregar</b>. La app queda en tu pantalla de inicio, a pantalla completa y sin conexión.</span></li></ol><p class="muted small" style="margin-top:10px">Si al abrirla te pide el código, es <b style="color:var(--ink)">${esc(code)}</b>. Solo pasa la primera vez.</p><button class="btn" type="button" id="cpC" style="width:100%;margin-top:14px">${ico('copy',19)}Copiar el código</button>`,'Instalar en iPhone o iPad');$('#cpC').onclick=()=>copyText(code,'Código')}
 else openSheet(`<ol class="steps"><li><span>Abrí el menú del navegador (los tres puntos).</span></li><li><span>Elegí <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</span></li><li><span>Confirmá. La app queda con su ícono, a pantalla completa y sin conexión.</span></li></ol>`,'Instalar la app')}
function swInit(){if(!PWA||!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;navigator.serviceWorker.addEventListener('message',e=>{const v=e.data&&e.data.v;if(v&&APPV&&v!==APPV)toast('Hay una versión nueva de la app.',['Actualizar',()=>location.reload()])});navigator.serviceWorker.register('sw.js').catch(()=>{});try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{const t=e.target,q=s=>t.closest(s);let x;
 if(x=q('[data-dot]')){const d=$('#deck');d.scrollTo({left:d.scrollWidth/$$('.cd',d).length*+x.dataset.dot,behavior:RM?'auto':'smooth'});return}
 if(x=q('[data-act]')){act(x.dataset.act);return}
 if(x=q('[data-cal]')){try{calSheet(JSON.parse(x.dataset.cal))}catch(e){}return}
 if(x=q('[data-delp]')){const k=x.dataset.delp,id=x.dataset.id,o=S.P[k].find(y=>y.id===id);delP(k,id);if(o){const {id:_,...r}=o;toast({notes:'Nota borrada.',contacts:'Contacto borrado.',meets:'Reunión borrada.'}[k],['Deshacer',()=>addP(k,r)])}return}
 if(S.pick&&(x=q('#pres [data-go]'))&&S.by[x.dataset.go]){e.preventDefault();if(S.pick==='gente'){S.pick=false;gNueva(S.by[x.dataset.go],S.gname)}else cmpPick(x.dataset.go);return}
 if(x=q('[data-gpal]')){const c=S.by[x.dataset.c];if(c)gNueva(c,x.dataset.gpal);else{S.gname=x.dataset.gpal;S.pick='gente';$('#pq').value='';palRender();$('#pq').focus()}return}
 if(iClick(e,q)||spClick(e,q)||gClick(e,q))return;
 if(x=q('[data-conf]')){if(!$('#pal').hidden){hideOv.pal();const i=OV.indexOf('pal');if(i>=0)OV.splice(i,1,'sheet')}confSheet(x.dataset.conf);return}
 if(x=q('[data-mkr]')){MK.r=x.dataset.mkr;refreshView();return}if(x=q('[data-fvr]')){FV.r=x.dataset.fvr;refreshView();return}
 if(x=q('[data-fshare]')){const f=F_(x.dataset.fshare);if(f)shareText(f.n,fedTxt(x.dataset.fshare));return}
 if(q('[data-cmpadd]')){S.pick=true;openPal();return}if(x=q('[data-cmppick]')){cmpPick(x.dataset.cmppick);return}if(q('[data-cmpshare]')){shareText('Comparación de clubes',cmpTxt());return}
 if(x=q('[data-cmprm]')){const l=cmpIds().filter((_,i)=>i!==+x.dataset.cmprm);go(l.length?cmpH(l):'comparar');return}
 if(q('[data-caadd]')){const l=CA.rows[CA.rows.length-1],d=Math.min(23,Math.max(+l.a,+l.b)+1);CA.rows.push({n:'',a:d,b:Math.min(23,d+1)});caSave();redraw();return}if(x=q('[data-carm]')){CA.rows.splice(+x.dataset.carm,1);caSave();redraw();return}if(q('[data-cashare]')){shareText('Calculadora de Club360',calcTxt());return}
 if(x=q('[data-plf]')){Object.assign(PL,{q:'',pos:'',age:'',cc:'',nat:'',con:'',ori:'',lim:60},Object.fromEntries(new URLSearchParams(x.dataset.plf)));go('jugadores');return}
 if(x=q('[data-go]')){e.preventDefault();const h=x.dataset.go;if(x.hasAttribute('data-crest')){const b=$('.bdg',x);if(b)b.style.viewTransitionName='crest'}goFrom(h);return}
 if(x=q('[data-p]')){const p=players()[+x.dataset.p];if(p){if(!$('#pal').hidden){hideOv.pal();const i=OV.indexOf('pal');if(i>=0)OV.splice(i,1,'sheet')}playerSheet(p)}return}
 if(x=q('[data-exp]')){x.classList.toggle('clamp3');return}
 if(q('[data-back]')){goBack();return}
 if(x=q('[data-to]')){jumpTo(x.dataset.to);return}
 if(q('[data-find]')){openPal();return}if(q('#palX')){closePal();return}
 if(q('[data-closesheet]')||t===$('#ov')){closeSheet();return}if(q('[data-closemeet]')){hideOv.meet();dropOv('meet');return}
 if(q('[data-install]')){install();return}if(q('[data-sync]')){sync(true);return}
 if(x=q('[data-unfold]')){const g=x.previousElementSibling;if(g){[...g.children].forEach(c=>{c.hidden=false});g.removeAttribute('data-fold')}x.remove();return}
 if(x=q('[data-mode]')){DV.mode=x.dataset.mode;LS.set('mode',DV.mode);$$('[data-mode]').forEach(y=>y.setAttribute('aria-pressed',y===x));refreshList();return}
 if(x=q('[data-reg]')){buzz();setReg(x.dataset.reg,true);return}if(q('[data-map]')){buzz();mapMode(true);return}if(q('#mapUp')){buzz();mapMode(false);return}
 if(x=q('[data-agcc]')){AG.cc=x.dataset.agcc;refreshView();return}
 if(x=q('[data-rcc]')){RD.cc=x.dataset.rcc;RD.lim=40;radarPaint();return}if(q('[data-rfav]')){RD.fav=!RD.fav;RD.lim=40;radarPaint();return}
 if(x=q('[data-need]')){RD.need=x.dataset.need;RD.lim=40;radarPaint();return}if(x=q('[data-mv]')){RD.mv=x.dataset.mv;RD.lim=40;radarPaint();return}
 if(q('[data-rmore]')){RD.lim+=60;radarPaint();return}if(q('[data-plmore]')){PL.lim+=80;playersPaint();return}
 if(q('[data-copycode]')){copyText(`${location.origin}${location.pathname}#codigo=${LS.get('code','')}`,'Enlace');return}
 if(q('[data-backup]')){backup();return}if(q('[data-restore]')){$('#bkF').click();return}
 if(q('[data-lockout]')){openSheet(`<p>Se borran de este dispositivo el código, los datos guardados, tus favoritos, notas, contactos y reuniones. Si los necesitás, antes guardá una copia.</p><div class="btns" style="margin-top:16px"><button class="btn" type="button" data-closesheet>Cancelar</button><button class="btn" type="button" id="outB" style="border-color:var(--bad);color:#FFD6D6">Cerrar y borrar</button></div>`,'Cerrar la app acá');$('#outB').onclick=async()=>{try{for(const k of Object.keys(localStorage))if(k.startsWith('rc.'))localStorage.removeItem(k);await caches.delete('rc-datos')}catch(e){}location.replace(location.pathname);setTimeout(()=>location.reload(),60)};return}});
function act(k){const c=S.view.k==='club'?S.by[S.view.id]:S.view.k==='fed'?fedC(S.view.cc):null;if(!c)return;
 if(k==='fav')toggleFav(c);if(k==='share')shareText(c.n,summary(c));if(k==='meet'){buzz();openMeet(c)}if(k==='meetinst'){buzz();openMeet(c,/^(pro|int)$/.test(S.foco)?S.foco:'pro')}if(k==='sched')meetForm(c);if(k==='gente'){$('#gf').scrollIntoView({block:'start'});$('#gq').focus({preventScroll:true})}if(k==='contact')contactForm(c);if(k==='speak')speak(c);if(k==='note')addNote(c,'note');if(k==='mnote')addNote(c,'mnote');if(k==='copyguide')shareText(`Reunión con ${c.n}`,guideText(c));if(k==='refresh')refresh(c);if(k==='cancel'){const b=S.busy[c.id];if(b)b.ctrl.abort()}}
document.addEventListener('submit',e=>{if(e.target.id==='gf'){e.preventDefault();const c=S.by[S.view.id];if(c)gSubmit(c);return}if(e.target.id==='askf'){e.preventDefault();const c=S.view.k==='fed'?fedC(S.view.cc):S.by[S.view.id];if(c)ask(c,$('#ask').value)}});
let qT;document.addEventListener('input',e=>{const t=e.target,c=S.view.k==='club'?S.view.id:S.view.k==='fed'?'fed-'+S.view.cc.toLowerCase():'';
 if((t.id==='note'||t.id==='mnote')&&c)S.drafts['note:'+c]=t.value;if(t.id==='ask'&&c)S.drafts['ask:'+c]=t.value;if(t.id==='pq')palRender();if(t.id==='gq'&&c){S.gq=t.value;gPaint(S.by[c])}if(t.id==='gtx'&&S.gp)S.drafts['g:'+S.gp.key]=t.value;if(t.id==='lnk'&&S.gp)S.drafts['ln:'+lnKey(S.gp.c,S.gp.x)]=t.value;if(t.dataset&&t.dataset.ca&&t.tagName==='INPUT'&&t.type!=='checkbox')calcInput(t);if(t.id==='fq'){DV.q=t.value;refreshList()}if(t.id==='spq'){SV.q=t.value;SV.lim=50;$('#spbl').innerHTML=spBrList()}
 if(t.id==='plq'){PL.q=t.value;PL.lim=60;clearTimeout(qT);qT=setTimeout(playersPaint,90)}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ca&&(t.tagName==='SELECT'||t.type==='checkbox'))calcInput(t);if(t.id==='dsort'){DV.sort=t.value;refreshList()}if(t.id==='dfilt'){DV.filt=t.value;refreshList()}if(t.dataset&&t.dataset.pl){PL[t.dataset.pl]=t.value;PL.lim=60;playersPaint()}if(t.id==='bkF'&&t.files[0])restore(t.files[0])});
document.addEventListener('focusin',e=>{if(!DESK.matches&&/^(input|textarea)$/i.test(e.target.tagName)&&!/checkbox|file|date|time/.test(e.target.type)){document.body.classList.add('kb');/* que los resultados queden por encima del teclado */if(e.target.id==='gq')setTimeout(()=>{const f=$('#gf');if(f)f.scrollIntoView({block:'start'})},90)}});
/* la barra de abajo vuelve un instante después: si volviera al tocar un resultado, taparía ese toque */
document.addEventListener('focusout',()=>setTimeout(()=>{if(!/^(input|textarea)$/i.test((document.activeElement||{}).tagName||''))document.body.classList.remove('kb')},280));
document.addEventListener('keydown',e=>{const k=e.key,typing=/^(input|textarea|select)$/i.test((document.activeElement||{}).tagName||'');if(!S.meta)return;
 if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'){e.preventDefault();$('#pal').hidden?openPal():closePal();return}
 if(!$('#pal').hidden){if(k==='Escape')closePal();if(k==='ArrowDown'){e.preventDefault();palSel(1)}if(k==='ArrowUp'){e.preventDefault();palSel(-1)}if(k==='Enter'){const b=$$('#pres button')[PI];if(b){e.preventDefault();b.click()}}return}
 if(k==='Escape'){if(!$('#ov').hidden)closeSheet();else if(!$('#meet').hidden){hideOv.meet();dropOv('meet')}else if(!typing&&S.view.k!=='home')goBack();return}
 if(!$('#meet').hidden&&!typing&&/^Arrow(Left|Right)$/.test(k)){const d=$('#deck');d.scrollBy({left:(k==='ArrowRight'?1:-1)*d.clientWidth,behavior:RM?'auto':'smooth'});return}
 if(k==='/'&&!typing){e.preventDefault();openPal()}});
DESK.addEventListener('change',()=>{if(S.meta)refreshView()});

/* ---------- arranque ---------- */
async function start(hot){S.drafts=(hot&&hot.draft)||{};const H=window.claude&&window.claude.hot;if(H&&H.snapshot)H.snapshot(()=>({draft:S.drafts}));
 const p=LS.get('prefs',null);if(p){S.favs=new Set(arr(p.favs));S.seg=arr(p.seg).filter(x=>x&&x.c&&x.n);S.auto=!!p.auto;S.noSrv=arr(p.nosrv)}S.foco=LS.get('foco','pas');S.reg=LS.get('reg','sa');loadLocal();stars();addEventListener('resize',()=>{clearTimeout(start.t);start.t=setTimeout(stars,150)});swInit();
 let EMB=null;try{const el=document.getElementById('rcdata');if(el){EMB=JSON.parse(el.textContent);el.remove()}}catch(e){}
 try{if(PWA)await bootPWA();else if(EMB){setBase(EMB.base);if(EMB.live)setLive(EMB.live)}else{const [c,m,n]=await Promise.all([getBuf('data/clubs.json','c'),getBuf('data/meta.json','m'),getBuf('data/enr.json','n')]);setBase({clubs:js(c),meta:js(m),enr:js(n)});for(const c of S.clubs){const l=LS.get('live.'+c.id,null);if(l&&l.data)S.live[c.id]=l}}}
 catch(e){loadFail(e);return}
 S.favs=new Set([...S.favs].filter(id=>S.by[id]));if(PWA&&IOS&&STANDALONE&&location.hash){try{history.replaceState(null,'','#inicio')}catch(e){}}
 if(Object.keys(S.live).length>100)trackChanges();NAV.st=[curHash()];NAV.cur=curHash();route(false);document.body.classList.add('rdy');if(GV.has(S.view.k))setTimeout(splashOut,1500);else splashOut();caps();
 $('#page').addEventListener('scroll',onScroll,{passive:true});globeTouch();dockInit();if(PWA){ptrInit();setTimeout(()=>sync(false),1200);setTimeout(warmG,2600);setTimeout(warmCrests,7000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastSync>18e5)sync(false)});addEventListener('online',()=>sync(false))}
 const tex=b64=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return location.protocol==='file:'?'data:image/jpeg;base64,'+b64:URL.createObjectURL(new Blob([u],{type:'image/jpeg'}))};
 await new Promise(r=>setTimeout(r,60));
 try{if(EMB&&EMB.world){ldTxt('Preparando el globo');initGlobe(EMB.world,tex(EMB.earth),tex(EMB.topo))}
  else{const [w,a,b]=await Promise.all([getBuf('geo/world.json','w'),getBuf('img/earth.jpg','e'),getBuf('img/topo.jpg','t'),typeof Globe==='function'?0:loadScript(GLOBE_JS)]);const im=x=>URL.createObjectURL(new Blob([x],{type:'image/jpeg'}));initGlobe(js(w),im(a),im(b))}}
 catch(e){console.error(e);gfail()}$('#loader').hidden=true}
const boot=h=>start(h).catch(e=>{if(document.body.classList.contains('rdy')){console.error(e);splashOut()}else loadFail(e)});
const H0=window.claude&&window.claude.hot;if(H0&&H0.ready)H0.ready(boot);else boot((H0&&H0.data)||{});
