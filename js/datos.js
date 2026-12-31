'use strict';
/* Club360 · cruza la base, la actualización semanal, el perfil ampliado y los planteles. */
const C_=cc=>S.meta.countries[cc], D_=id=>S.meta.divs[id];
const LV=c=>(c&&S.live[c.id]&&S.live[c.id].data)||{};
const PF=c=>(c&&S.perfil[c.id]&&S.perfil[c.id].data)||{};
const EN=c=>(c&&S.enr.c[c.id])||{};
const at=c=>S.live[c.id]?+S.live[c.id].at:0, pat=c=>S.perfil[c.id]?+S.perfil[c.id].at:0;
const GRP=[{id:'br',cc:'BR',t:'Brasil',s:'Série A y Série B',dia:'miércoles'},{id:'cl',cc:'CL',t:'Chile',s:'Primera y Ascenso',dia:'jueves'},{id:'uy',cc:'UY',t:'Uruguay',s:'Primera y Segunda',dia:'viernes'},{id:'co',cc:'CO',t:'Colombia',s:'Liga y Torneo DIMAYOR',dia:'sábado'},{id:'py',cc:'PY',t:'Paraguay',s:'Primera e Intermedia',dia:'domingo'},{id:'ve',cc:'VE',t:'Venezuela',s:'FUTVE y FUTVE 2',dia:'domingo'},{id:'ar1',cc:'AR',t:'Argentina',s:'Liga Profesional',dia:'lunes'},{id:'ar2',cc:'AR',t:'Argentina',s:'Primera Nacional',dia:'martes'},
 {id:'eu1',cc:'GB',ccs:['GB','ES','IT'],t:'Inglaterra, España e Italia',s:'primera categoría',dia:'martes'},{id:'eu2',cc:'DE',ccs:['DE','FR','PT'],t:'Alemania, Francia y Portugal',s:'primera categoría',dia:'miércoles'},{id:'eu3',cc:'NL',ccs:['NL','BE','GR'],t:'Países Bajos, Bélgica y Grecia',s:'primera categoría',dia:'jueves'},{id:'am2',cc:'MX',ccs:['MX','US'],t:'México y Estados Unidos',s:'primera categoría',dia:'viernes'},{id:'am1',cc:'PE',ccs:['PE','BO'],t:'Perú y Bolivia',s:'primera categoría',dia:'sábado'}];
/* las categorías del ascenso (asc) no entran en la revisión semanal: su tabla y su racha se actualizan todos los días */
const inGrp=(g,c)=>DV_(c).asc?false:g.ccs?g.ccs.includes(c.c):c.c===g.cc&&(g.id==='ar1'?c.dv==='ar1':g.id==='ar2'?c.dv==='ar2':true);
/* copas internacionales de un país: en Europa y Norteamérica vienen en «cups»; en Sudamérica, en «lib» y «sud» */
const cupsOf=cc=>{const C=C_(cc);return (C.cups||[{t:'Copa Libertadores 2027',ids:arr(C.lib)},{t:'Copa Sudamericana 2027',ids:arr(C.sud)}]).filter(x=>arr(x.ids).length)};
const inCup=c=>cupsOf(c.c).some(x=>x.ids.includes(c.id));
/* temporada: en Sudamérica es el año; en Europa va de un año al otro y está en curso */
const DV_=c=>D_(c.dv)||{}, seaOf=c=>DV_(c).sea||'2026', enCurso=c=>!!DV_(c).prog;
/* nivel de la categoría: 1 es la primera. Sirve también para temporadas viejas de categorías que no están en la base */
/* hay clubes de los que se sabe la categoría pero no el puesto: su tabla no se publica */
const conT=c=>!!c.s26&&c.s26.pos!=null;
const nivel=dv=>(D_(dv)||{}).tier||+String(dv).slice(-1)||1, tierOf=c=>nivel(c.dv);
/* «la Serie B», «el Torneo Federal A», «LaLiga»; y con «de»: «del Torneo Federal A» */
const enLiga=d=>/^LaLiga/.test(d.name)?d.name:`${/^Torneo/.test(d.name)?'el':'la'} ${d.name}`;
const deLiga=d=>`de ${enLiga(d)}`.replace(/^de el /,'del ');
/* zona de la tabla según el puesto (copas, promoción, descenso) */
const ZT={c1:['Zona de Champions League','cup'],c2:['Zona de Europa League','cup'],c3:['Zona de Conference League','cup'],pe:['Zona de playoff por Europa','cup'],pt:['Zona de playoff por el título','cup'],pr:['En zona de promoción por el descenso','warn'],de:['En zona de descenso','bad'],pd:['Zona de playoff por el descenso','warn'],li:['Zona de liguilla','cup'],as:['En zona de ascenso','cup'],pa:['Zona de playoff por el ascenso','cup'],ga:['Zona de la fase por el ascenso','cup'],gd:['Zona de la fase por la permanencia','warn']};
/* zn: una lista por puesto o, si los grupos difieren, una por grupo. Con rz, los equipos filiales no pueden ascender y su lugar pasa al siguiente */
let _E={},_Er=-1;
const sinFil=c=>{if(_Er!==S.rev){_E={};_Er=S.rev}const k=c.dv+c.s26.t;if(!_E[k])_E[k]=S.clubs.filter(x=>x.res&&x.dv===c.dv&&x.s26.t===c.s26.t).map(x=>x.s26.pos);return c.s26.pos-_E[k].filter(p=>p<c.s26.pos).length};
const zOf=c=>{const d=DV_(c),s=c.s26;let z=d.zn;if(!z||!s)return '';if(!Array.isArray(z))z=z[zShort(zoneOf(s))]||[];const a=z[s.pos-1]||'';if(!d.rz)return a;const up=/^(as|pa|ga)$/;if(c.res)return up.test(a)?'':a;const b=z[sinFil(c)-1]||'';return up.test(b)?b:up.test(a)?'':a};
/* tablas de la temporada en curso que trae la actualización semanal: pisan a las de la base cuando son más nuevas.
   estado/<grupo>.tablas = {gb1:{fecha:'AAAA-MM-DD', temporada?:'Clausura 2027', filas:[[id,pts,pj,g,e,p,gf,gc],…]}} en el orden de la tabla
   En las categorías con grupos, en lugar de filas va grupos: {'Grupo 1 2026/27':[[…]], …}, con el mismo rótulo que c.s26.t
   estado/<grupo>.copas = {'Champions League':{fecha, filas:[[id,puesto,equipos,pts,pj,g,e,p],…]}}
   estado/<grupo>.rachas = {id:{at:'AAAA-MM-DD', f:'GGEPG', u:[…], p:[…]}} con la forma de c.rx */
