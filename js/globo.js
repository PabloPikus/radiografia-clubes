'use strict';
/* Club360 · cielo y globo 3D (globe.gl). */
/* dónde va el nombre de cada país. Con el globo lejos (LABF), los de Sudamérica se reparten sobre el mar para que entren todos */
const LAB={AR:[-39,-66],BR:[-9,-49],CL:[-28,-75.5],UY:[-34,-51.5],CO:[4,-75.5],PY:[-22.8,-59],VE:[7.6,-64.5],PE:[-10,-77.5],BO:[-17.2,-64.6],GB:[52.4,-3],ES:[40.4,-1],IT:[43,12.6],FR:[46.5,2.2],PT:[39.4,-10.2],DE:[51.5,13.4],NL:[56,6.2],BE:[50.3,2.9],GR:[39,22.2],MX:[23.6,-102.6],US:[39.5,-98.6]};
const LABF={AR:[-44.5,-69],BR:[-7,-48],CL:[-31,-83],UY:[-34.5,-39],CO:[2.5,-81],PY:[-26,-53],VE:[12.5,-61],PE:[-9.5,-85],BO:[-17.2,-65]};
const labAt=(cc,far)=>(far&&LABF[cc])||LAB[cc];
function stars(){const cv=$('#stars'),dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const g=x.createRadialGradient(w*.5,h*.42,0,w*.5,h*.42,Math.max(w,h)*.8);g.addColorStop(0,'#071426');g.addColorStop(1,'#02050A');x.fillStyle=g;x.fillRect(0,0,w,h);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const n=Math.round(w*h/2600);
 for(let i=0;i<n;i++){const r=rnd()<.93?rnd()*.9+.25:rnd()*1.3+.9;x.globalAlpha=.25+rnd()*.7;x.fillStyle=rnd()<.15?'#cfe6ff':'#ffffff';x.beginPath();x.arc(rnd()*w,rnd()*h,r,0,6.283);x.fill()}x.globalAlpha=1}
const DN=(()=>{try{return new Intl.DisplayNames(['es'],{type:'region'})}catch(e){return null}})();
const cname=d=>{const c=d.properties.c;if(ACTIVE.has(c))return C_(c).name;if(c==='FK')return 'Islas Malvinas';try{return (c&&DN&&DN.of(c))||d.properties.n}catch(e){return d.properties.n}};
const ACTIVE={has:c=>CC.includes(c)},ALIAS={CA:'US'};
const FED=Math.PI/180;
/* ALT0: hasta dónde se puede acercar (en radios de la Tierra). Con imágenes satelitales entra un barrio; en Claude, que no las deja cargar, una ciudad.
   ALTC: los escudos van casi pegados al piso; si no, de cerca se despegarían de su lugar */
