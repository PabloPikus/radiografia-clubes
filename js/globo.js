'use strict';
/* Radiografía de clubes · cielo y globo 3D (globe.gl). */
const LABELS=[{cc:'AR',lat:-39,lng:-66},{cc:'BR',lat:-9,lng:-49},{cc:'CL',lat:-28,lng:-75.5},{cc:'UY',lat:-34,lng:-51.5},{cc:'CO',lat:4,lng:-75.5},{cc:'PY',lat:-22.8,lng:-59},{cc:'VE',lat:7.6,lng:-64.5}];
function stars(){const cv=$('#stars'),dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
 const g=x.createRadialGradient(w*.5,h*.42,0,w*.5,h*.42,Math.max(w,h)*.8);g.addColorStop(0,'#071426');g.addColorStop(1,'#02050A');x.fillStyle=g;x.fillRect(0,0,w,h);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const n=Math.round(w*h/2600);
 for(let i=0;i<n;i++){const r=rnd()<.93?rnd()*.9+.25:rnd()*1.3+.9;x.globalAlpha=.25+rnd()*.7;x.fillStyle=rnd()<.15?'#cfe6ff':'#ffffff';x.beginPath();x.arc(rnd()*w,rnd()*h,r,0,6.283);x.fill()}x.globalAlpha=1}