const isoOK=x=>/^20\d\d-\d\d-\d\d$/.test(String(x||''));
function applyTables(){fedMerge();for(const e of Object.values(S.estado||{})){if(!e||typeof e!=='object')continue;
 for(const [dv,t] of Object.entries(e.tablas||{})){const d=D_(dv);if(!d||!t||!isoOK(t.fecha))continue;const sea=str(t.temporada)||d.sea||'2026',nueva=sea!==(d.sea||'2026');if(!nueva&&!d.prog||t.fecha<=(d.upd||S.meta.verified))continue;
  const cl=S.clubs.filter(c=>c.dv===dv),bien=l=>arr(l).filter(f=>Array.isArray(f)&&S.by[f[0]]&&S.by[f[0]].dv===dv&&f.length>7&&f.slice(1,8).every(x=>Number.isFinite(x))&&f[3]+f[4]+f[5]===f[2]);
  if(t.grupos){let n=0;if(!nueva)for(const [g,l] of Object.entries(t.grupos)){const k=cl.filter(c=>c.s26.t===g),F=bien(l).filter(f=>S.by[f[0]].s26.t===g);if(!k.length||F.length!==k.length||new Set(F.map(f=>f[0])).size!==k.length)continue;n++;F.forEach((f,i)=>Object.assign(S.by[f[0]].s26,{pos:i+1,of:F.length,pts:f[1],pj:f[2],g:f[3],e:f[4],p:f[5],gf:f[6],gc:f[7],u:t.fecha}))}if(n)d.upd=t.fecha;continue}
  const F=bien(t.filas);
  if(F.length!==cl.length||new Set(F.map(f=>f[0])).size!==cl.length)continue;
  F.forEach((f,i)=>{const c=S.by[f[0]],s=c.s26;if(nueva){const h=EN(c).h;if(h)h[(d.sea||'2026').replace('Apertura ','Ap. ').replace('Clausura ','Cl. ')]=[dv,s.pos,s.of];s.t=`${d.name} ${sea}`;s.extra=[]}Object.assign(s,{pos:i+1,of:F.length,pts:f[1],pj:f[2],g:f[3],e:f[4],p:f[5],gf:f[6],gc:f[7],u:t.fecha})});
  d.upd=t.fecha;d.sea=sea;d.prog=1}
 for(const [id,r] of Object.entries(e.rachas||{})){const c=S.by[id];if(!c||!r||!isoOK(r.at)||r.at<=rxAt(c)||!/^[GEP]{1,5}$/.test(r.f||''))continue;const u=arr(r.u),p=arr(r.p);c.rx={at:r.at,f:r.f,u:isoOK(u[0])&&Number.isFinite(u[3])&&Number.isFinite(u[4])?u:null,p:/^20\d\d-\d\d-\d\d(T\d\d:\d\d)?$/.test(p[0]||'')?p:null}}
 for(const [comp,t] of Object.entries(e.copas||{})){if(!t||!isoOK(t.fecha))continue;for(const f of arr(t.filas))if(Array.isArray(f)&&S.by[f[0]]&&S.enr.c[f[0]]&&f.slice(1,8).every(x=>Number.isFinite(x))&&f.length>7){const x=S.enr.c[f[0]];if(!x.eu||t.fecha>(x.eu[8]||S.enr.at||''))x.eu=[comp,...f.slice(1,8),t.fecha]}}}}