const SAT=PWA,ALT0=SAT?.004:.012,ALTC=.0003;
/* altura de los países y fuerza del celeste, de lejos a cerca: [elegido, en la app, los demás, bajo el mouse] */
const PAL=[[.016,.008,.004,.03],[.0045,.003,.002,.006],[.0016,.0014,.0012,.0018]],PAO=[[.30,.15,.03,.42],[.16,.10,.03,.26],[.04,.05,.02,.10]],PAS=[.95,.8,.4];let BAN=0;
const banOf=a=>a<.045?2:a<.4?1:0;
function initGlobe(world,earth,topo){const el=$('#globe');if(typeof Globe!=='function'){gfail();return}let G;
 const hold=document.createElement('div');hold.style.cssText='position:absolute;inset:0;opacity:0;transition:opacity .9s';el.append(hold);
 try{G=Globe({animateIn:false,rendererConfig:{antialias:true,alpha:true,powerPreference:'low-power'}})(hold)}catch(e){try{G=Globe({animateIn:false})(hold)}catch(e2){gfail();return}}
 S.G=G;S.world=Array.isArray(world)?world:world.features;
 const cap=d=>{const c=d.properties.c,o=PAO[BAN];if(ACTIVE.has(c))return `rgba(108,195,255,${d===S.hov?o[3]:S.selC===c?o[0]:o[1]})`;return d===S.hov?'rgba(255,255,255,.14)':`rgba(255,255,255,${o[2]})`};
 const alt=d=>{const c=d.properties.c,p=PAL[BAN];if(d===S.hov)return ACTIVE.has(c)?p[3]:(p[3]+p[2])/3;if(S.selC===c)return p[0];return ACTIVE.has(c)?p[1]:p[2]};
 const borde=d=>ACTIVE.has(d.properties.c)?`rgba(185,227,255,${PAS[BAN]})`:`rgba(255,255,255,${.3*PAS[BAN]})`;
 S.gfx={cap,alt,borde};
 G.backgroundColor('rgba(0,0,0,0)').globeImageUrl(earth).bumpImageUrl(topo).showAtmosphere(true).atmosphereColor('#6cc3ff').atmosphereAltitude(.17)
  .polygonsData((Array.isArray(world)?world:world.features).filter(f=>f.properties.c!=='AQ'))
  .polygonCapColor(cap).polygonSideColor(()=>'rgba(108,195,255,.10)').polygonStrokeColor(borde)
  .polygonAltitude(alt).polygonsTransitionDuration(RM?0:220)
  .polygonLabel(d=>{const a=ACTIVE.has(d.properties.c);const n=a?S.clubs.filter(c=>c.c===d.properties.c).length:0;return `<div class="gtip"><b>${esc(cname(d))}</b><span>${a?`${n} clubes. Tocá para entrar`:'Todavía no está'}</span></div>`})
  .onPolygonHover(d=>{S.hov=d||null;G.polygonCapColor(cap).polygonAltitude(alt);el.style.cursor=d?'pointer':''})
  .onPolygonClick(d=>{const c=d&&d.properties.c;if(ACTIVE.has(c)){buzz();go(c.toLowerCase())}else if(d)toast(`${cname(d)}: todavía no está en la app.`)})
  .ringsData([]).ringLat(d=>d.ll[0]).ringLng(d=>d.ll[1]).ringColor(()=>t=>`rgba(185,227,255,${1-t})`).ringMaxRadius(2.4).ringPropagationSpeed(1.5).ringRepeatPeriod(1000)
  .arcsData([]).arcStartLat(d=>d.a[0]).arcStartLng(d=>d.a[1]).arcEndLat(d=>d.b[0]).arcEndLng(d=>d.b[1]).arcColor(()=>['rgba(108,195,255,.35)','rgba(200,232,255,.95)']).arcStroke(d=>d.w).arcAltitudeAutoScale(.38).arcDashLength(RM?1:.55).arcDashGap(RM?0:.16).arcDashInitialGap(d=>RM?0:(d.i%7)*.13).arcDashAnimateTime(RM?0:3400).arcsTransitionDuration(0)
  .htmlElementsData([]).htmlLat(d=>d.lat).htmlLng(d=>d.lng).htmlAltitude(d=>d.club?ALTC:.015).htmlTransitionDuration(0).htmlElement(d=>{const w=document.createElement('div'),b=document.createElement('button');w.className='gl';b.type='button';b.tabIndex=-1;
    if(d.club){w.className='gl glc';b.className='gcr';b.title=d.club.n;b.innerHTML=badge(d.club,CR)+`<i>${esc(d.club.n)}</i>`;d.ox=d.oy=0;d.tr='';
      /* el globo agrega el escudo a la página un instante después de crearlo: si la imagen llega antes, se repite el aviso cuando ya está */
      const im=b.querySelector('img');if(im)for(const t of ['load','error'])im.addEventListener(t,()=>{if(b.isConnected)return;let n=0;const f=()=>b.isConnected?im.dispatchEvent(new Event(t)):++n<100&&setTimeout(f,80);f()},{once:true})}else{const n=S.clubs.filter(c=>c.c===d.cc).length;b.className='glab off';b.innerHTML=d.n!=null?`${esc(C_(d.cc).name)}<small class="num">${d.n?fmt(d.n):'origen'}</small>`:`${esc(C_(d.cc).name)}${DESK.matches&&C_(d.cc).reg!=='eu'?`<small>${n} clubes</small>`:''}`}
    b.addEventListener('click',e=>{e.stopPropagation();if(DESK.matches)go(d.club?d.club.id:d.cc.toLowerCase())});w.append(b);d.el=b;d.w=0;return w});
 try{G.renderer().setPixelRatio(Math.min(devicePixelRatio||1,DESK.matches?2:1.6))}catch(e){}
 try{const m=G.globeMaterial();if(m.specular)m.specular.setHex(0x000000);m.shininess=0}catch(e){}
 const ctl=G.controls();ctl.autoRotate=!RM;ctl.autoRotateSpeed=.32;ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.minDistance=100*(1+ALT0);ctl.maxDistance=640;
 const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;if(w!==G.width()||h!==G.height()){G.width(w).height(h);centerTo(CENT,0)}};new ResizeObserver(fit).observe(el);fit();
 const mode=()=>{const d=DESK.matches;ctl.enabled=d;G.enablePointerInteraction(d);if(d)mapMode(false)};mode();DESK.addEventListener('change',()=>{mode();globeFor(S.view,true)});setInterval(()=>{if(document.hidden||!enGlobo())return;cerca();declutter();escudos()},120);
 G.onGlobeReady(()=>{hold.style.opacity=1;splashOut();const p=$('#globe .planet');if(p)setTimeout(()=>p.remove(),900)});
 setTimeout(()=>{hold.style.opacity=1},4000);
 globeFor(S.view,true)}
function gfail(){splashOut();$('#globe').innerHTML='<div class="gfail"><p>El globo 3D no está disponible en este dispositivo. Elegí el país en la lista.</p></div>'}
const GV=new Set(['home','country','division','flow','red']);
/* En el celular el lienzo ocupa toda la pantalla y el panel tapa la parte de abajo: el globo se centra en la ventana libre.
   FR es la parte de la pantalla que el globo toma como suya en cada vista. */