const DN=(()=>{try{return new Intl.DisplayNames(['es'],{type:'region'})}catch(e){return null}})();
const cname=d=>{const c=d.properties.c;if(c==='FK')return 'Islas Malvinas';try{return (c&&DN&&DN.of(c))||d.properties.n}catch(e){return d.properties.n}};
const ACTIVE=new Set(CC);
function initGlobe(world,earth,topo){const el=$('#globe');if(typeof Globe!=='function'){gfail();return}let G;
 const hold=document.createElement('div');hold.style.cssText='position:absolute;inset:0;opacity:0;transition:opacity .9s';el.append(hold);
 try{G=Globe({animateIn:false,rendererConfig:{antialias:true,alpha:true,powerPreference:'low-power'}})(hold)}catch(e){try{G=Globe({animateIn:false})(hold)}catch(e2){gfail();return}}
 S.G=G;S.world=Array.isArray(world)?world:world.features;
 const cap=d=>{const c=d.properties.c;if(ACTIVE.has(c)){if(d===S.hov)return 'rgba(108,195,255,.42)';return S.selC===c?'rgba(108,195,255,.30)':'rgba(108,195,255,.15)'}return d===S.hov?'rgba(255,255,255,.14)':'rgba(255,255,255,.03)'};
 const alt=d=>{const c=d.properties.c;if(d===S.hov)return ACTIVE.has(c)?.03:.012;if(S.selC===c)return .016;return ACTIVE.has(c)?.008:.004};
 S.gfx={cap,alt};
 G.backgroundColor('rgba(0,0,0,0)').globeImageUrl(earth).bumpImageUrl(topo).showAtmosphere(true).atmosphereColor('#6cc3ff').atmosphereAltitude(.17)
  .polygonsData((Array.isArray(world)?world:world.features).filter(f=>f.properties.c!=='AQ'))
  .polygonCapColor(cap).polygonSideColor(()=>'rgba(108,195,255,.10)').polygonStrokeColor(d=>ACTIVE.has(d.properties.c)?'rgba(185,227,255,.95)':'rgba(255,255,255,.30)')
  .polygonAltitude(alt).polygonsTransitionDuration(RM?0:220)
  .polygonLabel(d=>{const a=ACTIVE.has(d.properties.c);const n=a?S.clubs.filter(c=>c.c===d.properties.c).length:0;return `<div class="gtip"><b>${esc(cname(d))}</b><span>${a?`${n} clubes. Tocá para entrar`:'Próximamente'}</span></div>`})
  .onPolygonHover(d=>{S.hov=d||null;G.polygonCapColor(cap).polygonAltitude(alt);el.style.cursor=d?'pointer':''})
  .onPolygonClick(d=>{const c=d&&d.properties.c;if(ACTIVE.has(c)){buzz();go(c.toLowerCase())}else if(d)toast(`${cname(d)}: todavía no está en la app.`)})
  .pointsData([]).pointLat(d=>d.ll[0]).pointLng(d=>d.ll[1]).pointColor(d=>{const a=(d.pc||d.col)[0];return /^#f{6}$/i.test(a)?((d.pc||d.col)[1]||'#E8EEF5'):lum(a)<.03?'#8FA3B8':a}).pointAltitude(.018).pointRadius(d=>(/1$/.test(d.dv)?.2:.13)*(DESK.matches?1:1.7)).pointResolution(10).pointsMerge(false).pointsTransitionDuration(RM?0:400)
  .pointLabel(d=>`<div class="gtip"><b>${esc(d.n)}</b><span>${esc(d.city)}</span></div>`).onPointClick(d=>go(d.id))
  .ringsData([]).ringLat(d=>d.ll[0]).ringLng(d=>d.ll[1]).ringColor(()=>t=>`rgba(185,227,255,${1-t})`).ringMaxRadius(2.4).ringPropagationSpeed(1.5).ringRepeatPeriod(1000)
  .htmlElementsData([]).htmlLat(d=>d.lat).htmlLng(d=>d.lng).htmlAltitude(.02).htmlElement(d=>{const n=S.clubs.filter(c=>c.c===d.cc).length;const b=document.createElement('button');b.type='button';b.className='glab';b.innerHTML=`${esc(C_(d.cc).name)}<small>${n} clubes</small>`;b.addEventListener('click',e=>{e.stopPropagation();go(d.cc.toLowerCase())});return b});
 try{G.renderer().setPixelRatio(Math.min(devicePixelRatio||1,DESK.matches?2:1.75))}catch(e){}
 try{const m=G.globeMaterial();if(m.specular)m.specular.setHex(0x000000);m.shininess=0}catch(e){}
 const ctl=G.controls();ctl.autoRotate=!RM;ctl.autoRotateSpeed=.32;ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.minDistance=128;ctl.maxDistance=520;
 new ResizeObserver(()=>{if(el.clientWidth&&el.clientHeight)G.width(el.clientWidth).height(el.clientHeight)}).observe(el);
 G.onGlobeReady(()=>{hold.style.opacity=1;const p=$('#globe .planet');if(p)setTimeout(()=>p.remove(),900)});
 setTimeout(()=>{hold.style.opacity=1},4000);
 globeFor(S.view,true)}
function gfail(){$('#globe').innerHTML='<div class="gfail"><p>El globo 3D no está disponible en este dispositivo. Elegí el país en la lista.</p></div>'}
const GV=new Set(['home','country','division']);
function globeFor(v,instant){const G=S.G;if(!G)return;
 const show=GV.has(v.k)||DESK.matches&&v.k==='club';if(!show){S.selC=null;G.pauseAnimation();return}
 const ms=instant||RM?0:1500,ctl=G.controls();G.resumeAnimation();
 if(v.k==='home'){S.selC=null;ctl.autoRotate=!RM;G.pointsData([]).ringsData([]).htmlElementsData(DESK.matches?LABELS:[]);G.pointOfView({lat:-14,lng:-60,altitude:DESK.matches?2.05:2.35},ms)}
 else{ctl.autoRotate=false;S.selC=v.cc;const C=C_(v.cc);G.htmlElementsData([]);
  G.pointsData(v.k==='division'?S.clubs.filter(c=>c.dv===v.id):S.clubs.filter(c=>c.c===v.cc));
  if(v.k==='club'){const c=S.by[v.id];G.ringsData([c]);G.pointOfView({lat:c.ll[0],lng:c.ll[1],altitude:Math.min(C.pov.altitude,1)},ms)}
  else{G.ringsData([]);G.pointOfView(C.pov,ms)}}
 if(S.gfx)G.polygonCapColor(S.gfx.cap).polygonAltitude(S.gfx.alt)}
document.addEventListener('visibilitychange',()=>{if(!S.G)return;if(document.hidden)S.G.pauseAnimation();else globeResume()});
const globeResume=()=>{if(S.G&&(GV.has(S.view.k)||DESK.matches&&S.view.k==='club'))S.G.resumeAnimation()};

/* ---------- el globo en el celular ----------
   La página cubre el globo para que siempre se pueda deslizar. El hueco de arriba le pasa los gestos: de costado gira, un toque entra. */
const inRing=(r,x,y)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const inGeo=(g,x,y)=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).some(p=>inRing(p[0],x,y)&&!p.slice(1).some(h=>inRing(h,x,y)));
function globeTap(x,y){const G=S.G,r=$('#globe').getBoundingClientRect(),px=x-r.left,py=y-r.top,ll=G.toGlobeCoords(px,py);if(!ll)return;
 let best=null,bd=26;for(const c of G.pointsData()){if(Math.abs(c.ll[0]-ll.lat)>12||Math.abs(c.ll[1]-ll.lng)>12)continue;const s=G.getScreenCoords(c.ll[0],c.ll[1],.018),d=Math.hypot(s.x-px,s.y-py);if(d<bd){bd=d;best=c}}
 if(best){buzz();go(best.id);return}
 const f=S.world.find(f=>inGeo(f.geometry,ll.lng,ll.lat)),c=f&&f.properties.c;if(!c||c==='AQ')return;
 if(ACTIVE.has(c)){if(S.selC!==c){buzz();go(c.toLowerCase())}}else toast(`${cname(f)}: todavía no está en la app.`)}
function gapInit(){const el=$('#page>.gap');let p=null,v=0,raf=0,idle=0;
 const perPx=()=>{const G=S.G,d=1+G.pointOfView().altitude,R=$('#globe').clientHeight/2/Math.tan(G.camera().fov*Math.PI/360)/Math.sqrt(d*d-1);return 57.3/R};
 const spin=(dx,dy)=>{const o=S.G.pointOfView(),k=perPx();S.G.pointOfView({lat:Math.max(-62,Math.min(62,o.lat+dy*k)),lng:o.lng-dx*k,altitude:o.altitude})};
 const rest=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(S.G&&S.view.k==='home'&&!RM)S.G.controls().autoRotate=true},5000)};
 el.addEventListener('pointerdown',e=>{if(!S.G||!e.isPrimary)return;cancelAnimationFrame(raf);v=0;p={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:e.timeStamp,lt:e.timeStamp,mv:false}});
 el.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;if(!p.mv){if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<8)return;p.mv=true;S.G.controls().autoRotate=false;try{el.setPointerCapture(p.id)}catch(x){}}
  const dx=e.clientX-p.lx,dy=e.clientY-p.ly;spin(dx,dy);v=.5*v+.5*dx/Math.max(6,e.timeStamp-p.lt);p.lx=e.clientX;p.ly=e.clientY;p.lt=e.timeStamp});
 el.addEventListener('pointerup',e=>{if(!p||e.pointerId!==p.id)return;const q=p;p=null;if(!q.mv){if(e.timeStamp-q.t<900)globeTap(e.clientX,e.clientY);return}
  if(!RM&&e.timeStamp-q.lt<60&&Math.abs(v)>.08){let last=performance.now();const step=n=>{const dt=Math.min(40,n-last);last=n;spin(v*dt,0);v*=Math.pow(.9955,dt);if(Math.abs(v)>.012)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}rest()});
 el.addEventListener('pointercancel',e=>{if(p&&e.pointerId===p.id){if(p.mv)rest();p=null}});}