const euAt=e=>isoToDmy(e[8]||S.enr.at||'');
const cupNm=q=>String(q).replace(/ 20\d\d(\/\d\d)?/,'');
const cupSay=c=>`${enCurso(c)?'Esta temporada':'En 2027'} juega ${joinY(arr(c.q27).map(q=>'la '+cupNm(q)))}`;
/* logros recientes: los del año en curso y los de la última temporada europea */
const reY=/2026|25\/26/;
const verD=c=>isoToDmy((c&&C_(c.c).verified)||S.meta.verified);

/* conducción vigente: primero lo semanal, después la base */
function curC(c){const L=LV(c);const f=(a,b)=>str(a)||str(b)||'';const no=/^(sin\s|vacante|cargo vacante|a (definir|confirmar)|por (definir|confirmar)|no (se |hay|figura|ten))/i;
 const P=f(L.presidente,c.pres),T=f(L.dt,c.dt),M=f(L.director_deportivo,c.mgr);
 return {presT:P,dtT:T,mgrT:M,pres:no.test(P)?'':lead(P)[0],dt:no.test(T)?'':lead(T)[0],mgr:no.test(M)?'':lead(M)[0]}}
const reVac=/^(vacante|cargo vacante|sin\s|a (definir|confirmar)|por (definir|confirmar)|no (hay|se encontr))/i;
/* fechas DD/MM/AAAA que aparecen en un texto */
const datesIn=s=>[...String(s||'').matchAll(/(\d{1,2})\/(\d{1,2})\/(20\d\d)/g)].map(m=>`${m[3]}-${pad2(m[2])}-${pad2(m[1])}`);
function dtState(c){const T=curC(c).dtT;if(!T&&DV_(c).asc)return {k:'nd',t:''};if(!T||reVac.test(T))return {k:'vac',t:'Cargo vacante o sin confirmar'};
 if(/^[^(]*\((?:[^)]{0,26})?interin/i.test(T)&&!/confirmad|ratific|oficializ|efectiviz|contin[úu]a|sigui[óo] al frente/i.test(T))return {k:'int',t:'Interino'};
 const H=T.slice(0,190),chg=/reemplaz|en lugar de|tras la salida|\bllega|vuelve|volvi[óo]/i.test(T);
 const stay=/renov[óo]|ratific/i.test(T)&&!/reemplaz|en lugar de/i.test(T);if(!stay)for(const m of H.matchAll(/((?:no (?:estaba|fue|se)|sin(?: \w+)?)\s+)?(asumi[óo]|presentad[oa]|anunciad[oa]|oficializad[oa]|confirmad[oa]|desde|designad[oa]|contratad[oa]|llega|llegó|volvió|firm[óo])([^.;)]{0,60}?)(\d{1,2}\/\d{1,2}\/20\d\d)/gi)){if(m[1]||(/^confirmad/i.test(m[2])&&!chg))continue;const iso=dmyToIso(m[4]),d=daysTo(iso);if(d>=-80&&d<=20)return {k:'new',t:`Nuevo, desde el ${m[4]}`,iso}}
 if(/(anunciad|presentad|designad|acordad|confirmad)[^.;)]{0,60}(para (la temporada )?2027|de 2026 para la)/i.test(H)&&(chg||/acordad|designad/i.test(H)))return {k:'new',t:'Nuevo para 2027',iso:'2026-12-01'};
 if(/(no (hay|se encontr\w+|hallamos|vi|fue anunciad\w+)|sin) (un )?(ning[úu]n )?(anuncio|confirmaci|dato|novedad|reemplazo)|continuidad[^.]{0,60}\b(no|sin)\b|no seguir[íi]a|no estaba confirmad/i.test(T))return {k:'dud',t:'Continuidad sin confirmar'};
 return {k:'ok',t:'Confirmado'}}