const FR={home:.62,country:.54,division:.42,flow:.54,red:.54},CEN={home:.31,country:.24,division:.18,flow:.25,red:.25},T25=Math.tan(25*FED);let CENT=.31,OFF=0,offR=0;
const fitAlt=(alt,k)=>DESK.matches||!FR[k]?alt:Math.sqrt(1+((1+alt)**2-1)/FR[k]**2)-1;
/* radPx: radio del globo en pantalla. pxDeg: píxeles por grado en el centro (de cerca crece mucho más que el radio) */
const radPx=alt=>S.G.height()/2/T25/Math.sqrt((1+alt)**2-1);
const pxDeg=alt=>S.G.height()/2/T25*FED/alt;
const altFor=px=>Math.sqrt(1+(S.G.height()/2/T25/px)**2)-1;
function setOff(y){OFF=Math.abs(y)<.5?0:y;S.G.globeOffset([0,-OFF])}
function centerTo(k,ms){const G=S.G;if(!G)return;CENT=k;cancelAnimationFrame(offR);const to=DESK.matches?0:G.height()*(.5-k),from=OFF;if(!ms||RM){setOff(to);return}const t0=performance.now(),f=n=>{const t=Math.min(1,Math.max(0,(n-t0)/ms));setOff(from+(to-from)*(1-(1-t)**3));if(t<1)offR=requestAnimationFrame(f)};offR=requestAnimationFrame(f)}
/* para encuadrar un país se dejan afuera los pocos clubes muy alejados del resto (Azores y Madeira en Portugal) */
function mainland(l){const md=a=>[...a].sort((x,y)=>x-y)[a.length>>1],la=md(l.map(x=>x[0])),lo=md(l.map(x=>x[1])),q=Math.cos(la*FED),d=l.map(x=>Math.hypot(x[0]-la,(x[1]-lo)*q)),lim=Math.max(4,[...d].sort((x,y)=>x-y)[Math.floor((l.length-1)*.8)]*2.2),k=l.filter((_,i)=>d[i]<=lim);return k.length>=l.length*.75?k:l}
function fitPov(cc,k){const l=mainland(S.clubs.filter(c=>c.c===cc).map(c=>c.ll)),a=l.map(x=>x[0]),b=l.map(x=>x[1]),n=Math.min(...a),m=Math.max(...a),w=Math.min(...b),e=Math.max(...b),lat=(n+m)/2;
 const W=S.G.width()*(DESK.matches?.3:.76),H=S.G.height()*(DESK.matches?.62:k==='division'?.17:.25),px=Math.min(H/Math.max(1.6,m-n),W/Math.max(1.6,(e-w)*Math.cos(lat*FED)));return {lat,lng:(w+e)/2,altitude:Math.max(.09,Math.min(1.3,S.G.height()/2/T25*FED/px))}}
const homePov=()=>{const r=REG.find(x=>x.k===S.reg)||REG[0];return {lat:r.pov[0],lng:r.pov[1],altitude:DESK.matches?r.pov[2]:fitAlt(r.pov[3],'home')}};
/* los países de la región elegida tienen prioridad cuando dos nombres se pisan */
const regFirst=(a,b)=>(regOf(a.cc)!==S.reg)-(regOf(b.cc)!==S.reg);
function setLab(l){S.lab=l;S.labK='';esP=null;esN=0;S.G.htmlElementsData(l)}
const enGlobo=()=>!!S.G&&(GV.has(S.view.k)||DESK.matches&&S.view.k==='club');
function globeFor(v,instant){const G=S.G;if(!G)return;
 const show=GV.has(v.k)||DESK.matches&&v.k==='club';if(!show){S.selC=null;mapMode(false);G.pauseAnimation();return}
 const ms=instant||RM?0:1500,ctl=G.controls();G.resumeAnimation();document.body.classList.remove('mapa');mapText(v);centerTo(CEN[v.k]||.31,ms/2);const N=netOf(v);if(S.arc!==(N?N.k:'')){S.arc=N?N.k:'';G.arcsData(N?N.arcs:[])}
 if(N){ctl.autoRotate=false;S.selC=N.cc||null;G.ringsData(N.rings);setLab(N.lab);G.pointOfView(flowPov(N.o,N.d,v.k),ms);if(S.gfx)G.polygonCapColor(S.gfx.cap).polygonAltitude(S.gfx.alt);return}
 if(v.k==='home'){S.selC=null;ctl.autoRotate=!RM&&S.reg==='sa';G.ringsData([]);S.far=homePov().altitude>1.15;setLab(CC.map(cc=>({cc,lat:labAt(cc,S.far)[0],lng:labAt(cc,S.far)[1]})).sort(regFirst));G.pointOfView(homePov(),ms)}
 else{ctl.autoRotate=false;S.selC=v.cc;const C=C_(v.cc),L=v.k==='club'?[S.by[v.id]]:S.clubs.filter(c=>v.k==='division'?c.dv===v.id:c.c===v.cc).sort((a,b)=>tierOf(a)-tierOf(b)||a.s26.pos-b.s26.pos);
  setLab(L.map(c=>({club:c,lat:c.ll[0],lng:c.ll[1]})));
  if(v.k==='club'){const c=S.by[v.id];G.ringsData([c]);G.pointOfView({lat:c.ll[0],lng:c.ll[1],altitude:Math.min(fitPov(v.cc,'country').altitude,1)},ms)}
  else{G.ringsData([]);G.pointOfView(fitPov(v.cc,v.k),ms)}}
 if(S.gfx)G.polygonCapColor(S.gfx.cap).polygonAltitude(S.gfx.alt)}

