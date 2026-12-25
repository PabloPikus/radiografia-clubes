// Tablas, rachas y próximos partidos de las ligas en curso. Lo usa publicar.mjs con --ligas.
//   ESPN: primeras y segundas de Europa, tercera y cuarta de Inglaterra, México y Estados Unidos, y las copas.
//   Wikipedia: las categorías que ESPN no cubre.
// Al final trae también lo que cambia de las selecciones y las federaciones (federaciones.mjs).
// Qué club es cada equipo sale de la base cifrada (meta.asc.src); acá no hay datos de clubes.
// Una tabla solo se acepta si trae a todos los clubes de la categoría y las cuentas cierran; si no, queda la anterior.
import {execFile} from 'node:child_process';
import {federaciones} from './federaciones.mjs';
const UA='Club360/1.0 (https://github.com/PabloPikus/radiografia-clubes; app personal)';
const E='https://site.api.espn.com/apis/',dormir=ms=>new Promise(r=>setTimeout(r,ms)),caido=new Set();
const COPAS={'uefa.champions':'C','uefa.europa':'E','uefa.europa.conf':'K','eng.fa':'P','eng.league_cup':'P','eng.trophy':'P','esp.copa_del_rey':'P','esp.super_cup':'P','ita.coppa_italia':'P','ita.super_cup':'P','fra.coupe_de_france':'P','ger.dfb_pokal':'P','ned.cup':'P','por.taca.portugal':'P','concacaf.champions':'Copa de Campeones de la Concacaf'};
const FASE={'uefa.champions':'Champions League','uefa.europa':'Europa League','uefa.europa.conf':'Conference League'};
/* horas de diferencia con UTC, para que la fecha del partido sea la del lugar */
const HUSO={ar:-3,br:-3,uy:-3,cl:-3,py:-3,bo:-4,ve:-4,co:-5,pe:-5,mx:-6,us:-5,gb:0,pt:0,gr:2};
const curl=u=>new Promise(ok=>execFile('curl',['-sS','--compressed','-L','-m','60','-A',UA,'-w','\n%{http_code} %header{retry-after}',u],{maxBuffer:96e6},(e,out)=>{const s=String(out||''),i=s.lastIndexOf('\n'),[c,w]=s.slice(i+1).split(' ');ok({c:+c||0,espera:parseFloat(w)||0,t:s.slice(0,i)})}));
async function pedir(u,hasta){const h=u.split('/')[2];for(let i=0;i<12;i++){if(caido.has(h)||Date.now()>hasta)return null;const r=await curl(u);
  if(r.c===200)return r.t;if(r.c===429||r.c>=500){await dormir(Math.min(90,Math.max(3,r.espera||5*(i+1)))*1000);continue}
  if(!r.c||r.c===403||r.c===407){if(i<1){await dormir(1500);continue}caido.add(h)}return null}return null}
export const json=async(u,h)=>{const t=await pedir(u,h);try{return t?JSON.parse(t):null}catch(e){return null}};
/* varias tareas a la vez */
export async function lote(l,n,f){const q=[...l];await Promise.all(Array.from({length:n},async()=>{while(q.length)await f(q.shift())}))}