/* juveniles en selecciones: la lista semanal manda y la base completa lo que falte */
const PAISES=[...new Set(Object.values(NAT))].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
const SELRE=new RegExp(`(${PAISES})?[^,;(]*?(mayor|Sub-?\\s?(\\d\\d))`,'i'),PAISRE=new RegExp(PAISES,'i');
/* selección de qué país: si no está pegado a la categoría, se busca antes del primer paréntesis o coma */
const selPais=(t,m,c)=>{const p=(m&&m[1])||(t.split(/[(,;:.]/)[0].match(PAISRE)||[])[0];if(!p)return C_(c.c).name;const q=norm(p);return Object.values(NAT).find(x=>norm(x)===q)||p};
function youth(c){if(c._y&&c._yr===S.rev)return c._y;const out=[],seen=new Set();
 const add=(n,pos,sel,pais,note,live)=>{const k=norm(n).replace(/[^a-z ]/g,'').trim();if(!k||seen.has(k))return;seen.add(k);out.push({n,pos,sel,pais,note,live})};
 const cut=s=>{const m=String(s).match(/^(.*?)\s*\((ARQ|DEF|MED|DEL|VOL|LAT)\)\s*$/i);return m?[m[1],m[2].toUpperCase()]:[String(s).replace(/\s*\(.*\)\s*$/,''),'']};
 for(const x of arr(LV(c).juveniles_seleccion)){if(!x||!x.jugador)continue;const [n,p]=cut(x.jugador),t=str(x.seleccion),m=t.match(SELRE);
  add(n,p,m?(m[3]?`Sub-${m[3]}`:'Mayor'):'Selección',selPais(t,m,c),t,true)}
 for(const y of arr(EN(c).ys))add(y[0],y[1],y[2],y[3],y[4],false);
 for(const [k,s] of [['y20','Sub-20'],['y17','Sub-17']])for(const x of arr(c[k])){const [n,p]=cut(x);add(n,p,s,C_(c.c).name,C_(c.c)[k]||'',false)}
 c._y=out;c._yr=S.rev;return out}
const youthN=c=>youth(c).length;

/* plantel (Wikipedia) → objetos */
const ageOf=b=>{if(!b)return null;const [y,m,d]=b.split('-').map(Number);const t=new Date();let a=t.getFullYear()-y;if(m&&(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<d)))a--;return a>13&&a<50?a:null};
const conTxt=k=>{if(!k)return '';const [y,m]=k.split('-');return m?`${MES[+m-1]} ${y}`:y};
const conDays=k=>{const [y,m]=k.split('-').map(Number);return Math.round((new Date(y,m||12,0)-Date.now())/864e5)};
const plObj=(p,c,src)=>({n:p[0],pos:p[1],nat:p[2]||'',b:p[3]||'',con:p[4]||'',from:p[5]||'',no:p[6]||0,f:p[7]||'',form:p[8]||'',sel:p[9]||'',c:c.id,src});
function squad(c){const q=EN(c).sq;return q?q.p.map(p=>plObj(p,c,'p')):[]}
function squadStats(c){const P=squad(c);if(!P.length)return null;const ages=P.map(p=>ageOf(p.b)).filter(x=>x!=null);const home=C2N[c.c];
 return {n:P.length,avg:ages.length>P.length*.5?ages.reduce((a,b)=>a+b,0)/ages.length:null,ext:P.filter(p=>p.nat).length>P.length*.7?P.filter(p=>p.nat&&p.nat!==home).length:null,
  u23:ages.length>P.length*.5?ages.filter(a=>a<23).length:null,can:P.some(p=>p.f.includes('F'))?P.filter(p=>p.f.includes('F')).length:null}}
const clubAt=c=>EN(c).sq?isoToDmy(EN(c).sq.d):'';
/* contratos que vencen: lo semanal primero, después la ficha del plantel */
function expiring(c,days=400){const out=[],seen=new Set();
 for(const x of arr(PF(c).contratos_por_vencer)){if(!x||!x.nombre)continue;const m=String(x.vence||'').match(/(\d{1,2})\/(20\d\d)/);const k=m?`${m[2]}-${pad2(m[1])}`:'';if(k&&(conDays(k)<-40||conDays(k)>days))continue;seen.add(norm(x.nombre));out.push({n:str(x.nombre),posT:str(x.posicion),con:k,note:str(x.nota),c:c.id,src:'s'})}
 for(const p of squad(c)){if(!p.con||seen.has(norm(p.n)))continue;const d=conDays(p.con);if(d>=-20&&d<=days)out.push({...p,posT:POSN[p.pos]})}
 return out.sort((a,b)=>(a.con||'9').localeCompare(b.con||'9')||a.n.localeCompare(b.n))}

/* lista oficial de la FIFA */
function fifaBan(c){const F=S.estado.fifa,l=F&&F.clubes?F.clubes[c.id]:EN(c).fifa;return Array.isArray(l)&&l.length?l.map(x=>({d:String(x).slice(0,10),ind:/L$/.test(String(x))})):null}
const fifaAt=()=>{const F=S.estado.fifa;return F&&F.fecha?str(F.fecha):isoToDmy(S.enr.fifa_at||'')};

/* resultados recientes: primero los de la actualización semanal; si no hay, los de la base.
   c.rx = {f:'GGEPG' (el más nuevo al final), u:[fecha,'L'|'V',rival,gf,gc,copa?], p:[fecha y hora UTC,'L'|'V',rival,copa?]} */