/* encuadre de las rutas: el medio entre el origen y los destinos, bien de lejos */
function flowPov(o,d,k){const vec=([la,lo])=>{const a=la*FED,b=lo*FED;return [Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)]},v=[0,0,0],add=(p,w)=>vec(p).forEach((x,i)=>{v[i]+=w*x}),t=d.reduce((a,x)=>a+x[1],0)||1;
 add(o,k==='flow'?1.6:1);for(const [p,n] of d)add(p,k==='flow'?.12+n/t:1);const m=Math.hypot(...v)||1,c=v.map(x=>x/m),lat=Math.asin(c[2])/FED,lng=Math.atan2(c[1],c[0])/FED;
 const far=Math.max(...[o,...d.map(x=>x[0])].map(p=>Math.acos(Math.max(-1,Math.min(1,vec(p).reduce((a,x,i)=>a+x*c[i],0))))/FED)),alt=k==='flow'?DESK.matches?2.45:2.15:Math.max(.42,Math.min(DESK.matches?2.45:2.2,Math.pow(far/24,1.08)));
 return {lat:Math.max(-26,Math.min(40,lat)),lng,altitude:fitAlt(alt,'flow')}}

/* nombres de países sobre el globo: se muestran los que entran sin pisarse; al acercar aparecen más */
function declutter(){const G=S.G,l=(S.lab||[]).filter(d=>!d.club);if(!l.length)return;
 const o=G.pointOfView(),W=G.width(),H=G.height(),key=[o.lat.toFixed(2),o.lng.toFixed(2),o.altitude.toFixed(3),OFF|0,W,H].join();if(key===S.labK&&l.every(d=>d.w))return;S.labK=key;
 const far=o.altitude>1.15;if(S.view.k==='home'&&far!==S.far){S.far=far;for(const d of l){const p=labAt(d.cc,far);d.lat=p[0];d.lng=p[1]}G.htmlElementsData([...l])}
 const la=o.lat*FED,lo=o.lng*FED,hz=1/(1+o.altitude)+.05,put=[];
 for(const d of l){if(!d.el)continue;const a=d.lat*FED;let on=!(d.back=Math.sin(la)*Math.sin(a)+Math.cos(la)*Math.cos(a)*Math.cos(d.lng*FED-lo)<=hz);const back=d.back;
  if(on){if(!d.w){d.w=d.el.offsetWidth;d.h=d.el.offsetHeight}const s=G.getScreenCoords(d.lat,d.lng,.015),w=d.w/2+2,h=d.h/2+2,r=d.r=[s.x-w,s.y-h,s.x+w,s.y+h];
   if(r[2]<0||r[0]>W||r[3]<0||r[1]>H||put.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]))on=false;else put.push(r)}
  d.on=on;d.el.classList.toggle('off',!on);d.el.classList.toggle('gbk',back)}}

/* ---------- escudos: todos a la vista y del mismo tamaño ----------
   Donde hay muchos juntos, cada uno se corre lo justo para no tapar a otro; al acercar, vuelve a su lugar.
   d.ox, d.oy: cuánto se corrió, en píxeles. ESD: lado del casillero (el escudo mide ESD-2); lo decide la zona más poblada de la pantalla.
   De muy cerca, si entran casi todos, cada uno lleva además su nombre. */
const CR=36;let ESD=26,esP=null,esN=0,esQ=0,esX=null;
const ancho=t=>{if(!esX){esX=document.createElement('canvas').getContext('2d');esX.font=`600 12px ${getComputedStyle(document.body).fontFamily}`}return Math.min(118,esX.measureText(t).width+4)};
/* De lejos, los montones se abren hacia adentro del país y no sobre el mar o el vecino.
   Es una grilla del país: cada celda de afuera guarda cuánto falta (en celdas) hasta la de adentro más cercana. */
