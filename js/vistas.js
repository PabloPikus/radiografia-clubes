'use strict';
/* Radiografía de clubes · navegación y vistas: inicio, país, categoría, agenda, mi lista y datos. */
const ROOTS={inicio:'home',radar:'radar',jugadores:'players',agenda:'agenda',lista:'lista',datos:'datos'};
const TABOF={home:'inicio',country:'inicio',division:'inicio',club:'inicio',radar:'radar',players:'jugadores',agenda:'agenda',lista:'lista',datos:''};
const curHash=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1)).toLowerCase()}catch(e){}return /^codigo/.test(h)?'inicio':h||'inicio'};
function parse(h=curHash()){if(!S.meta)return {k:'home'};
 if(ROOTS[h])return {k:ROOTS[h]};if(/^radar-[a-z]+$/.test(h))return {k:'radar',tab:h.slice(6)};if(/^lista-[a-z]+$/.test(h))return {k:'lista',tab:h.slice(6)};
 const cc=h.toUpperCase();if(CC.includes(cc))return {k:'country',cc};if(S.meta.divs[h])return {k:'division',id:h,cc:S.meta.divs[h].cc};
 if(S.by[h])return {k:'club',id:h,cc:S.by[h].c};return {k:'home'}}
/* pila propia: permite saber si se va para adelante o para atrás y recuperar el desplazamiento */
const NAV={st:[],sc:{},ua:false};
function go(h){if(curHash()===h){$('#page').scrollTo({top:0,behavior:RM?'auto':'smooth'});return}location.hash=h}
function goBack(){if(NAV.st.length>1){history.back();return}const v=S.view;go(v.k==='club'?S.by[v.id].dv:v.k==='division'?v.cc.toLowerCase():'inicio')}
addEventListener('popstate',e=>{NAV.ua=!!e.hasUAVisualTransition});
addEventListener('hashchange',()=>{const h=curHash(),st=NAV.st;let dir='fwd';if(st.length>1&&st[st.length-2]===h){st.pop();dir='back'}else{if(ROOTS[h]&&ROOTS[st[st.length-1]])dir='tab';st.push(h);if(st.length>60)st.shift()}
 closeAllOverlays();route(true,dir)});
function route(anim,dir='fwd'){const v=parse(),pg=$('#page');NAV.sc[NAV.cur]=pg.scrollTop;NAV.cur=curHash();const to=dir==='back'?NAV.sc[NAV.cur]||0:0;
 const run=()=>{render(v);pg.scrollTop=to;onScroll()};
 if(anim&&document.startViewTransition&&!RM&&!NAV.ua){document.documentElement.dataset.nav=dir;try{const t=document.startViewTransition(run),cut=setTimeout(()=>{try{t.skipTransition()}catch(e){}},900);t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>{clearTimeout(cut);delete document.documentElement.dataset.nav})}catch(e){run()}}else run();NAV.ua=false}