const formW=c=>arr((LV(c).racha||{}).ultimos).map(x=>String(x).toUpperCase().charAt(0)).filter(x=>'GEP'.includes(x)).slice(-5);
const formOf=c=>{const w=formW(c);return w.length?w:c.rx&&c.rx.f?[...c.rx.f]:[]};
const RXC={C:'Champions League',E:'Europa League',K:'Conference League',P:'copa nacional'};
const rxN=x=>S.by[x]?S.by[x].n:str(x);
const rxAt=c=>(c.rx&&c.rx.at)||S.meta.rx_at||'';
function lastTxt(c){const u=c.rx&&c.rx.u;if(!u)return '';const [d,s,o,a,b,k]=u;return `${a>b?`Le ganó ${a}-${b} a`:a<b?`Perdió ${a}-${b} con`:`Empató ${a}-${b} con`} ${rxN(o)}, de ${s==='L'?'local':'visitante'}, el ${isoToDmy(d)}${k?` (${RXC[k]||k})`:''}`}
/* próximo partido, con la hora del teléfono; se oculta cuando ya pasó */
function nextTxt(c){const p=c.rx&&c.rx.p;if(!p)return '';const h=p[0].length>10,d=new Date(h?p[0]+'Z':p[0]+'T12:00');if(isNaN(d)||d<Date.now()-(h?72e5:432e5))return '';const w=['dom','lun','mar','mié','jue','vie','sáb'][d.getDay()];return `${rxN(p[2])}, de ${p[1]==='L'?'local':'visitante'}${p[3]?` (${RXC[p[3]]||p[3]})`:''}, el ${w} ${d.getDate()}/${d.getMonth()+1}${h?` a las ${pad2(d.getHours())}:${pad2(d.getMinutes())}`:''}`}
const nextOf=c=>str(LV(c).proximo_partido)||nextTxt(c);
const formHTML=(f,big)=>big?`<span class="form" role="img" aria-label="Últimos partidos, el más reciente al final: ${f.map(x=>({G:'ganó',E:'empató',P:'perdió'}[x])).join(', ')}">${f.map(x=>`<span class="${x}" aria-hidden="true">${x}</span>`).join('')}</span>`:`<span class="fm" aria-hidden="true">${f.map(x=>`<i class="${x}"></i>`).join('')}</span>`;

/* frase de la temporada */
const GEP=(g,e,p)=>`${g} ${g===1?'ganado':'ganados'}, ${e} ${e===1?'empatado':'empatados'} y ${p} ${p===1?'perdido':'perdidos'}`;
const PHRASE={ar1:'la tabla anual 2026 de la Liga Profesional',br1:'la Série A 2026',br2:'la Série B 2026',cl1:'la Liga de Primera 2026',cl2:'la Liga de Ascenso 2026',uy1:'la Tabla Anual 2026 del Uruguayo',uy2:'la Segunda División 2026',co1:'la reclasificación 2026 de la Liga DIMAYOR',co2:'la reclasificación 2026 del Torneo DIMAYOR',py1:'la tabla acumulada 2026 de la Copa de Primera',py2:'la División Intermedia 2026',ve1:'la tabla acumulada 2026 de la Liga FUTVE'};
const reZ=/^(Zona|Grupo|Región|Conferencia|Sector|Liguilla de|Torneo (?=Inicial|Final))\s*/,zoneOf=s=>reZ.test(s.t)?s.t.replace(/\s*20\d\d(\/\d\d)?\s*$/,''):'',zShort=z=>z.replace(reZ,'').replace(/ \(.*\)$/,'');
/* «el grupo 3», «la zona A», «la conferencia Este» */
const artZ=z=>`${/^(Zona|Región|Conferencia|Liguilla)/.test(z)?'la':'el'} ${/^(Zona|Torneo)/.test(z)?z:z.charAt(0).toLowerCase()+z.slice(1)}`;
function seasonLine(c){const s=c.s26;if(!conT(c))return '';const z=zoneOf(s),d=DV_(c);
 if(d.prog){const w=ZT[zOf(c)];let t=`Va ${s.pos}.º de ${s.of} en ${z?`${artZ(z)} ${deLiga(d)}`:enLiga(d)} ${d.sea}, con ${s.pts} puntos en ${plural(s.pj,'partido','partidos')} (${GEP(s.g,s.e,s.p)}).`;if(w)t+=` Hoy está en ${w[0].replace(/^(En z|Z)ona/,'zona')}.`;const q=3*s.g+s.e-s.pts;if(q>0)t+=` La tabla le descuenta ${plural(q,'punto','puntos')} por sanción.`;return t}
 const where=z?`${artZ(z)} ${d.dz||`${deLiga(d)} ${d.sea||'2026'}`}`:PHRASE[c.dv]||d.ph||s.t;
 let t=`Terminó ${s.pos}.º de ${s.of} en ${where}, con ${s.pts} puntos (${GEP(s.g,s.e,s.p)}).`;
 const ded=3*s.g+s.e-s.pts;if(ded>0)t+=` La tabla le descuenta ${plural(ded,'punto','puntos')} por sanción.`;if(c.movTxt)t+=` ${c.movTxt}.`;return t}
function clubTags(c){const t=[];
 arr(c.hon).filter(h=>reY.test(h)&&/Campe[oó]n|Copa |Torneo|Supercopa|Paulista/.test(h)&&!/Subcampe|Finalista|Semifinal/.test(h)).slice(0,3).forEach(h=>t.push(['ok',h]));
 arr(c.q27).forEach(q=>t.push(['cup',q]));
 if(c.mov&&c.movTxt)t.push([c.mov==='up'?'ok':c.mov==='down'?'bad':'warn',c.movTxt]);
 if(arr(C_(c.c).asc).includes(c.id))t.push(['','Recién ascendido']);const z=enCurso(c)&&zOf(c);if(/^(de|pr|as|pa)$/.test(z||''))t.push([ZT[z][1],ZT[z][0]]);
 if(fifaBan(c))t.push(['warn','En la lista de inhibidos de la FIFA']);
 return t.map(([k,v])=>`<span class="tag ${k}">${esc(v)}</span>`).join('')}