const MASC={};
function mascara(cc){if(MASC[cc]!==undefined)return MASC[cc];const F=S.world.filter(f=>f.properties.c===cc),l=S.clubs.filter(c=>c.c===cc).map(c=>c.ll);if(!F.length||!l.length)return MASC[cc]=null;
 const la=l.map(p=>p[0]),lo=l.map(p=>p[1]),n=Math.max(...la)+9,w=Math.min(...lo)-11,q=Math.max(.08,Math.max(n-Math.min(...la)+9,Math.max(...lo)+11-w)/200),C=Math.ceil((Math.max(...lo)+11-w)/q),R=Math.ceil((n-Math.min(...la)+9)/q),cv=document.createElement('canvas');cv.width=C;cv.height=R;
 const x=cv.getContext('2d',{willReadFrequently:true});x.beginPath();for(const f of F)for(const p of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)for(const a of p){a.forEach((v,i)=>x[i?'lineTo':'moveTo']((v[0]-w)/q,(n-v[1])/q));x.closePath()}x.fill('evenodd');
 const d=x.getImageData(0,0,C,R).data,X=new Int16Array(C*R),Y=new Int16Array(C*R),k2=Math.cos((n-R*q/2)*FED)**2;for(let i=0;i<C*R;i++)if(d[i*4+3]<110)X[i]=Y[i]=9999;
 const dis=(a,b)=>a*a*k2+b*b,ver=(i,j,a,b)=>{if(X[j]===9999)return;const p=X[j]+a,s=Y[j]+b;if(X[i]===9999||dis(p,s)<dis(X[i],Y[i])){X[i]=p;Y[i]=s}};
 for(let t=0;t<2;t++){for(let r=0;r<R;r++){for(let c=0;c<C;c++){const i=r*C+c;if(c)ver(i,i-1,-1,0);if(r){ver(i,i-C,0,-1);if(c)ver(i,i-C-1,-1,-1);if(c<C-1)ver(i,i-C+1,1,-1)}}for(let c=C-2;c>=0;c--)ver(r*C+c,r*C+c+1,1,0)}
  for(let r=R-1;r>=0;r--){for(let c=C-1;c>=0;c--){const i=r*C+c;if(c<C-1)ver(i,i+1,1,0);if(r<R-1){ver(i,i+C,0,1);if(c)ver(i,i+C-1,-1,1);if(c<C-1)ver(i,i+C+1,1,1)}}for(let c=1;c<C;c++)ver(r*C+c,r*C+c-1,-1,0)}}
 const h=new Uint32Array(81);for(let i=0;i<C*R;i++)h[Math.min(80,Math.ceil(Math.sqrt(dis(X[i],Y[i]))))]++;for(let i=1;i<81;i++)h[i]+=h[i-1];return MASC[cc]={n,w,q,C,R,X,Y,h,k:Math.sqrt(k2)}}