const WIDE=new Set(['radar','players','agenda','lista','datos','club']);
function render(v){S.view=v;const b=document.body;b.dataset.v=v.k;b.dataset.g=GV.has(v.k)?'1':'0';b.dataset.w=WIDE.has(v.k)?'wide':'';b.classList.remove('down');
 const el=$('#view');el.innerHTML=v.k==='home'?homeView():v.k==='country'?countryView(v.cc):v.k==='division'?divisionView(v.id):v.k==='club'?clubView(S.by[v.id]):v.k==='radar'?radarView(v.tab):v.k==='players'?playersView():v.k==='agenda'?agendaView():v.k==='lista'?listaView(v.tab):datosView();
 if(v.k==='club')clubOpened(S.by[v.id]);if(v.k==='players')playersPaint();if(v.k==='radar')railCenter();if(v.k==='agenda')railsShow();if(v.k==='datos')datosOpened();
 const tab=TABOF[v.k];$$('#dock a').forEach(a=>{if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=(v.k==='club'?S.by[v.id].n+' · ':v.k==='division'?D_(v.id).name+' · ':v.k==='country'?C_(v.cc).name+' · ':v.k==='radar'?'Radar · ':v.k==='players'?'Jugadores · ':v.k==='agenda'?'Agenda · ':v.k==='lista'?'Mi lista · ':'')+'Radiografía de clubes';
 $('#bar').hidden=v.k==='club'&&!DESK.matches;globeFor(v);aiUI();ttsUI()}
/* vuelve a dibujar sin mover la pantalla (llegaron datos nuevos) */
function refreshView(){if(S.view.k==='players'&&document.activeElement&&document.activeElement.id==='plq')return;const a=document.activeElement;if(a&&/^(note|ask|fq)$/.test(a.id))return;const pg=$('#page'),t=pg.scrollTop;render(S.view);pg.scrollTop=t;onScroll()}

/* ---------- piezas ---------- */
const chip=(id,x)=>{const c=S.by[id];return c?`<button class="cchip" type="button" data-go="${esc(c.id)}">${badge(c,30)}<span>${esc(c.n)}</span>${typeof x==='string'&&x?`<small class="num">${esc(x)}</small>`:''}</button>`:''};
const srcLink=k=>{const s=S.meta.sources[k];return s?`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`:''};
function crumbs(items){const last=items.length>1?items[items.length-2]:['inicio','Mapa'];return `<nav class="crumbs" aria-label="Ubicación"><button class="back" type="button" data-back>${ico('back',19,2.2)}<span>${esc(last[1])}</span></button><ol><li><a href="#inicio">Mapa</a></li>${items.map(([h,t],i)=>`<li>${i<items.length-1?`<a href="#${esc(h)}">${esc(t)}</a>`:esc(t)}</li>`).join('')}</ol></nav>`}
const dateBox=iso=>{if(!iso)return '<div class="d"></div>';const d=dparts(iso);return `<div class="d">${esc(d.d)}<small>${esc(d.m)}</small></div>`};
const newsLi=n=>`<button class="li" type="button" data-go="${esc(n.c.id)}">${dateBox(n.iso)}<div class="x"><b class="clamp2">${esc(n.t)}</b><span class="s">${esc(n.c.n)}</span></div>${badge(n.c,34)}</button>`;
function agItem(a){const d=dparts(a.d);return `<div class="agi"><div class="d">${a.approx?'~':''}${esc(d.d)}<small>${esc(d.m)}</small></div><div><b>${esc(a.t)}</b><p class="clamp3" data-exp>${a.d2?`Hasta el ${esc(dparts(a.d2).d)} de ${esc(dparts(a.d2).ml)}. `:''}${esc(a.w||'')}${a.approx?' Fecha estimada.':''}</p></div><button class="ib" type="button" data-cal="${esc(JSON.stringify({t:a.t,d:a.d,d2:a.d2||'',w:a.w||''}))}" aria-label="Agregar al calendario: ${esc(a.t)}">${ico('plus',20)}</button></div>`}
const stamp=t=>t?`Al ${dmy(t)}`:'';

/* ---------- inicio ---------- */
const countryTiles=()=>CC.filter(cc=>regOf(cc)===S.reg).map(cc=>{const C=C_(cc),k=S.clubs.filter(c=>c.c===cc).length;return `<button class="ctile" type="button" data-go="${cc.toLowerCase()}">${flag(cc,42)}<b>${esc(C.name)}</b><span>${k} clubes</span></button>`}).join('');
const regSeg=()=>{const l=REG.filter(r=>CC.some(c=>regOf(c)===r.k));return l.length<2?'':`<div class="seg regs" role="group" aria-label="Región">${l.map(r=>`<button type="button" data-reg="${r.k}" aria-pressed="${r.k===S.reg}">${esc(r.t)}</button>`).join('')}</div>`};
function homeView(){const R=radar(),n=S.clubs.length;const dl=R.needs.filter(x=>x.k.includes('del')).length,nw=R.dts.filter(x=>x.k==='new').length,vc=R.dts.filter(x=>x.k==='vac'||x.k==='int').length;
 const en=R.ends.filter(x=>x.con&&conDays(x.con)<=200).length,kd=R.kids.length;const chg=LS.get('chg',[]).filter(x=>S.by[x.id]).slice(0,5);const fav=[...S.favs].map(id=>S.by[id]).filter(Boolean);
 const hot=[['radar-puestos','target',R.needs.length,`pedidos de refuerzos publicados, ${dl} de delanteros`],['radar-tecnicos','coach',nw,`entrenadores nuevos y ${vc} cargos vacantes o interinos`],['radar-contratos','clock',en,'contratos que vencen en los próximos meses'],['radar-juveniles','kid',kd,'juveniles en selecciones nacionales'],['radar-inhibidos','alert',R.bans.length,'clubes en la lista de inhibidos de la FIFA']].filter(x=>x[2]);
 const mt=S.P.meets.filter(m=>(m.at||'').slice(0,10)>=todayISO()).sort((a,b)=>a.at.localeCompare(b.at))[0];
 return `<div id="home"><div class="grab" aria-hidden="true"></div><h1 style="padding-top:26px">¿Qué club tenés que conocer hoy?</h1>
 <button class="hfind" type="button" data-find>${ico('search',21,2)}<span>Buscar club, dirigente o jugador</span></button>
 ${mt&&S.by[mt.club]?`<button class="inst" type="button" data-go="${esc(mt.club)}">${badge(S.by[mt.club],44)}<span class="x" style="flex:1"><b style="color:var(--ink)">Reunión con ${esc(S.by[mt.club].n)}</b>${esc(meetWhen(mt))}</span>${chev}</button>`:''}
 ${regSeg()}<div class="ctl2" id="ctiles">${countryTiles()}</div>
 ${PWA&&!STANDALONE?`<button class="inst" type="button" data-install>${MARK(42)}<span style="flex:1"><b style="color:var(--ink)">Instalá la app en tu ${/android|iphone|ipad|mobile/i.test(navigator.userAgent)?'celular':'equipo'}</b>Se abre a pantalla completa y funciona sin conexión.</span>${chev}</button>`:''}
 ${fav.length?`<section class="sec"><h3>Tus clubes</h3><div class="rail">${fav.map(c=>chip(c.id)).join('')}</div></section>`:''}
 <section class="sec"><h3>Para actuar esta semana</h3><div class="hot">${hot.map(([h,i,k,t])=>`<a href="#${h}">${ico(i,26)}<b class="num">${fmt(k)}</b><span>${esc(t)}</span></a>`).join('')}</div></section>
 ${chg.length?`<section class="sec"><h3>Cambios desde tu última visita</h3><div class="grp">${chg.map(x=>`<button class="li" type="button" data-go="${esc(x.id)}">${badge(S.by[x.id],36)}<div class="x"><b>${esc(S.by[x.id].n)}: nuevo ${esc(x.f)}</b><span class="s">${esc(x.b)}, en lugar de ${esc(x.a)}</span></div>${chev}</button>`).join('')}</div></section>`:''}
 <section class="sec"><h3>Últimas noticias</h3><div class="grp news">${R.news.slice(0,6).map(newsLi).join('')}</div><a class="lnk" href="#radar-noticias">Ver todas las noticias ${ico('chev',16,2)}</a></section>
 <section class="sec"><h3>Próximas fechas</h3><div class="grp">${agendaAll().slice(0,3).map(agItem).join('')}</div><a class="lnk" href="#agenda">Ver la agenda completa ${ico('chev',16,2)}</a></section>
 <p class="muted small" style="margin-top:22px">${fmt(n)} clubes de ${CC.length} países. ${S.liveAt?`Datos actualizados el ${esc(dmy(S.liveAt))}.`:''} <a href="#datos">Datos y actualización</a></p></div>`}

/* ---------- país ---------- */
function countryView(cc){const C=C_(cc),cl=S.clubs.filter(c=>c.c===cc),R=radar(),eu=C.divs.some(id=>D_(id).prog);
 const dt=C.divs.map(id=>{const d=D_(id),n=cl.filter(c=>c.dv===id).length;const ch=d.champ?d.champ.filter(x=>S.by[x]).map(x=>S.by[x].n):[...new Set(C.champs.filter(x=>{const c=S.by[x[1]];return c&&c.dv===id&&!/Copa|Super|Trofeo|Recopa/.test(x[0])}).map(x=>S.by[x[1]].n))];
  const top=d.prog?cl.filter(c=>c.dv===id).sort((a,b)=>a.s26.pos-b.s26.pos)[0]:null;
  return `<button class="dtile" type="button" data-go="${id}"><span class="t">${d.tier===1?'Primera categoría':'Segunda categoría'}</span><span class="n num">${n}<small>clubes</small></span><b>${esc(d.name)}</b><span class="c">${top?`Primero hoy: ${esc(top.n)}. `:''}${ch.length?`${d.prog?'Último campeón':ch.length>1?'Campeones 2026':'Campeón 2026'}: ${esc(joinY(ch))}`:esc(d.long)}</span></button>`}).join('');
 const champs=C.champs.map(([t,id,nm])=>{const c=S.by[id];return c?`<button class="li" type="button" data-go="${esc(id)}">${badge(c,36)}<div class="x"><b>${esc(c.n)}</b><span class="s">${esc(t)}</span></div>${chev}</button>`:nm?`<div class="li"><span class="av" style="width:36px;height:36px;font-size:14px">${esc(nm.slice(0,2).toUpperCase())}</span><div class="x"><b>${esc(nm)}</b><span class="s">${esc(t)}</span></div></div>`:''}).join('');
 const old=y=>/Sub-(1[89]|2\d)|Mayor/.test(y.sel);const yt=cl.map(c=>{const Y=youth(c),a=Y.filter(old).length;return [c,a,Y.length-a]}).filter(x=>x[1]+x[2]).sort((a,b)=>(b[1]+b[2])-(a[1]+a[2])||a[0].n.localeCompare(b[0].n)).slice(0,10);const mx=Math.max(1,...yt.map(x=>x[1]+x[2]));
 const bars=yt.map(([c,a,b])=>`<button class="brow" type="button" data-go="${esc(c.id)}" aria-label="${esc(c.n)}: ${a+b} juveniles"><span class="w">${badge(c,28)}<span>${esc(c.n)}</span></span><span class="btrack">${a?`<i style="width:${a/mx*100}%;background:#6CC3FF"></i>`:''}${b?`<i style="width:${b/mx*100}%;background:#3E7CB1"></i>`:''}</span><b class="num">${a+b}</b></button>`).join('');
 const ag=agendaAll().filter(a=>okAg(cc,a)).slice(0,6),nw=R.news.filter(n=>n.c.c===cc).slice(0,5);
 /* en Europa, cada club lleva su puesto de hoy en la fase de liga */
 const euPos=id=>{const e=EN(S.by[id]).eu;return e?`${e[1]}.º`:''};
 const cups=cupsOf(cc).map((k,i)=>`<div class="mv"${i?' style="margin-top:18px"':''}><h4>${MOV.cup} ${esc(k.t)}</h4><div class="chips">${[...k.ids].sort((a,b)=>eu?(parseInt(euPos(a))||99)-(parseInt(euPos(b))||99):0).map(id=>chip(id,euPos(id))).join('')}</div></div>`).join('');
 const mv=(ic,t,ids,extra='')=>ids.length||extra?`<div class="mv"><h4>${ic} ${t}</h4><div class="chips">${ids.map(id=>chip(id)).join('')}</div>${extra}</div>`:'';
 const upN=arr(C.upN).length?`<div class="chips"${arr(C.up).length?' style="margin-top:8px"':''}>${C.upN.map(n=>`<span class="cchip" style="padding-left:14px">${esc(n)}</span>`).join('')}</div>`:'';
 const zd=eu?cl.filter(c=>/^(de|pr)$/.test(zOf(c))).sort((a,b)=>a.s26.pos-b.s26.pos).map(c=>c.id):[];
 const mvs=eu?mv(MOV.up,'Recién ascendidos',arr(C.asc))+mv(MOV.down,'Hoy en zona de descenso o promoción',zd):mv(MOV.up,'Suben',arr(C.up),upN+(C.pend?`<p class="muted small" style="margin:12px 0 8px">${esc(C.pend.t)}:</p><div class="chips">${C.pend.ids.map(id=>chip(id)).join('')}</div>`:''))+mv(MOV.down,'Bajan',arr(C.down));
 return `${crumbs([[cc.toLowerCase(),C.name]])}
 <div class="vh">${flag(cc,66)}<div><h2>${esc(C.name)}</h2><p>${esc(C.fed)}, ${cl.length} clubes</p></div></div>
 <section class="sec" style="margin-top:20px"><div class="dtiles">${dt}</div></section>
 ${nw.length?`<section class="sec"><h3>Últimas noticias</h3><div class="grp news">${nw.map(newsLi).join('')}</div></section>`:''}
 ${cups&&eu?`<section class="sec"><h3>Copas internacionales</h3>${cups}<p class="muted small" style="margin-top:12px">El número es el puesto de hoy en la fase de liga.</p></section>`:''}
 <section class="sec"><h3>${eu?'Últimos campeones':'Campeones de 2026'}</h3><div class="grp">${champs}</div></section>
 ${mvs?`<section class="sec"><h3>${eu?'Ascensos y descensos':'Qué cambia para 2027'}</h3><div class="two">${mvs}</div></section>`:''}
 ${cups&&!eu?`<section class="sec"><h3>Copas internacionales</h3>${cups}</section>`:''}
 ${arr(C.notes).length?`<div class="grp" style="margin-top:18px"><ul class="lst small muted">${C.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}
 <section class="sec"><h3>Fábricas de talento</h3><p class="muted small" style="margin:-4px 0 12px">Clubes con más futbolistas en las últimas convocatorias juveniles.${C.yn?` ${esc(C.yn)}`:''}</p>${bars?`<div class="bars">${bars}</div><div class="legend"><span><i style="background:#6CC3FF"></i>Sub-18 a mayores</span><span><i style="background:#3E7CB1"></i>Sub-15 a Sub-17</span></div>`:'<div class="empty">Las convocatorias se suman con la actualización semanal.</div>'}</section>
 ${ag.length?`<section class="sec"><h3>Próximas fechas</h3><div class="grp">${ag.map(agItem).join('')}</div></section>`:''}
 <section class="sec"><h3>Fuentes de la base</h3><div class="grp src">${C.src.map(srcLink).join('')}</div></section>`}

/* ---------- categoría ---------- */
const DV={mode:LS.get('mode','cards'),sort:'pos',filt:'all',q:''};
function divClubs(id){let l=S.clubs.filter(c=>c.dv===id);const q=norm(DV.q.trim());
 if(q)l=l.filter(c=>{const K=curC(c);return norm(`${c.n} ${c.fn||''} ${c.city} ${K.pres} ${K.dt}`).includes(q)});
 if(DV.filt==='cups')l=l.filter(inCup);if(DV.filt==='zd')l=l.filter(c=>/^(de|pr|pd)$/.test(zOf(c)));if(DV.filt==='asc')l=l.filter(c=>arr(C_(c.c).asc).includes(c.id));if(DV.filt==='mov')l=l.filter(c=>c.mov);if(DV.filt==='fav')l=l.filter(c=>S.favs.has(c.id));if(DV.filt==='need')l=l.filter(c=>arr(LV(c).necesidades).length);if(DV.filt==='dt')l=l.filter(c=>dtState(c).k!=='ok');
 const by={pos:(a,b)=>a.s26.t.localeCompare(b.s26.t)||a.s26.pos-b.s26.pos,az:(a,b)=>a.n.localeCompare(b.n),youth:(a,b)=>youthN(b)-youthN(a)||a.s26.pos-b.s26.pos,cap:(a,b)=>(b.cap||0)-(a.cap||0)};return l.sort(by[DV.sort]||by.pos)}
/* color de cada zona de la tabla: lleno si es directo, hueco si depende de un playoff o una promoción */
const ZC={c1:['#3987e5','Champions League'],c2:['#c98500','Europa League'],c3:['#9085e9','Conference League'],pt:['#3987e5','Playoff por el título'],pe:['#9085e9','Playoff por Europa',1],li:['#3987e5','Liguilla'],pr:['#e66767','Promoción',1],pd:['#e66767','Playoff por el descenso',1],de:['#e66767','Descenso']};
const zSt=z=>ZC[z]?` style="--z:${ZC[z][0]}"${ZC[z][2]?' data-z="h"':' data-z="s"'}`:'';
const zLeg=l=>{const k=[...new Set(l.map(zOf))].filter(z=>ZC[z]);return k.length?`<div class="legend zl">${Object.keys(ZC).filter(z=>k.includes(z)).map(z=>`<span><i${zSt(z)}></i>${ZC[z][1]}</span>`).join('')}</div>`:''};
const opts=(o,v)=>o.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`).join('');
const divF=(d,cl)=>[['all','Todos los clubes'],['need','Buscan refuerzos',cl.some(c=>arr(LV(c).necesidades).length)],['dt','Entrenador nuevo o por definir',cl.some(c=>dtState(c).k!=='ok')],['cups',d.prog?'Juegan copas europeas':'Con copa internacional 2027',cl.some(inCup)],['zd','Zona de descenso',d.prog],['asc','Recién ascendidos',cl.some(c=>arr(C_(c.c).asc).includes(c.id))],['mov','Suben, bajan o definen',cl.some(c=>c.mov)],['fav','Mis favoritos']].filter(x=>x.length<3||x[2]);
function divisionView(id){const d=D_(id),C=C_(d.cc),cl=S.clubs.filter(c=>c.dv===id),n=cl.length,F=divF(d,cl);DV.q='';if(!F.some(x=>x[0]===DV.filt))DV.filt='all';
 return `${crumbs([[d.cc.toLowerCase(),C.name],[id,d.name]])}
 <div class="dh"><h2>${esc(d.name)}</h2><p>${esc(d.long)}, ${n} clubes. ${esc(d.note)}</p></div>
 <div class="ctl"><label class="sr" for="fq">Filtrar por nombre</label><input class="inp" id="fq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Club, ciudad o dirigente"><div class="rw"><label class="sr" for="dsort">Ordenar</label><select class="inp" id="dsort">${opts([['pos','Por posición'],['az','De la A a la Z'],['youth','Más juveniles en selección'],['cap','Estadio más grande']],DV.sort)}</select><label class="sr" for="dfilt">Filtrar</label><select class="inp" id="dfilt">${opts(F,DV.filt)}</select></div>
 <div class="seg" role="group" aria-label="Vista"><button type="button" data-mode="cards" aria-pressed="${DV.mode==='cards'}">Escudos</button><button type="button" data-mode="table" aria-pressed="${DV.mode==='table'}">Tabla ${esc(d.sea||'2026')}</button></div></div>
 <div id="dlist">${divList(id)}</div>`}
function divList(id){const l=divClubs(id),d=D_(id);if(!l.length)return `<div class="empty" style="margin-top:16px"><b>Ningún club coincide</b>Probá con otro nombre o mostrá todos los clubes.</div>`;
 const al=d.upd?` al ${isoToDmy(d.upd)}`:'';
 if(DV.mode==='table'){const zn=l.some(c=>zoneOf(c.s26)),lg=zLeg(l),mv=l.some(c=>c.mov);return `<div class="scroll"><table class="tb num"><thead><tr><th>#</th><th>Club</th>${zn?'<th>Zona</th>':''}<th>Pts</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>DG</th></tr></thead><tbody>${l.map(c=>{const s=c.s26,dg=s.gf-s.gc;return `<tr class="${c.mov==='up'?'up':c.mov==='down'?'dn':''}"><td${zSt(zOf(c))}>${s.pos}</td><td><button class="cl" type="button" data-go="${esc(c.id)}">${badge(c,28)}${esc(c.n)}</button></td>${zn?`<td>${esc(zoneOf(s).replace(/^(Zona|Grupo) /,''))}</td>`:''}<td><b>${s.pts}</b></td><td>${s.pj}</td><td>${s.g}</td><td>${s.e}</td><td>${s.p}</td><td>${s.gf}</td><td>${s.gc}</td><td>${dg>0?'+':''}${dg}</td></tr>`}).join('')}</tbody></table></div>${lg}<p class="muted small" style="margin-top:9px">${[mv?'Verde: asciende. Rojo: desciende.':'',al?`Tabla${al}.`:''].filter(Boolean).join(' ')}</p>`}
 const anyF=l.some(c=>formOf(c).length);
 return `<div class="grid">${l.map((c,i)=>{const s=c.s26,z=zoneOf(s),f=formOf(c);let ic='';if(inCup(c))ic+=MOV.cup;if(c.mov==='up')ic+=MOV.up;if(c.mov==='down')ic+=MOV.down;if(S.favs.has(c.id))ic+=MOV.star;
  return `<button class="tile" type="button" data-go="${esc(c.id)}" data-crest style="--i:${Math.min(i,22)}">${ic?`<span class="ic">${ic}</span>`:''}${fifaBan(c)?`<span class="bn" title="En la lista de inhibidos de la FIFA">${ico('alert',17)}</span>`:''}${badge(c,68)}<b>${esc(c.n)}</b><span class="city">${esc(c.city)}</span><span class="ft num"><b${zSt(zOf(c))}>${s.pos}.º</b>${z?`<span title="${esc(z)}">${esc(z.replace(/^(Zona|Grupo) /,''))}</span>`:''}${f.length?formHTML(f):d.prog||d.sea?`<span>${s.pts} pts</span>`:''}</span></button>`}).join('')}</div>${zLeg(l)}
 <p class="muted small" style="margin-top:14px">Puesto${l.some(c=>zoneOf(c.s26))?' y zona':''} en ${d.prog?`la temporada ${esc(d.sea)}${al}`:d.sea?`el ${esc(d.sea)}`:'la temporada 2026'}${anyF?' y últimos cinco resultados: verde, ganó; gris, empató; rojo, perdió':''}.</p>`}
function refreshList(){if(S.view.k!=='division')return;const l=$('#dlist');if(l)l.innerHTML=divList(S.view.id)}

/* ---------- agenda ---------- */
const AG={cc:''};
function agendaView(){const l=agendaAll().filter(a=>okAg(AG.cc,a));const by={};for(const a of l){const k=a.d.slice(0,7);(by[k]=by[k]||[]).push(a)}
 const mt=S.P.meets.filter(m=>(m.at||'').slice(0,10)>=todayISO()).sort((a,b)=>a.at.localeCompare(b.at));
 const an=S.clubs.filter(c=>okCC(AG.cc,c.c)).map(aniv).filter(x=>x&&x.days<=30).sort((a,b)=>a.days-b.days);
 return `<div class="vh"><h2>Agenda</h2></div><div class="rail" style="margin-top:12px">${ccOpts(AG.cc,'agcc')}</div>
 <section class="sec" style="margin-top:22px"><h3>Tus reuniones</h3>${mt.length?`<div class="grp">${mt.map(meetLi).join('')}</div>`:`<div class="empty"><b>Todavía no hay reuniones</b>Entrá a un club y tocá «Agendar reunión»: queda acá con todo lo que tenés que saber.</div>`}</section>
 ${Object.keys(by).sort().map(k=>{const [y,m]=k.split('-');return `<section class="sec"><h3>${cap1(MESL[+m-1])} ${y}</h3><div class="grp">${by[k].map(agItem).join('')}</div></section>`}).join('')||'<section class="sec"><div class="empty">No hay fechas próximas cargadas para este país. La actualización semanal suma las nuevas.</div></section>'}
 ${an.length?`<section class="sec"><h3>Aniversarios de clubes<small>próximos 30 días</small></h3><div class="grp">${an.map(x=>`<button class="li" type="button" data-go="${esc(x.c.id)}">${badge(x.c,36)}<div class="x"><b>${esc(x.c.n)} cumple ${x.age} años</b><span class="s">${esc(dparts(x.iso).d)} de ${esc(dparts(x.iso).ml)}${x.days===0?', es hoy':x.days===1?', es mañana':''}</span></div>${chev}</button>`).join('')}</div></section>`:''}`}
/* filtro por región y país: al elegir una región quedan solo sus países */
const ccOpts=(cur,attr)=>{const r=cur?isReg(cur)?cur:regOf(cur):'',o=(k,t,f='')=>`<button class="opt" type="button" data-${attr}="${k}" aria-pressed="${cur===k}">${f}${esc(t)}</button>`;const RG=REG.filter(x=>CC.some(c=>regOf(c)===x.k));
 return o('','Todos')+(RG.length>1?RG.map(x=>o(x.k,x.t)).join(''):'')+CC.filter(c=>!r||regOf(c)===r).map(cc=>o(cc,C_(cc).name,flag(cc,21))).join('')};
/* deja a la vista la opción elegida en cada fila que se desliza */
function railsShow(){$$('#view .rail').forEach(r=>{const b=$('[aria-pressed=true]',r);if(b&&(b.offsetLeft<r.scrollLeft||b.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth))r.scrollLeft=b.offsetLeft-r.clientWidth/2+b.offsetWidth/2})}

/* calendario del teléfono o de Google */
function calSheet(o){const day=s=>s.replace(/-/g,'');const nx=iso=>{const [y,m,d]=iso.split('-').map(Number);return isoOf(new Date(y,m-1,d+1))};
 let dates,ds,de;if(o.at){const a=o.at.replace(/[-:]/g,'').slice(0,13)+'00';const D=new Date(o.at);D.setHours(D.getHours()+1);const b=`${isoOf(D).replace(/-/g,'')}T${pad2(D.getHours())}${pad2(D.getMinutes())}00`;dates=`${a}/${b}`;ds=`DTSTART:${a}`;de=`DTEND:${b}`}else{const e=nx(o.d2||o.d);dates=`${day(o.d)}/${day(e)}`;ds=`DTSTART;VALUE=DATE:${day(o.d)}`;de=`DTEND;VALUE=DATE:${day(e)}`}
 const g=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(o.t)}&dates=${encodeURIComponent(dates)}&details=${encodeURIComponent((o.w||'').slice(0,700))}${o.loc?`&location=${encodeURIComponent(o.loc)}`:''}`;
 const q=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Radiografia de clubes//ES','BEGIN:VEVENT',`UID:${Date.now()}@radiografia-clubes`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z`,ds,de,`SUMMARY:${q(o.t)}`,`DESCRIPTION:${q((o.w||'').slice(0,900))}`,o.loc?`LOCATION:${q(o.loc)}`:'','BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:Recordatorio','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
 openSheet(`<p style="margin-bottom:14px"><b>${esc(o.t)}</b></p><div class="grp"><a class="li" href="${esc(g)}" target="_blank" rel="noopener">${ico('cal',22)}<div class="x"><b>Google Calendar</b><span class="s">Abre el evento ya completo</span></div>${chev}</a>${MODE!=='claude'?`<button class="li" type="button" id="icsB">${ico('down2',22)}<div class="x"><b>Calendario del teléfono o Outlook</b><span class="s">Archivo .ics con recordatorio</span></div>${chev}</button>`:''}</div>`,'Agregar al calendario');
 const b=$('#icsB');if(b)b.onclick=()=>saveFile('evento.ics',ics,'text/calendar')}
async function saveFile(name,text,type){const blob=new Blob([text],{type});const f=new File([blob],name,{type});
 if(STANDALONE&&IOS&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)}

/* ---------- mi lista ---------- */
function listaView(tab='clubes'){const T=[['clubes','Clubes',S.favs.size],['jugadores','Jugadores',S.seg.length],['reuniones','Reuniones',S.P.meets.length],['contactos','Contactos',S.P.contacts.length],['notas','Notas',S.P.notes.length]];if(!T.some(t=>t[0]===tab))tab='clubes';let h='';
 if(tab==='clubes'){const f=[...S.favs].map(id=>S.by[id]).filter(Boolean);h=f.length?`<div class="grp">${f.map(c=>{const K=curC(c),n=arr(LV(c).noticias)[0];return `<button class="li" type="button" data-go="${esc(c.id)}">${badge(c,46)}<div class="x"><b>${esc(c.n)}</b><span class="s">${K.pres?`Pte. ${esc(K.pres)}`:''}${K.pres&&K.dt?'. ':''}${K.dt?`DT ${esc(K.dt)}`:''}</span>${n&&n.titulo?`<span class="s clamp2" style="color:var(--ac2)">${esc(str(n.titulo))}</span>`:''}</div>${chev}</button>`}).join('')}</div>`:emptyB('Todavía no seguís clubes','Tocá la estrella en la ficha de un club para tenerlo siempre a mano.')}
 if(tab==='jugadores'){const P=players();const l=S.seg.map(s=>P.find(p=>p.c===s.c&&p.n===s.n)||{...s,pos:s.pos||0,nat:'',b:'',con:'',f:''});h=l.length?`<div class="grp">${l.map(p=>playerLi(p,true)).join('')}</div>`:emptyB('Todavía no seguís jugadores','Buscá un futbolista en «Jugadores» y tocá «Seguir».')}
 if(tab==='reuniones'){const l=[...S.P.meets].sort((a,b)=>(b.at||'').localeCompare(a.at||''));h=l.length?`<div class="grp">${l.map(meetLi).join('')}</div>`:emptyB('No hay reuniones','Agendalas desde la ficha de cada club.')}
 if(tab==='contactos'){const l=[...S.P.contacts].sort((a,b)=>(a.name||'').localeCompare(b.name||''));h=l.length?`<div class="grp">${l.map(contactLi).join('')}</div>`:emptyB('No hay contactos','Guardá dirigentes y colaboradores desde la ficha del club: quedan con botón para llamar o escribir por WhatsApp.')}
 if(tab==='notas'){const l=[...S.P.notes].sort((a,b)=>b.t-a.t);h=l.length?`<div class="grp">${l.map(n=>noteHTML(n,true)).join('')}</div>`:emptyB('No hay notas','Escribí qué se habló y los próximos pasos en «Mis notas», dentro de cada club.')}
 return `<div class="vh"><h2>Mi lista</h2></div><div class="rail" style="margin:12px calc(-1*var(--pad)) 18px">${T.map(([k,t,n])=>`<button class="opt" type="button" data-go="lista-${k}" aria-pressed="${tab===k}">${t}${n?`<span class="n">${n}</span>`:''}</button>`).join('')}</div>${h}
 <p class="muted small" style="margin-top:16px">${privCol('notes')?'Todo esto es privado y se sincroniza con tu cuenta de Claude.':'Todo esto se guarda solo en este dispositivo. Desde <a href="#datos">Datos</a> podés hacer una copia de seguridad.'}</p>`}
const emptyB=(t,s)=>`<div class="empty"><b>${t}</b>${s}</div>`;

/* ---------- datos y actualización ---------- */
function datosView(){const gl=GRP.map(g=>{const e=S.estado[g.id],ids=S.clubs.filter(c=>inGrp(g,c));const done=ids.filter(c=>S.live[c.id]).length,last=Math.max(0,...ids.map(at)),pf=ids.filter(c=>S.perfil[c.id]).length,pend=e?arr(e.pendientes).length:0;const tb=g.ccs?isoToDmy([...ids.map(c=>DV_(c).upd||''),...ids.map(rxAt)].sort().pop()||''):'';
  return `<div class="li">${flag(g.cc,30)}<div class="x"><b>${esc(g.t)}, ${esc(g.s)}</b><span class="s">Todos los ${esc(g.dia.replace(/o$/,'os'))}. ${tb?`Tablas y resultados al ${esc(tb)}. Novedades de ${done} de ${ids.length} clubes`:`${done} de ${ids.length} clubes al día`}${pend?`, ${plural(pend,'pendiente','pendientes')}`:''}${pf?`. Perfil ampliado: ${pf}`:''}</span></div><div class="r num">${last?esc(dmy(last)):'en espera'}</div></div>`}).join('');
 return `<div class="vh"><h2>Datos</h2></div>
 <p style="margin-top:10px;max-width:70ch"><b>La app se actualiza sola.</b> Cada semana Claude revisa en la web la conducción, el entrenador, el mercado, la racha, las ventas, los juveniles y las noticias de cada club${PWA?', y la app baja lo nuevo cuando tiene conexión':''}.</p>
 ${PWA?`<div class="btns" style="margin-top:14px"><button class="btn pri" type="button" data-sync>${ico('sync',19)}Buscar datos nuevos</button>${STANDALONE?'':`<button class="btn" type="button" data-install>${ico('down2',19)}Instalar la app</button>`}</div><p class="muted small" id="syncT" style="margin-top:9px">${S.liveAt?`Datos del ${esc(dmy(S.liveAt))}.`:''}</p>`:''}
 <div id="appBox"></div>
 <section class="sec"><h3>Última actualización</h3><div class="grp">${gl}</div></section>
 ${MODE==='claude'?`<section class="sec"><h3>Actualizar con IA</h3><label class="sw"><span><b>Actualizar al abrir un club</b><br><span class="muted small">Si sus datos tienen más de 7 días. Usa tu cuota de Claude.</span></span><input type="checkbox" id="autoT" ${S.auto?'checked':''} ${S.sample?'':'disabled'}></label></section>`:''}
 ${PWA?`<section class="sec"><h3>Tu código de acceso</h3><p class="muted small" style="margin-bottom:10px">Los datos viajan cifrados y solo se abren con este código. Usalo para instalar la app en otro dispositivo.</p><div class="codebox"><span>${esc(LS.get('code','')||'')}</span><button class="ib" type="button" data-copycode aria-label="Copiar el enlace con el código">${ico('copy')}</button></div></section>`:''}
 ${MODE!=='claude'?`<section class="sec"><h3>Copia de seguridad</h3><p class="muted small" style="margin-bottom:10px">Favoritos, jugadores seguidos, notas, contactos y reuniones están guardados solo en este dispositivo.</p><div class="btns"><button class="btn sm" type="button" data-backup>${ico('down2',18)}Guardar una copia</button><button class="btn sm" type="button" data-restore>Recuperar una copia</button><input type="file" id="bkF" accept="application/json,.json" hidden></div></section>`:''}
 <section class="sec"><h3>De dónde salen los datos</h3><div class="grp"><ul class="lst"><li>Actualidad y perfil de cada club: investigación semanal de Claude, con las fuentes al pie de cada ficha.</li><li>Tablas, campeones, ascensos, descensos y copas: base verificada entre el ${esc(isoToDmy(S.meta.verified))} y el ${esc(isoToDmy(S.enr.at||S.meta.verified))}.</li><li>Planteles, cedidos, altas y bajas, convocados al Mundial 2026 y posiciones de otros años: Wikipedia, con la fecha de cada página. Mercado de Perú para 2027: RPP.</li><li>Resultados y próximos partidos de Europa, Norteamérica, Perú y Bolivia: ESPN, al ${esc(isoToDmy(S.meta.rx_at||''))}.</li><li>Fotos de estadios: Wikimedia Commons, con autor y licencia en cada foto. Redes y sitios oficiales: Wikidata.</li><li>Inhibiciones: <a href="https://knowledge.fifa.com/registration-bans" target="_blank" rel="noopener">lista oficial de la FIFA</a>, al ${esc(fifaAt())}.</li><li>Ranking de clubes de la CONMEBOL, publicado el ${esc(isoToDmy(S.enr.rank_at||''))}.</li></ul></div></section>
 <section class="sec"><h3>Fuentes de la base</h3><div class="grp src">${Object.keys(S.meta.sources).map(srcLink).join('')}</div></section>
 <p class="muted small" style="margin-top:18px">${MODE==='claude'?'En esta versión las insignias están dibujadas con los colores de cada club; los escudos reales están en la app del celular.':'Los escudos se enlazan desde Wikimedia Commons y Wikipedia (unos pocos, desde Flashscore). Son marcas de cada club y acá solo los identifican. Si uno no carga, se dibuja una insignia con sus colores.'} Antes de usar un dato sensible, confirmalo en su fuente.</p>
 ${PWA?`<button class="lnk" type="button" data-lockout style="margin-top:8px;color:var(--mu)">Cerrar la app en este dispositivo</button>`:''}`}
async function datosOpened(){const t=$('#autoT');if(t)t.onchange=()=>{S.auto=t.checked;savePrefs()};
 if(MODE==='claude'&&S.db){try{const s=await S.db.doc('config/app').get();const a=s.exists?s.data():null;const el=$('#appBox');if(a&&el&&httpsOnly(a.url)){const u=`${a.url}#codigo=${a.codigo}`;el.innerHTML=`<section class="sec"><h3>App del celular</h3><div class="grp"><div class="pb"><p>Abrí este enlace en el celular e instalala desde ahí. El código ya viene incluido.</p><p style="margin:12px 0;overflow-wrap:anywhere"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a.url)}</a></p><div class="codebox"><span>${esc(a.codigo)}</span><button class="ib" type="button" id="cpL" aria-label="Copiar el enlace con el código">${ico('copy')}</button></div></div></div></section>`;$('#cpL').onclick=()=>copyText(u,'Enlace')}}catch(e){}}}
function backup(){const d={app:'radiografia-clubes',v:1,fecha:new Date().toISOString(),favs:[...S.favs],seg:S.seg,...S.P};saveFile(`radiografia-copia-${todayISO()}.json`,JSON.stringify(d,null,1),'application/json')}
async function restore(file){try{const d=JSON.parse(await file.text());if(d.app!=='radiografia-clubes')throw 0;arr(d.favs).filter(id=>S.by[id]).forEach(id=>S.favs.add(id));
  arr(d.seg).forEach(s=>{if(s&&s.c&&s.n&&!S.seg.some(x=>x.c===s.c&&x.n===s.n))S.seg.push({c:s.c,n:str(s.n),pos:+s.pos||0})});
  for(const k of ['notes','contacts','meets']){const have=new Set(S.P[k].map(x=>x.id));for(const x of arr(d[k]))if(x&&x.id&&!have.has(x.id))S.P[k].push(x);LS.set(k,S.P[k])}savePrefs();refreshView();toast('Copia recuperada.')}catch(e){toast('Ese archivo no es una copia de esta app.')}}
