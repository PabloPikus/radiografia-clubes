// Selecciones y federaciones: ranking de la FIFA, entrenadores, partidos y aviso de cambio de presidente.
// Lo usa ligas.mjs, que corre todos los días. Qué página y qué equipo es cada país sale de la base cifrada (meta.fed.src).
//   Wikipedia: ranking (módulo con los puntos publicados por la FIFA), entrenadores y presidente.
//   Wikidata: presidente, como segundo control.
//   ESPN: últimos resultados y próximos partidos de las selecciones mayores.
// Las autoridades salen del directorio de la FIFA y se cargan con la base: acá solo se avisa si el presidente parece otro.
const API=l=>`https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&redirects=1&action=query&prop=revisions&rvprop=content&rvslots=main&titles=`;
const E='https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/';
const MES={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12},p2=n=>String(n).padStart(2,'0');
const llano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim();
/* deja el nombre: saca notas, plantillas y enlaces. En algunos recuadros la barra va al final del renglón */
export function limpio(s){s=String(s||'').replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>|<ref[\s\S]*?(<\/ref>|$)/g,'');
 s=s.replace(/\{\{\s*(?:ill|interlanguage link|enlace interling[^|]*|nowrap|sortname)\s*\|([^|{}]*)[^{}]*\}\}/gi,'$1');for(let i=0;i<4;i++)s=s.replace(/\{\{[^{}]*\}\}/g,' ');
 return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\[https?:\S+\s*([^\]]*)\]/g,'$1').split(/<br|\{\{|\|/)[0].replace(/<[^>]+>|'{2,}|&nbsp;/g,' ').replace(/\s*\((?:interim|caretaker|interino)[^)]*\)/i,'').replace(/[\[\]{}]/g,'').replace(/\s+/g,' ').trim().slice(0,60)}
const campo=(w,re)=>{for(const m of String(w||'').matchAll(/^[ \t]*\|?[ \t]*([\w' ]+?)[ \t]*=[ \t]*([^\n]*)/gm))if(re.test(m[1]))return limpio(m[2]);return ''};
/* wikitexto de varias páginas; la clave es el título pedido. Con INI trae solo el comienzo, que es donde está el recuadro */
const INI='&rvsection=0';
async function paginas(l,tt,json,h,sec=''){const o={};for(let i=0;i<tt.length;i+=40){const k=tt.slice(i,i+40),al={},w={};let mas='';
  /* si la respuesta es muy larga, Wikipedia la manda en partes */
  for(let v=0;v<8;v++){const j=await json(API(l)+encodeURIComponent(k.join('|'))+sec+mas,h),q=j&&j.query;if(!q)break;for(const x of [...(q.normalized||[]),...(q.redirects||[])])al[x.from]=x.to;
   for(const p of q.pages||[]){const c=((((p.revisions||[])[0]||{}).slots||{}).main||{}).content;if(c)w[p.title]=c}if(!j.continue)break;mas='&'+new URLSearchParams(j.continue)}
  for(const t of k){let x=t;for(let n=0;n<3&&al[x];n++)x=al[x];if(w[x])o[t]=w[x]}}return o}
const fecha=(w,k)=>{const m=String(w).match(new RegExp(`data\\.${k}\\s*=\\s*\\{([^}]*)\\}`));if(!m)return '';const d=(m[1].match(/day\s*=\s*(\d+)/)||[])[1],e=MES[((m[1].match(/month\s*=\s*['"](\w+)/)||[])[1]||'').toLowerCase()],y=(m[1].match(/year\s*=\s*(\d{4})/)||[])[1];return d&&e&&y?`${y}-${p2(e)}-${p2(d)}`:''};
function ranking(w,N){const o={};for(const m of String(w).matchAll(/\{\s*"([^"]+)"\s*,\s*(\d+)\s*,\s*(-?\d+)\s*,\s*([\d.]+)\s*\}/g))if(N[m[1]])o[N[m[1]]]=[+m[2],+m[4],+m[3]];return {at:fecha(w,'updated'),nx:fecha(w,'next'),r:o,n:(String(w).match(/\{\s*"[^"]+"\s*,\s*\d+\s*,\s*-?\d+\s*,/g)||[]).length}}
/* nombre de la competencia, en español */
const COMP=[[/world cup qual/i,'Eliminatorias'],[/world cup/i,'Mundial 2026'],[/european championship qual|euro qual/i,'Clasificación a la Eurocopa'],[/european championship/i,'Eurocopa'],[/uefa nations/i,'Liga de Naciones de la UEFA'],[/concacaf nations/i,'Liga de Naciones de la Concacaf'],[/gold cup/i,'Copa Oro'],[/copa am/i,'Copa América'],[/friendly/i,'Amistoso']];
const comp=s=>(COMP.find(x=>x[0].test(s))||[0,String(s||'').slice(0,40)])[1];
const DN=(()=>{const en=new Intl.DisplayNames(['en'],{type:'region'}),es=new Intl.DisplayNames(['es'],{type:'region'}),o={};for(let a=65;a<91;a++)for(let b=65;b<91;b++){const c=String.fromCharCode(a,b);let n;try{n=en.of(c)}catch(e){}if(n&&n!==c)o[llano(n)]=es.of(c)}return Object.assign(o,{england:'Inglaterra',scotland:'Escocia',wales:'Gales','northern ireland':'Irlanda del Norte','united states':'Estados Unidos','congo dr':'RD del Congo','bosnia herzegovina':'Bosnia y Herzegovina','ivory coast':'Costa de Marfil','basque country':'País Vasco',catalonia:'Cataluña',turkey:'Turquía',turkiye:'Turquía','republic of ireland':'Irlanda','cape verde':'Cabo Verde','czech republic':'República Checa',czechia:'República Checa','trinidad and tobago':'Trinidad y Tobago',guadeloupe:'Guadalupe'})})();
const pais=n=>DN[llano(n)]||String(n||'').slice(0,40);

export async function federaciones(base,previo={},{json,lote,hasta}){
 const F=base.meta.fed,K=F&&F.src;if(!K)return {error:'la base no trae federaciones'};
 const CC=Object.keys(K),out={at:Date.now(),rk:previo.rk||null,sel:{...(previo.sel||{})},part:{...(previo.part||{})},aviso:{}},nota=[];
 /* partidos de las selecciones mayores */
 let np=0;const espn=lote(CC,4,async cc=>{const id=K[cc].e,a=await json(`${E}${id}/schedule`,hasta),b=await json(`${E}${id}/schedule?fixture=true`,hasta);if(!a&&!b)return;
  const leer=e=>{const c=(e.competitions||[])[0]||{},q=c.competitors||[],y=q.find(t=>t.team&&String(t.team.id)===String(id)),r=q.find(t=>t!==y);if(!y||!r)return null;const s=t=>{const v=t.score&&typeof t.score==='object'?t.score.value:t.score;return Number.isFinite(+v)&&v!=null?+v:null};return {f:e.date,l:c.neutralSite?'N':y.homeAway==='home'?'L':'V',r:[/^[A-Z]{3}$/.test(r.team.abbreviation||'')?r.team.abbreviation:'',pais(r.team.displayName)],a:s(y),b:s(r),k:comp(`${(e.league||{}).name||''} ${(e.season||{}).displayName||''}`),st:((c.status||{}).type||{}),tv:e.timeValid!==false}};
  const u=((a&&a.events)||[]).map(leer).filter(x=>x&&x.st.completed&&x.a!=null&&x.b!=null).sort((x,y)=>x.f<y.f?1:-1).slice(0,5).map(x=>[x.f.slice(0,10),x.l,...x.r,x.a,x.b,x.k]);
  const p=((b&&b.events)||[]).map(leer).filter(x=>x&&!x.st.completed&&!/POSTPONED|CANCEL/.test(x.st.name||'')&&Date.parse(x.f)>Date.now()-72e5).sort((x,y)=>x.f<y.f?-1:1).slice(0,4).map(x=>[x.tv?x.f.slice(0,16):x.f.slice(0,10),x.l,...x.r,x.k]);
  if(u.length||p.length){out.part[cc]={u:u.length?u:((previo.part||{})[cc]||{}).u||[],p};np++}});
 /* ranking */
 const N={m:{},w:{}};for(const cc of CC){N.m[K[cc].rk]=cc;N.w[K[cc].rw||K[cc].rk]=cc}
 const M='Module:SportsRankings/data/FIFA World Rankings',W="Module:SportsRankings/data/FIFA Women's World Rankings",R=await paginas('en',[M,W],json,hasta),m=ranking(R[M],N.m),w=ranking(R[W],N.w);
 if(m.at&&w.at&&m.n>190&&w.n>150&&Object.keys(m.r).length===CC.length&&Object.keys(w.r).length===CC.length){out.rk={m:{at:m.at,nx:m.nx,r:m.r},w:{at:w.at,nx:w.nx,r:w.r}};nota.push(`ranking del ${m.at} y del ${w.at}`)}
 /* entrenadores: el recuadro de cada selección */
 const T=[];for(const cc of CC)for(const [k,t] of Object.entries(K[cc].sel))T.push([cc,k,t]);const P=await paginas('en',[...new Set(T.map(x=>x[2]))],json,hasta,INI);let ns=0;
 for(const [cc,k,t] of T){const c=campo(P[t],/^(head ?)?coach$|^manager$/i);if(!P[t])continue;const v=/vacant|vacante|tbd|tba|^$/i.test(c)||!/ /.test(c)?'':c;const o=out.sel[cc]={...(out.sel[cc]||{})};if(v){o[k]=v;ns++}else delete o[k]}
 if(ns)nota.push(`${ns} entrenadores`);
 /* presidentes: si Wikipedia o Wikidata cambian respecto de la foto guardada con la base, se avisa */
 const [pe,ps]=[await paginas('en',CC.map(c=>K[c].fe).filter(Boolean),json,hasta,INI),await paginas('es',CC.map(c=>K[c].fs).filter(Boolean),json,hasta,INI)];
 const wd={},Q=CC.map(c=>K[c].q).filter(Boolean),j=Q.length&&await json(`https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&props=claims&ids=${Q.join('|')}`,hasta);
 if(j&&j.entities){const v={};for(const cc of CC){const l=(((j.entities[K[cc].q]||{}).claims||{}).P488||[]).filter(x=>x.rank!=='deprecated'&&x.mainsnak.datavalue&&!(x.qualifiers||{}).P582),pr=l.filter(x=>x.rank==='preferred');v[cc]=(pr.length?pr:l).map(x=>x.mainsnak.datavalue.value.id)}
  const ids=[...new Set(Object.values(v).flat())];const e=ids.length&&await json(`https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&props=labels&languages=es|en|mul&ids=${ids.slice(0,50).join('|')}`,hasta);if(e&&e.entities)for(const cc of CC)wd[cc]=v[cc].map(q=>{const b=(e.entities[q]||{}).labels||{};return (b.es||b.en||b.mul||{}).value||''}).filter(Boolean)}
 const ape=s=>llano(s).split(' ').filter(x=>x.length>3),foto={};
 for(const cc of CC){const act=((F.c[cc]||{}).jefes||[]).map(x=>x.n).join(' '),va=new Set(ape(act)),wp=K[cc].wp||{},hoy={en:campo(pe[K[cc].fe],/^president$/i),es:campo(ps[K[cc].fs],/^presidente$/i),wd:(wd[cc]||[]).join(' / ')};foto[cc]=hoy;
  for(const s of ['en','es','wd']){const h=hoy[s];if(!h||!wp[s]||llano(h)===llano(wp[s]))continue;const nuevo=h.split(' / ').find(x=>!ape(x).some(y=>va.has(y))&&!llano(wp[s]).includes(llano(x)));if(nuevo){out.aviso[cc]=[nuevo,s==='wd'?'Wikidata':'Wikipedia'];break}}}
 await espn;if(np)nota.push(`partidos de ${np} selecciones`);
 const av=Object.keys(out.aviso);if(av.length)nota.push(`revisar presidente: ${av.map(c=>`${c} (${out.aviso[c][0]})`).join(', ')}`);
 return {fed:out,foto,resumen:`federaciones: ${nota.join(', ')||'sin datos nuevos'}`,sirve:nota.length>0}}