function escudos(){const G=S.G,L=(S.lab||[]).filter(d=>d.club&&d.el);if(!L.length)return;
 const o=G.pointOfView(),W=G.width(),H=G.height(),e=esP,k0=[L.length,OFF|0,W,H].join(),
  quieto=!!e&&e.k0===k0&&Math.abs(Math.log(o.altitude/e.altitude))<.003&&Math.hypot(o.lat-e.lat,(((o.lng-e.lng+540)%360)-180)*Math.cos(o.lat*FED))*pxDeg(o.altitude)<.5;
 if(quieto&&esQ)return;esP={...o,k0};esQ=quieto?1:0;
 const la=o.lat*FED,lo=o.lng*FED,hz=1/(1+o.altitude)+.05*Math.min(1,o.altitude*.6),V=[];
 for(const d of L){const a=d.lat*FED,back=Math.sin(la)*Math.sin(a)+Math.cos(la)*Math.cos(a)*Math.cos(d.lng*FED-lo)<=hz;if(back!==d.back){d.back=back;d.el.classList.toggle('gbk',back)}
  if(back)continue;const p=G.getScreenCoords(d.lat,d.lng,ALTC);if(p.x<-90||p.x>W+90||p.y<-90||p.y>H+90)continue;d.sx=p.x;d.sy=p.y;V.push(d)}
 const n=V.length;if(!n)return;
 /* cuántos hay alrededor del más rodeado: con eso el montón nunca pasa de unos 80 px de radio, o menos si el panel deja poco lugar */
 const lugar=DESK.matches||document.body.classList.contains('mapa')?150:Math.min(150,(H*(S.view.k==='division'?.26:.38)-60)*.76);
 let m=1;for(let i=0;i<n;i++){let k=1;const a=V[i];for(let j=0;j<n;j++)if(i!==j){const x=V[j].sx-a.sx,y=V[j].sy-a.sy;if(x*x+y*y<4900)k++}if(k>m)m=k}
 const D0=Math.max(15,Math.min(28+11*Math.max(0,Math.min(1,(.1-o.altitude)/.08)),lugar/Math.sqrt(m)));if(!esN||Math.abs(D0-ESD)>.7)ESD=D0;const D=ESD,DD=D*D;
 const x=new Float32Array(n),y=new Float32Array(n),I=[];V.forEach((d,i)=>{if(!esN){d.ox=.4*Math.sqrt(i+1)*Math.cos(i*2.4);d.oy=.4*Math.sqrt(i+1)*Math.sin(i*2.4)}x[i]=d.sx+d.ox;y[i]=d.sy+d.oy;I.push(i)});
 /* hasta dónde puede salirse del país: nada, si entran todos; en uno angosto como Chile, lo que haga falta */
 const pp=pxDeg(o.altitude),cc=V[0].club.c,M=o.altitude>.14&&V.every(d=>d.club.c===cc)?mascara(cc):null;let tol=0;if(M){const cel=(M.q*pp)**2*M.k,a=n*DD*1.35;while(tol<80&&M.h[tol]*cel<a)tol++;if(tol>25)tol=1e9;else tol*=M.q*pp}
 const celda=(d,dx,dy)=>{const k=Math.cos(d.lat*FED)*pp,c=Math.floor((d.lng+dx/k-M.w)/M.q),f=Math.floor((M.n-d.lat+dy/pp)/M.q);if(c<0||f<0||c>=M.C||f>=M.R)return null;const j=f*M.C+c;return M.X[j]||M.Y[j]?[M.X[j]*M.q*k,M.Y[j]*M.q*pp]:null};
 /* las islas que el contorno no trae (Canarias, Azores) quedan donde están: a nadie se lo empuja más allá de su propio lugar */
 const T=M&&tol<1e8?V.map(d=>{const v=celda(d,0,0);return Math.max(tol,v?Math.hypot(...v)+1:0)}):null;
 const adentro=()=>{for(let i=0;i<n;i++){const v=celda(V[i],x[i]-V[i].sx,y[i]-V[i].sy);if(!v)continue;const e=Math.hypot(...v);if(e>T[i]){const g=Math.min(.35,(e-T[i])/e);x[i]+=v[0]*g;y[i]+=v[1]*g}}};
 /* mientras el globo se mueve alcanza con unas vueltas; cuando para, una pasada más larga los deja lo más cerca posible de su lugar y sin taparse */
 const N=quieto?450:esN?26:150,S0=quieto?170:N-8;for(let t=0;t<N;t++){I.sort((a,b)=>x[a]-x[b]);let mv=0;
  for(let a=0;a<n;a++){const i=I[a];for(let b=a+1;b<n;b++){const j=I[b],dx=x[j]-x[i];if(dx>=D)break;const dy=y[j]-y[i],q=dx*dx+dy*dy;if(q>=DD)continue;let r=Math.sqrt(q),ux=1,uy=0;if(r<.01){r=0;ux=Math.cos(i*2.4+j);uy=Math.sin(i*2.4+j)}else{ux=dx/r;uy=dy/r}const p=(D-r)/2;x[i]-=ux*p;y[i]-=uy*p;x[j]+=ux*p;y[j]+=uy*p;if(p>mv)mv=p}}
  if(T)adentro();
  /* las últimas vueltas solo separan; antes, cada uno tira hacia su lugar */
  if(t<S0)for(let i=0;i<n;i++){x[i]+=(V[i].sx-x[i])*.05;y[i]+=(V[i].sy-y[i])*.05}else if(mv<.2)break}
 const k=(D-2)/CR;V.forEach((d,i)=>{const ox=x[i]-d.sx,oy=y[i]-d.sy;if(!d.tr||Math.abs(ox-d.ox)>.5||Math.abs(oy-d.oy)>.5||d.k!==k){d.ox=ox;d.oy=oy;d.k=k;d.tr=d.el.style.transform=`translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${k.toFixed(3)})`}});esN=1;
 /* nombres */
 const R=[],P=new Set();let q=0;if(o.altitude<.05&&k>.8){V.forEach((d,i)=>{if(x[i]<0||x[i]>W||y[i]<0||y[i]>H)return;q++;const w=(d.nw=d.nw||ancho(d.club.n))/2+3,a=x[i]-w,b=x[i]+w,c=y[i]+D/2-2,e=c+16;
  if(V.some((z,j)=>j!==i&&x[j]+D/2>a&&x[j]-D/2<b&&y[j]+D/2>c&&y[j]-D/2<e)||R.some(z=>a<z[2]&&b>z[0]&&c<z[3]&&e>z[1]))return;R.push([a,c,b,e]);P.add(d)});if(P.size<q*.6)P.clear()}
 for(const d of L){const s=P.has(d);if(s!==!!d.nm){d.nm=s;d.el.classList.toggle('nm',s)}}}

/* ---------- de cerca: terreno satelital ----------
   Sentinel-2 cloudless 2016, de EOX (CC BY 4.0). Se pide solo de cerca y con el globo casi quieto, para no gastar datos durante el vuelo.
   Abajo queda siempre la imagen del globo: sin conexión se ve esa. */
const SATU=(x,y,z)=>`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${y}/${x}.jpg`;
let TE=null,teA=null;const ALTS=.5;
function satBusca(){let base=null;S.G.scene().traverse(o=>{if(o.thresholds&&'tileUrl' in o)TE=o;else if(o.isMesh&&o.parent&&o.parent.__globeObjType==='globe')base=o});if(!TE||!base){TE=null;return}
 TE.maxLevel=13;TE.thresholds=TE.thresholds.map(t=>t*2);base.renderOrder=-3;TE.base=base;const add=TE.add;
 /* cada imagen entra con un fundido y un poco más oscura, para que se lean los escudos */
 TE.add=function(o){const m=o.material;if(m&&m.map){o.renderOrder=-1;m.color=new m.emissive.constructor(0xb4c2d2);if(!RM){m.transparent=true;m.opacity=0;const t0=performance.now(),f=()=>{const t=Math.min(1,(performance.now()-t0)/280);m.opacity=t;if(t<1)requestAnimationFrame(f);else m.transparent=false};f()}}return add.call(TE,o)};
 /* TE.ya: si ahora se pueden pedir. Sin este control, al alejarse de golpe pediría las de medio planeta */
 const up=TE.updatePov;let ojo=null;TE.updatePov=c=>{if(!TE.ya||!c||S.G.pointOfView().altitude>=ALTS)return;
  /* solo las que se ven bien: si no, también pediría las del horizonte y las del otro lado del globo */
  ojo=ojo||c.clone();ojo.copy(c,false);const d=c.position.length();ojo.far=Math.min(Math.sqrt(d*d-1e4)*1.03,(d-100)*2.4);ojo.updateProjectionMatrix();up.call(TE,ojo)};TE.ya=false;TE.tileUrl=SATU;addEventListener('online',()=>TE.clearTiles())}