function wikiURL(c){const w=c.w||(EN(c).w||{}).wp;const m=/^(es|pt|en|it|fr|de):(.+)$/.exec(w||'');return m?`https://${m[1]}.wikipedia.org/wiki/${encodeURIComponent(m[2].replace(/ /g,'_'))}`:null}

/* foto del estadio (Wikimedia Commons) */
function photo(c){const f=EN(c).f;if(!f||!f[6])return null;const n=encodeURIComponent(f[0].replace(/ /g,'_')).replace(/'/g,'%27');const base='https://upload.wikimedia.org/wikipedia/commons/';
 const u=w=>f[4]&&f[4]<=w?`${base}${f[6]}/${n}`:`${base}thumb/${f[6]}/${n}/${w}px-${n}`;
 const png=/\.png$/i.test(f[0]);return {src:u(png?500:960),big:u(png?960:1280),sw:png?500:960,bw:png?960:1280,page:`https://commons.wikimedia.org/wiki/File:${n}`,by:`${f[3]?f[3]+'. ':''}Foto: ${f[1]||'autor en Commons'}, ${f[2]}`,name:f[3]}}

/* hora local del club */
const TZ={AR:'America/Argentina/Buenos_Aires',UY:'America/Montevideo',CL:'America/Santiago',PY:'America/Asuncion',CO:'America/Bogota',VE:'America/Caracas',BR:'America/Sao_Paulo',PE:'America/Lima',BO:'America/La_Paz',GB:'Europe/London',ES:'Europe/Madrid',IT:'Europe/Rome',FR:'Europe/Paris',PT:'Europe/Lisbon',DE:'Europe/Berlin',NL:'Europe/Amsterdam',BE:'Europe/Brussels',GR:'Europe/Athens',MX:'America/Mexico_City',US:'America/New_York'};
const TZBR={CE:'America/Fortaleza',Ceará:'America/Fortaleza',BA:'America/Bahia',Bahia:'America/Bahia',PE:'America/Recife',Pernambuco:'America/Recife',PA:'America/Belem',Pará:'America/Belem',AL:'America/Maceio',Alagoas:'America/Maceio',MT:'America/Cuiaba','Mato Grosso':'America/Cuiaba',AM:'America/Manaus',RR:'America/Boa_Vista',RO:'America/Porto_Velho',AC:'America/Rio_Branco',MS:'America/Campo_Grande'};
function localTime(c){try{return new Intl.DateTimeFormat('es-AR',{timeZone:c.tz||(c.c==='BR'&&TZBR[c.reg])||TZ[c.c],hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}catch(e){return ''}}
/* aniversario */
function aniv(c){if(!/^\d{4}-\d\d-\d\d$/.test(c.fund||''))return null;const [y,m,d]=c.fund.split('-').map(Number);const t=new Date();t.setHours(0,0,0,0);let n=new Date(t.getFullYear(),m-1,d);if(n<t)n=new Date(t.getFullYear()+1,m-1,d);return {iso:isoOf(n),days:Math.round((n-t)/864e5),age:n.getFullYear()-y,c}}

/* agenda: base + actualización semanal + federaciones. «c» es un país, una región ('eu') o 'ALL' */
const okAg=(sel,a)=>!sel||a.c==='ALL'||okCC(sel,a.c)||(!isReg(sel)&&a.c===regOf(sel));
const upcoming=a=>(a.d2||a.d)>=todayISO();
function agendaAll(){const ex=[];for(const g of GRP){const e=S.estado[g.id];if(!e)continue;for(const a of arr(e.agenda))if(a&&/^\d{4}-\d{2}-\d{2}$/.test(a.fecha||'')&&a.titulo)ex.push({d:a.fecha,t:str(a.titulo),w:str(a.detalle),c:CC.includes(a.pais)||isReg(a.pais)?a.pais:g.ccs?regOf(g.cc):g.cc})}
 /* las fechas de las federaciones que tienen día: las de mes o de año se ven en su ficha. Si la revisión semanal ya trae ese hecho, va el suyo */
 const pal=t=>norm(t).split(/[^a-z]+/).filter(w=>w.length>3).map(w=>w.slice(0,6)),ya=[...S.meta.agenda,...ex];
 for(const cc of CC)for(const x of arr((INF(cc)||{}).fechas))if(/^\d{4}-\d\d-\d\d$/.test(x.d)&&!ya.some(a=>a.d===x.d&&a.c===cc&&pal(a.t).filter(w=>pal(x.t).includes(w)).length>1))ex.push({d:x.d,t:str(x.t),w:`${C_(cc).name}, ${(F_(cc)||{ab:''}).ab}.`,c:cc});
 const seen=new Set();return [...S.meta.agenda,...ex].filter(upcoming).filter(a=>{const k=a.d+'|'+norm(a.t).slice(0,40);if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>a.d.localeCompare(b.d))}

/* ---------- radar: todo lo accionable, recalculado cuando cambian los datos ---------- */
const NEED=[['arq','Arquero',/arquer|goleir|portero/],['cen','Defensor central',/central(?!ista)(?!es? de mediocampo)|zaguer/],['lat','Lateral',/lateral/],['def','Defensores',/defens/],['med','Mediocampista',/mediocamp|volante|enganche|creativ|mediocentro|mediapunta|medioc/],['ext','Extremo',/extremo|puntero|wing|por afuera|\bpuntas?\b/],['del','Delantero',/delanter|atacant|goleador|centrodelant|\bnueve\b/],['dt','Entrenador',/entrenador|t[ée]cnico|\bdt\b/]];
const needKeys=t=>{const s=norm(t);const k=NEED.filter(n=>n[2].test(s)).map(n=>n[0]);if(k.includes('cen')||k.includes('lat'))return k.filter(x=>x!=='def'||/defensores/.test(s));return k};
const MTYPE=['Confirmado','Negociación','Salida','Préstamo','Renovación'];
let _R=null,_Rr=-1;
function radar(){if(_R&&_Rr===S.rev)return _R;const R={needs:[],dts:[],votes:[],money:[],moves:[],news:[],bans:[],kids:[],ends:[]};
 for(const c of S.clubs){const L=LV(c),A=at(c);
  for(const t of arr(L.necesidades).map(str).filter(Boolean)){const k=needKeys(t);if(k.length===1&&k[0]==='dt')continue;R.needs.push({c,t,k,at:A})}
  const st=dtState(c);if(st.k!=='ok'&&st.k!=='nd')R.dts.push({c,...st,x:curC(c)});
  const v=str(L.proximas_elecciones);if(v&&!/^(sin fecha|sin dato|no se|no hubo|no hay)|no se encontr[óo] elecci/i.test(v)&&!datesIn(v.slice(0,90)).some(d=>daysTo(d)<0&&daysTo(d)>-45)){const now=todayISO(),cd=[];
   for(const m of v.matchAll(/(\d{1,2})\/(\d{1,2})\/(20\d\d)/g)){const k=`${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;if(k>=now)cd.push([m.index,k])}
   for(const m of v.matchAll(new RegExp(`(${MESL.join('|')}|setiembre) (?:de |del )?(20\\d\\d)`,'gi'))){const i=m[1].toLowerCase()==='setiembre'?9:MESL.indexOf(m[1].toLowerCase())+1,k=`${m[2]}-${pad2(i)}`;if(k>=now.slice(0,7))cd.push([m.index,k])}
   for(const m of v.matchAll(/(fines|mediados|principios|comienzos) de (20\d\d)/gi)){const k=`${m[2]}-${/fines/i.test(m[1])?'12':/mediados/i.test(m[1])?'06':'01'}`;if(k>=now.slice(0,7))cd.push([m.index,k])}
   cd.sort((x,y)=>x[0]-y[0]);let k=cd.length?cd[0][1]:'';if(!k){const m=v.match(/\b(202[7-9]|203\d)\b/);if(m)k=m[1]+'-12~'}if(k)R.votes.push({c,k,t:v})}
  const e=str(L.situacion_economica);if(e&&/deud|atras|inhib|concurso|embarg|quiebra|convocatoria de acreedores|judicial|pasivo|transfer ?ban|bloque|d[ée]ficit/i.test(e)){const f=e.split(/(?<=[.;])\s+/).filter(x=>/deud|atras|inhib|concurso|embarg|quiebra|acreedores|judicial|pasivo|transfer ?ban|bloque|d[ée]ficit/i.test(x)&&!/^no (se |hay|figura|hallamos|encontr)|\bno (hallamos|encontramos|se encontr|se hallaron|aparecen)|sin (deudas|informes|noticias|datos)/i.test(x));if(f.length)R.money.push({c,t:f.join(' ')})}
  for(const t of arr(L.mercado).map(str).filter(Boolean)){const m=t.match(/^([^:]{3,16}):\s*(.*)$/s);const ty=m&&MTYPE.find(x=>norm(x)===norm(m[1]));const tx=ty?cap1(m[2]):t;R.moves.push({c,ty:ty||'Confirmado',t:tx,iso:datesIn(t).filter(d=>daysTo(d)<=0).sort().pop()||'',at:A})}
  for(const n of arr(L.noticias)){if(!n||!n.titulo)continue;R.news.push({c,t:str(n.titulo),s:str(n.resumen),iso:dmyToIso(n.fecha)})}
  const b=fifaBan(c);if(b)R.bans.push({c,l:b});
  for(const y of youth(c))R.kids.push({...y,c});
  for(const x of expiring(c))R.ends.push({...x,club:c})}
 R.needs.sort((a,b)=>b.at-a.at);R.votes.sort((a,b)=>a.k.localeCompare(b.k));R.news.sort((a,b)=>b.iso.localeCompare(a.iso));R.moves.sort((a,b)=>b.iso.localeCompare(a.iso)||b.at-a.at);
 const o={vac:0,int:1,new:2,dud:3};R.dts.sort((a,b)=>o[a.k]-o[b.k]||(b.iso||'').localeCompare(a.iso||'')||(tierOf(a.c)-tierOf(b.c)));
 R.bans.sort((a,b)=>b.l.length-a.l.length);R.ends.sort((a,b)=>(a.con||'9').localeCompare(b.con||'9')||tierOf(a.club)-tierOf(b.club)||a.club.n.localeCompare(b.club.n));
 _R=R;_Rr=S.rev;return R}

/* ---------- índice de jugadores ---------- */
let _P=null,_Pr=-1;
function players(){if(_P&&_Pr===S.rev)return _P;const out=[],add=p=>{p.k=norm(p.n);p.i=out.length;out.push(p)};
 for(const c of S.clubs){const have=new Set();const E=EN(c);
  for(const p of squad(c)){have.add(norm(p.n));add(p)}
  for(const p of arr(E.sq&&E.sq.o))if(!have.has(norm(p[0]))){have.add(norm(p[0]));add({n:p[0],pos:p[1],nat:p[2]||'',b:p[3]||'',con:p[4]||'',to:p[5]||'',from:'',no:0,f:'',form:'',sel:'',c:c.id,src:'o'})}
  const Y=youth(c);
  for(const y of Y){const k=norm(y.n);const q=out.slice(-have.size-1).find(x=>x.c===c.id&&x.k===k);if(q){if(!q.sel||/sub/i.test(q.sel))q.sel=y.sel==='Mayor'?'Mayor':y.sel;q.ys=y}else if(!have.has(k)){have.add(k);add({n:y.n,pos:Math.max(0,['ARQ','DEF','MED','DEL'].indexOf(y.pos)),np:!y.pos,nat:'',b:'',con:'',from:'',no:0,f:'',form:'',sel:y.sel,ys:y,c:c.id,src:'y'})}}
  for(const p of arr(E.yj))if(!have.has(norm(p[0]))){have.add(norm(p[0]));add({n:p[0],pos:p[1],nat:p[2]||'',b:'',con:'',from:'',no:0,f:'F',form:'',sel:'',c:c.id,src:'j'})}
  for(const x of arr(PF(c).promesas))if(x&&x.nombre&&!have.has(norm(x.nombre))){have.add(norm(x.nombre));const t=norm(x.posicion);add({n:str(x.nombre),pos:/arq|goleir/.test(t)?0:/def|lateral|zag|central/.test(t)?1:/del|atac|extrem|punta/.test(t)?3:2,nat:'',b:'',age:+x.edad||null,con:'',from:'',no:0,f:'F',form:'',sel:'',nota:str(x.nota),c:c.id,src:'r'})}}
 _P=out;_Pr=S.rev;return out}
/* la edad se calcula una sola vez por jugador: la lista completa se ordena por edad */
const pAge=p=>p.age||(p.ag!==undefined?p.ag:p.ag=ageOf(p.b));

/* ---------- cambios desde la última visita ---------- */
function trackChanges(){const prev=LS.get('snap',null),now={};for(const c of S.clubs){const K=curC(c);now[c.id]=[K.pres,K.dt]}
 if(prev){const log=LS.get('chg',[]);const same=(a,b)=>{const A=norm(a).split(/\s+/),B=norm(b).split(/\s+/);return !a||!b||norm(a)===norm(b)||A.filter(x=>x.length>3&&B.includes(x)).length>0};let n=0;
  for(const id in now){const p=prev[id];if(!p)continue;for(const [i,lab] of [[0,'presidente'],[1,'entrenador']])if(!same(p[i],now[id][i])){log.unshift({id,f:lab,a:p[i],b:now[id][i],t:Date.now()});n++}}
  if(n)LS.set('chg',log.filter(x=>Date.now()-x.t<45*864e5).slice(0,60))}
 LS.set('snap',now)}

/* ---------- textos listos para compartir ---------- */
function summary(c){const C=C_(c.c),d=D_(c.dv),s=c.s26,K=curC(c),L=LV(c),l=[`*${c.n}* (${C.name}, ${d.name})`];
 if(K.pres)l.push(`Presidente: ${K.pres}`);if(K.dt)l.push(`Entrenador: ${K.dt}`);if(K.mgr)l.push(`Fútbol: ${K.mgr}`);
 if(conT(c))l.push(`${s.t}: ${s.pos}.º de ${s.of}, ${s.pts} puntos${enCurso(c)?` en ${plural(s.pj,'partido','partidos')}`:''}`);if(c.movTxt)l.push(c.movTxt);if(arr(c.q27).length)l.push(cupSay(c));
 const f=formOf(c);if(f.length)l.push(`Últimos partidos: ${f.join(' ')}`);
 const nd=arr(L.necesidades).map(str).filter(Boolean);if(nd.length)l.push(`Busca: ${nd.slice(0,4).join('; ')}`);
 const y=youth(c);if(y.length)l.push(`Juveniles en selección: ${y.slice(0,6).map(x=>`${x.n} (${x.sel})`).join(', ')}`);
 if(fifaBan(c))l.push(`Figura en la lista de inhibidos de la FIFA al ${fifaAt()}`);
 const n=arr(L.noticias)[0];if(n&&n.titulo)l.push(`Última noticia: ${str(n.titulo)}${n.fecha?` (${str(n.fecha)})`:''}`);
 l.push(`Club360, datos al ${at(c)?dmy(at(c)):verD(c)}`);return l.join('\n')}