/* ---------- tablas de Wikipedia ---------- */
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',ndash:'–',minus:'−'};
const txt=s=>s.replace(/<style[\s\S]*?<\/style>|<sup[^>]*class="[^"]*reference[\s\S]*?<\/sup>/g,'').replace(/<[^>]+>/g,'').replace(/&(#x?[0-9a-f]+|\w+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1]==='x'?parseInt(e.slice(2),16):+e.slice(1)):ENT[e]??m).replace(/\s+/g,' ').trim();
const nm=s=>txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z#]+/g,' ').trim();
const COL=[['team',/^(team|equipo|club)/],['pts',/^(pts|puntos|points)$/],['pj',/^(pld|pj|gp|mp|p j)$/],['g',/^(w|g|pg)$/],['e',/^(d|e|pe|t)$/],['p',/^(l|p|pp)$/],['gf',/^(gf|g f)$/],['gc',/^(ga|gc|g c)$/]];
function hojas(html){const out=[],st=[];for(const m of html.matchAll(/<table\b[^>]*>|<\/table>/g)){if(m[0][1]!=='/')st.push([m.index,'']);else if(st.length){const [a]=st.pop();out.push([a,m.index])}}
 return out.sort((x,y)=>x[0]-y[0]).map(([a,b])=>html.slice(a,b)).filter(t=>!/<table\b/.test(t.slice(6))||t.length<2e5)}
const num=s=>{const m=txt(s).replace(/[−–]/g,'-').match(/-?\d+/);return m?+m[0]:null};
function tablasWiki(html){const R=[];for(const t of hojas(html)){const f=t.split(/<tr\b[^>]*>/).slice(1).map(r=>[...r.matchAll(/<t([hd])\b([^>]*)>([\s\S]*?)(?=<t[hd]\b|<\/tr>|$)/g)].map(m=>m[3]));if(f.length<5)continue;
  let c=null,k=0;for(;k<Math.min(3,f.length);k++){const o={};f[k].forEach((x,i)=>{const n=nm(x);for(const [q,re] of COL)if(!(q in o)&&re.test(n)){o[q]=i;break}});if(COL.every(([q])=>q in o)){c=o;break}}
  if(!c)continue;const F=[];for(const r of f.slice(k+1)){if(r.length<=Math.max(...Object.values(c)))continue;const v=['pts','pj','g','e','p','gf','gc'].map(q=>num(r[c[q]]));if(v.some(x=>x==null))continue;
   const as=[...r[c.team].matchAll(/<a\b[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].filter(m=>txt(m[2]));const a=as[0];F.push({t:a?txt(a[1]).replace(/ \((page does not exist|aún no redactado)\)$/,''):'',n:a?txt(a[2]):txt(r[c.team]).replace(/\s*\([A-Z](, ?[A-Z])*\)$/,''),v})}
  if(F.length>4)R.push(F)}return R}
const MESES='january february march april may june july august september october november december'.split(' '),MESE='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const iso=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
function alDia(html){const s=txt(html),o=[];for(const m of s.matchAll(/Updated to (?:match|games?)[^.]{0,30}? played on (\d{1,2}) ([A-Z][a-z]+) (20\d\d)/g)){const k=MESES.indexOf(m[2].toLowerCase());if(k>=0)o.push(iso(m[3],k+1,m[1]))}
 for(const m of s.matchAll(/Actualizado a los partidos jugados el (\d{1,2}) de ([a-z]+) de (20\d\d)/gi)){const k=MESE.indexOf(m[2].toLowerCase());if(k>=0)o.push(iso(m[3],k+1,m[1]))}return o.sort().pop()||''}

const cierra=f=>f.length===8&&f.slice(1).every(Number.isFinite)&&f[3]+f[4]+f[5]===f[2];
/* completa: están todos los clubes, una sola vez */
const completa=(F,ids)=>F.length===ids.length&&new Set(F.map(f=>f[0])).size===ids.length&&F.every(f=>cierra(f)&&ids.includes(f[0]));

export async function ligas(base,previo={},minutos=8){
 const SRC=(base.meta.asc||{}).src;if(!SRC)return {error:'la base no dice de dónde salen las ligas'};
 const t0=Date.now(),hasta=t0+minutos*6e4,hoy=new Date().toISOString().slice(0,10),D=base.meta.divs,by={};for(const c of base.clubs)by[c.id]=c;
 const de=dv=>base.clubs.filter(c=>c.dv===dv),out={at:t0,tablas:{...(previo.tablas||{})},rachas:{...(previo.rachas||{})},copas:{...(previo.copas||{})}},nota=[],mal=[];
 /* un equipo de ESPN tiene el mismo número en todos los torneos */
 const ID={};for(const s of Object.values(SRC))if(s.e)Object.assign(ID,s.i);
 const ev=new Map(),L=Object.entries(SRC).filter(([,s])=>s.e).map(([dv,s])=>[dv,s.e]);
 const d0=new Date(),mes=k=>{const d=new Date(Date.UTC(d0.getUTCFullYear(),d0.getUTCMonth()+k,1));return iso(d.getUTCFullYear(),d.getUTCMonth()+1,1).slice(0,7).replace('-','')};
 const ped=[];for(const [,l] of L)for(const k of [-1,0,1])ped.push([l,mes(k),'']);for(const [l,k] of Object.entries(COPAS))for(const m of [-1,0,1])ped.push([l,mes(m),k]);
 let okE=0;await lote(ped,5,async([l,m,k])=>{const d=await json(`${E}site/v2/sports/soccer/${l}/scoreboard?dates=${m}&limit=300`,hasta);if(!d)return;okE++;for(const x of d.events||[]){const c=(x.competitions||[])[0],q=c&&c.competitors;if(!q||q.length<2)continue;const h=q.find(y=>y.homeAway==='home'),a=q.find(y=>y.homeAway==='away');if(h&&a&&(ID[h.team.id]||ID[a.team.id]))ev.set(x.id,{l,k,f:x.date,h,a,st:c.status.type,tv:c.timeValid!==false})}});
 /* rachas: últimos cinco terminados, último resultado y próximo partido, con copas */
 const por={};for(const e of ev.values())for(const s of ['h','a']){const i=ID[e[s].team.id];if(i)(por[i]=por[i]||[]).push([e,s])}
 let nr=0;for(const [i,l] of Object.entries(por)){if(!by[i])continue;const z=HUSO[i.slice(0,2)]??1,dia=f=>new Date(Date.parse(f)+z*36e5).toISOString().slice(0,10);l.sort((x,y)=>x[0].f<y[0].f?-1:1);
  const riv=t=>ID[t.team.id]&&by[ID[t.team.id]]?ID[t.team.id]:String(t.team.shortDisplayName||t.team.displayName||'').slice(0,34);
  const J=l.filter(([e])=>e.st.completed&&/FULL|FINAL/.test(e.st.name)&&Number.isFinite(+e.h.score)&&Number.isFinite(+e.a.score)),r={at:hoy};
  if(J.length){r.f=J.slice(-5).map(([e,s])=>{const a=+e[s].score,b=+e[s==='h'?'a':'h'].score;return a>b?'G':a<b?'P':'E'}).join('');const [e,s]=J[J.length-1],o=s==='h'?'a':'h';r.u=[dia(e.f),s==='h'?'L':'V',riv(e[o]),+e[s].score,+e[o].score,...(e.k?[e.k]:[])]}
  const P=l.find(([e])=>!e.st.completed&&!/POSTPONED|CANCEL|ABANDON|SUSPEND/.test(e.st.name)&&Date.parse(e.f)>t0-72e5);if(P){const [e,s]=P;r.p=[e.tv?e.f.slice(0,16):dia(e.f),s==='h'?'L':'V',riv(e[s==='h'?'a':'h']),...(e.k?[e.k]:[])]}
  if(r.f){out.rachas[i]=r;nr++}else if(r.p&&out.rachas[i])out.rachas[i].p=r.p}
 for(const i of Object.keys(out.rachas))if(!by[i])delete out.rachas[i];
 /* tablas de ESPN */
 const ultima=l=>[...ev.values()].filter(e=>e.l===l&&e.st.completed).map(e=>e.f.slice(0,10)).sort().pop()||'';
 await lote(L,4,async([dv,l])=>{const d=D[dv];if(!d)return;const j=await json(`${E}v2/sports/soccer/${l}/standings`,hasta);const G=j&&j.children||[];if(G.length!==1)return;const st=G[0].standings.entries.map(e=>{const s=Object.fromEntries(e.stats.map(x=>[x.name,x.value]));return [s.rank||99,[SRC[dv].i[e.team.id],...['points','gamesPlayed','wins','ties','losses','pointsFor','pointsAgainst'].map(k=>Math.round(+s[k]||0))]]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const ids=de(dv).map(c=>c.id);if(!completa(st,ids)){mal.push(dv);return}const f=ultima(l),jug=Math.max(...st.map(x=>x[2]));
  /* México: Apertura y Clausura son dos torneos. Los demás cambian de equipos cada temporada y necesitan una base nueva */
  let tem='';if(dv.startsWith('mx')){const m=`${G[0].name||''} ${G[0].standings.displayName||''}`.match(/(20\d\d)?\s*(?:Torneo )?(Apertura|Clausura)\s*(20\d\d)?/);const y=m&&(m[1]||m[3]);if(!y)return;tem=`${m[2]} ${y}`;if(tem===(d.sea||'')&&!d.prog)return}
  else if(!d.prog)return;if(!jug||!f)return;out.tablas[dv]={fecha:f,...(tem?{temporada:tem}:{}),filas:st};nota.push(dv)});
 for(const [l,t] of Object.entries(FASE)){const j=await json(`${E}v2/sports/soccer/${l}/standings`,hasta),G=j&&j.children||[];if(G.length!==1)continue;const n=G[0].standings.entries.length,f=ultima(l);if(n<30||!f)continue;const filas=G[0].standings.entries.map(e=>{const s=Object.fromEntries(e.stats.map(x=>[x.name,x.value]));return [ID[e.team.id],Math.round(+s.rank||0),n,...['points','gamesPlayed','wins','ties','losses'].map(k=>Math.round(+s[k]||0))]}).filter(x=>x[0]&&by[x[0]]&&x[1]);if(filas.length)out.copas[t]={fecha:f,filas}}
 /* tablas de Wikipedia, de a una */
 for(const [dv,s] of Object.entries(SRC)){if(!s.w||!D[dv]||!D[dv].prog)continue;const j=await json(`https://${s.w[0]}.wikipedia.org/w/api.php?format=json&formatversion=2&action=parse&prop=text&redirects=1&disabletoc=1&page=${encodeURIComponent(s.w[1])}`,hasta),h=j&&j.parse&&j.parse.text;if(!h){mal.push(dv);continue}
  const T=tablasWiki(h),C=de(dv),g={};for(const c of C)(g[c.s26.t]=g[c.s26.t]||[]).push(c.id);const K=Object.keys(g),o={};
  for(const F of T){const f=F.map(x=>[s.i[x.t]||s.i[x.n],...x.v]);const k=K.find(q=>!o[q]&&completa(f,g[q]));if(k)o[k]=f}
  const f=alDia(h);if(!Object.keys(o).length||!f){mal.push(dv);continue}out.tablas[dv]=K.length===1?{fecha:f,filas:o[K[0]]}:{fecha:f,grupos:o};nota.push(K.length>1&&Object.keys(o).length<K.length?`${dv} (${Object.keys(o).length} de ${K.length} grupos)`:dv);await dormir(400)}
 /* selecciones y federaciones: si algo no se puede leer, queda lo anterior */
 let rf='';out.fed=previo.fed;try{const r=await federaciones(base,previo.fed||(base.meta.fed||{}).din||{},{json,lote,hasta:Math.min(hasta,Date.now()+15e4)});if(r.sirve)out.fed=r.fed;rf='; '+(r.error?`federaciones: ${r.error}`:r.resumen)}catch(e){rf='; federaciones: no se pudieron leer. '+e.message}if(!out.fed)delete out.fed;
 return {asc:out,resumen:`ligas: ${nota.length} tablas (${nota.join(' ')}), ${nr} rachas${mal.length?`; quedaron como estaban: ${mal.join(' ')}`:''}${caido.size?`; sin acceso a ${[...caido].join(', ')}`:''}${rf}`,sirve:nota.length>0||nr>0}}