function cerca(){const G=S.G,o=G.pointOfView(),a=o.altitude,b=banOf(a);if(b!==BAN){BAN=b;G.polygonCapColor(S.gfx.cap).polygonAltitude(S.gfx.alt).polygonStrokeColor(S.gfx.borde)}
 if(!SAT)return;if(!TE){if(a>=ALTS)return;satBusca();if(!TE)return}
 const on=a<ALTS;if(TE.visible!==on){TE.visible=on;TE.base.scale.setScalar(on?.999:1)}
 const hay=on&&TE.children.length>1;if(hay!==TE.hay){TE.hay=hay;document.body.classList.toggle('sat',hay)}
 const p=teA||o,quieto=on&&Math.abs(Math.log(a/p.altitude))<.09&&Math.hypot(o.lat-p.lat,(((o.lng-p.lng+540)%360)-180)*Math.cos(o.lat*FED))*pxDeg(a)<80;teA=o;if(TE.children.length>(DESK.matches?420:220))TE.clearTiles();const ya=TE.ya;TE.ya=quieto;if(quieto&&!ya)TE.updatePov(G.camera())}

/* mapa completo (celular): el panel baja y el globo queda libre */
const mapText=v=>{const b=$('#mapUp b');if(b)b.textContent=v.k==='home'?'Ver países':v.k==='country'?`Ver ${C_(v.cc).name}`:v.k==='flow'||v.k==='red'?'Ver la lista':'Ver clubes';$$('#mapbar [data-reg]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.reg===S.reg)))};
const regAt=o=>{const g=((o.lng+540)%360)-180;return g>-32&&g<60?'eu':o.lat>13?'na':'sa'};
function mapMode(on){const b=document.body,G=S.G;if(!G)return;if(DESK.matches||!GV.has(S.view.k))on=false;if(b.classList.contains('mapa')===on)return;b.classList.toggle('mapa',on);const ctl=G.controls();ctl.autoRotate=false;
 if(on){$('#page').scrollTop=0;onScroll();mapText(S.view);centerTo(.47,420);const px=Math.min(G.width()*.46,G.height()*.36);if(radPx(G.pointOfView().altitude)<px)zoomTo(altFor(px),420)}
 else{centerTo(CEN[S.view.k]||.31,420);if(S.view.k==='home'){const r=regAt(G.pointOfView());if(r!==S.reg)setReg(r,false);zoomTo(Math.max(G.pointOfView().altitude,homePov().altitude),420)}else if(GV.has(S.view.k))globeFor(S.view)}}
let zR=0;function zoomTo(alt,ms){const G=S.G,a=G.pointOfView().altitude;cancelAnimationFrame(zR);if(!ms||RM){G.pointOfView({altitude:alt});return}const t0=performance.now(),f=n=>{const t=Math.min(1,Math.max(0,(n-t0)/ms));G.pointOfView({altitude:a+(alt-a)*(1-(1-t)**3)});if(t<1)zR=requestAnimationFrame(f)};zR=requestAnimationFrame(f)}
function setReg(k,fly){S.reg=k;LS.set('reg',k);if(fly)cancelAnimationFrame(zR);if(S.view.k==='home'){S.lab.sort(regFirst);S.labK=''}$$('[data-reg]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.reg===k)));const t=$('#ctiles');if(t)t.innerHTML=countryTiles();if(fly&&S.G&&S.view.k==='home'){const m=document.body.classList.contains('mapa'),p=homePov();S.G.controls().autoRotate=!RM&&!m&&k==='sa';if(m)p.altitude=Math.min(p.altitude,altFor(Math.min(S.G.width()*.46,S.G.height()*.36)));S.G.pointOfView(p,RM?0:1200)}}
document.addEventListener('visibilitychange',()=>{if(!S.G)return;if(document.hidden)S.G.pauseAnimation();else globeResume()});
const globeResume=()=>{if(S.G&&(GV.has(S.view.k)||DESK.matches&&S.view.k==='club'))S.G.resumeAnimation()};

/* ---------- gestos en el celular ----------
   El panel (#page) recibe siempre los toques; el hueco de arriba y el globo comparten estos gestos:
   un dedo gira en cualquier dirección, dos dedos acercan y un toque entra. Al mover el globo, el panel se corre. */
const inRing=(r,x,y)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const inGeo=(g,x,y)=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).some(p=>inRing(p[0],x,y)&&!p.slice(1).some(h=>inRing(h,x,y)));
function globeTap(x,y){const G=S.G,r=$('#globe').getBoundingClientRect(),px=x-r.left,py=y-r.top;
 /* el escudo más cercano al dedo, donde se lo ve */
 let q=null,qd=Math.max(20,ESD*.8);for(const d of S.lab||[]){if(!d.club||d.back||!d.el)continue;const s=G.getScreenCoords(d.lat,d.lng,ALTC),e=Math.hypot(s.x+d.ox-px,s.y+d.oy-py);if(e<qd){qd=e;q=d}}if(q){buzz();go(q.club.id);return}
 const L=(S.lab||[]).filter(d=>d.on&&d.r&&px>d.r[0]-5&&px<d.r[2]+5&&py>d.r[1]-5&&py<d.r[3]+5).sort((a,b)=>Math.hypot(px-(a.r[0]+a.r[2])/2,py-(a.r[1]+a.r[3])/2)-Math.hypot(px-(b.r[0]+b.r[2])/2,py-(b.r[1]+b.r[3])/2))[0];if(L){buzz();go(L.cc.toLowerCase());return}
 const ll=G.toGlobeCoords(px,py);if(!ll)return;
 const f=S.world.find(f=>inGeo(f.geometry,ll.lng,ll.lat));let c=f&&f.properties.c;if(!c||c==='AQ')return;c=ACTIVE.has(ALIAS[c])?ALIAS[c]:c;
 if(ACTIVE.has(c)){if(S.selC!==c){buzz();go(c.toLowerCase())}}else toast(`${cname(f)}: todavía no está en la app.`)}
function globeTouch(){const P=new Map();let g=null,vx=0,vy=0,raf=0,idle=0;
 const cen=()=>{const a=[...P.values()];return a.length<2?{x:a[0].x,y:a[0].y,d:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.max(30,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))}};
 const turn=(dx,dy,z=1,c)=>{const G=S.G,o=G.pointOfView(),far=altFor(G.width()*.3),alt=Math.max(ALT0,Math.min(far,o.altitude*z)),k=1/pxDeg(alt);let gx=dx*k,gy=dy*k;
  /* al acercar con dos dedos, el lugar que queda entre ellos no se mueve */
  if(c&&z!==1){const r=Math.min(G.width()*.5,radPx(o.altitude)*.7),e=1/pxDeg(o.altitude)-k,lim=v=>Math.max(-r,Math.min(r,v));gx-=lim(c.x-G.width()/2)*e;gy-=lim(c.y-G.height()*CENT)*e}
  const lat=Math.max(-80,Math.min(80,o.lat+gy));G.pointOfView({lat,lng:o.lng-gx/Math.max(.25,Math.cos(lat*FED)),altitude:alt})};
 const rest=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(S.G&&S.view.k==='home'&&!RM&&S.reg==='sa'&&!document.body.classList.contains('mapa'))S.G.controls().autoRotate=true},9000)};
 const down=e=>{if(DESK.matches||!S.G||P.size>1||e.target.closest('button'))return;cancelAnimationFrame(raf);cancelAnimationFrame(zR);clearTimeout(idle);vx=vy=0;P.set(e.pointerId,{x:e.clientX,y:e.clientY});try{e.currentTarget.setPointerCapture(e.pointerId)}catch(x){}
  if(P.size===1)g={x:e.clientX,y:e.clientY,t:e.timeStamp,lt:e.timeStamp,mv:false,l:cen()};else{g.mv=true;g.l=cen();S.G.controls().autoRotate=false}};
 const move=e=>{const p=P.get(e.pointerId);if(!p||!g)return;p.x=e.clientX;p.y=e.clientY;if(!g.mv){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<9)return;g.mv=true;g.l=cen();S.G.controls().autoRotate=false}
  if(!document.body.classList.contains('mapa'))mapMode(true);
  const c=cen(),dx=c.x-g.l.x,dy=c.y-g.l.y,dt=Math.max(6,e.timeStamp-g.lt);if(c.d&&g.l.d)cancelAnimationFrame(zR);turn(dx,dy,c.d&&g.l.d?g.l.d/c.d:1,c);if(P.size===1){vx=.55*vx+.45*dx/dt;vy=.55*vy+.45*dy/dt}else vx=vy=0;g.l=c;g.lt=e.timeStamp};
 const up=e=>{if(!P.delete(e.pointerId)||!g)return;if(P.size){g.l=cen();vx=vy=0;return}const q=g;g=null;
  if(e.type==='pointerup'&&!q.mv){if(e.timeStamp-q.t<900)globeTap(e.clientX,e.clientY);return}
  if(e.type==='pointerup'&&!RM&&e.timeStamp-q.lt<70&&Math.hypot(vx,vy)>.08){let last=performance.now();const step=n=>{const dt=Math.min(40,Math.max(1,n-last));last=n;turn(vx*dt,vy*dt);const f=Math.pow(.9952,dt);vx*=f;vy*=f;if(Math.hypot(vx,vy)>.012)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}rest()};
 for(const el of [$('#page>.gap'),$('#globe')]){el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
 const bar=$('#mapbar');let by=null;bar.addEventListener('touchstart',e=>{by=e.touches[0].clientY},{passive:true});bar.addEventListener('touchmove',e=>{if(by!=null&&by-e.touches[0].clientY>24){by=null;mapMode(false)}},{passive:true})}
