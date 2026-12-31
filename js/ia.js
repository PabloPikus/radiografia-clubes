'use strict';
/* Club360 · funciones con Claude (solo dentro del artifact) y lectura en voz alta. */
function aiUI(){const on=!!S.sample;$$('[data-ai]').forEach(b=>{b.hidden=!on})}
/* para quién trabaja la app: va en los pedidos a Claude */
const QUIEN='una agencia que representa futbolistas, acerca sponsors y ayuda a clubes y federaciones a profesionalizarse y a salir al exterior';
function baseBrief(c){const C=C_(c.c),d=D_(c.dv),s=c.s26,K=curC(c);return [`Club: ${c.fn||c.n} (${c.city}, ${C.name}). Categoría: ${d.name}.`,K.pres?`Presidente (último dato): ${K.pres}.`:'',K.dt?`DT (último dato): ${K.dt}.`:'',conT(c)?`${s.t}: ${s.pos}.º de ${s.of}, ${s.pts} pts.`:'',c.movTxt?`${c.movTxt}.`:'',arr(c.q27).length?`Copas: ${c.q27.join(', ')}.`:''].filter(Boolean).join(' ')}
function promptRefresh(c){return `Sos analista de inteligencia deportiva de ${QUIEN}. Hoy es ${todayStr()}.
Investigá en la web, con fuentes recientes y confiables, la situación ACTUAL del club ${c.fn||c.n} (${C_(c.c).name}).
Datos base que ya tenemos (pueden estar desactualizados; verificalos): ${baseBrief(c)}
Respondé SOLO con un objeto JSON válido, sin markdown ni texto antes o después, con esta forma:
{"presidente":string|null,"comision":[{"cargo":string,"nombre":string}],"proximas_elecciones":string|null,"dt":string|null,"director_deportivo":string|null,
"racha":{"ultimos":["G"|"E"|"P"],"detalle":string|null},"proximo_partido":string|null,"posicion_actual":string|null,
"valor_plantel":string|null,"jugadores_clave":[{"nombre":string,"posicion":string,"edad":number|null,"valor":string|null}],
"venta_record":{"jugador":string,"destino":string,"anio":number|null,"monto":string|null}|null,
"ventas_juveniles":[{"jugador":string,"destino":string,"anio":number|null,"monto":string|null}],
"juveniles_seleccion":[{"jugador":string,"seleccion":string}],"socios":string|null,"situacion_economica":string|null,
"mercado":[string],"necesidades":[string],"titulos_recientes":[string],"noticias":[{"fecha":"DD/MM/AAAA","titulo":string,"resumen":string}],
"institucional":{"hechos":[{"tema":"${Object.keys(SRV).join('|')}","titulo":string,"detalle":string,"fecha":"DD/MM/AAAA"|null,"url":string}]},"fuentes":[{"titulo":string,"url":string}]}
Reglas: "racha.ultimos" son los últimos 5 partidos oficiales, el más reciente al final. Cada línea de "mercado" empieza con "Confirmado:", "Negociación:", "Salida:", "Préstamo:" o "Renovación:". Ventas de juveniles de los últimos 4 años. Montos con moneda. "institucional": hasta 6 hechos de los últimos 18 meses que sirvan para ofrecerle al club un trabajo de profesionalización o de salida al exterior, cada uno con la nota que lo dice. Temas: ${Object.entries(SRV).map(([k,v])=>`${k}, ${v.n.toLowerCase()}`).join('; ')}. "titulo" empieza por el verbo («Firmó un convenio con…»). Ahí no van deudas, elecciones, pases ni sponsors de la camiseta. Como máximo 8 elementos por lista y frases cortas. Si no encontrás un dato confiable, usá null o una lista vacía: no inventes. Escribí en español.`}
function parseJ(t){const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw new Error('json');return JSON.parse(t.slice(a,b+1))}
/* lo que la búsqueda nueva no encontró no borra lo que ya estaba verificado */
function mergeLive(a,b){if(!a||typeof a!=='object')return b;const o={...b};for(const k of Object.keys(a)){const v=o[k],p=a[k];const empty=v==null||v===''||(Array.isArray(v)&&!v.length)||(k==='racha'&&(!v||typeof v!=='object'||(!arr(v.ultimos).length&&!v.detalle)))||(k==='institucional'&&!arr(v&&v.hechos).length);if(empty&&p!=null)o[k]=p}return o}
const busyHTML=c=>`<div class="grp" style="margin-top:12px"><div class="li"><span class="pulse"></span><div class="x"><b>Investigando en la web</b><span class="s" id="liveProg">Podés seguir usando la app: te avisamos cuando esté listo</span></div><button class="btn sm" type="button" data-act="cancel">Cancelar</button></div></div>`;
const aiErr=(e,m)=>e&&e.code==='rate_limited'?'Se alcanzó el límite de uso por ahora. Probá de nuevo en un rato.':m;
async function refresh(c){if(!S.sample||S.busy[c.id])return;const ctrl=new AbortController();S.busy[c.id]={ctrl};delete S.err[c.id];if(S.view.id===c.id){refreshView();jumpTo('resumen')}
 try{const res=await S.sample(promptRefresh(c),{webSearch:S.canSearch,signal:ctrl.signal,onText:({text})=>{const p=$('#liveProg');if(p&&S.view.id===c.id)p.textContent=`${fmt((text||'').length)} caracteres recibidos`}});
  const nv=parseJ(res.text||'');if(nv.institucional)nv.institucional.revisado=todayISO();const doc={id:c.id,at:Date.now(),by:'ia',data:mergeLive(S.live[c.id]&&S.live[c.id].data,nv),src:arr(res.sources).filter(x=>x&&httpsOnly(x.url)).map(x=>({title:str(x.title),url:x.url}))};
  S.live[c.id]=doc;S.rev++;LS.set('live.'+c.id,doc);if(S.db){try{await S.db.doc('clubs/'+c.id).set(doc)}catch(e){}}toast(`${c.n} quedó actualizado.`)
 }catch(e){if(e&&e.code==='not_granted')S.sample=null;else if(!ctrl.signal.aborted)S.err[c.id]=e&&(e.message==='json'||e instanceof SyntaxError)?'La respuesta llegó incompleta. Probá actualizar de nuevo.':aiErr(e,'No se pudo completar la actualización. Probá de nuevo.')}
 finally{delete S.busy[c.id];if(S.view.id===c.id)refreshView();else if(S.view.k==='division')refreshList()}}
function askHTML(c){const A=S.ask[c.id];if(!A)return '';if(A.busy)return `<div class="li"><span class="pulse"></span><b>Buscando</b></div>`;if(A.err)return `<div class="err" style="margin-top:12px">${esc(A.err)}</div>`;
 const sr=arr(A.src).filter(x=>x&&httpsOnly(x.url));return `<p class="muted small" style="margin-top:12px">${esc(A.q)}</p><p class="ans">${esc(A.text)}</p>${sr.length?`<div class="grp src" style="margin-top:12px">${sr.slice(0,6).map(x=>`<a href="${esc(x.url.trim())}" target="_blank" rel="noopener">${esc(str(x.title)||x.url)}</a>`).join('')}</div>`:''}`}
/* lo que ya sabemos, para que la respuesta parta de ahí: del club, su resumen y los motivos; de la federación, en qué anda */
function askCtx(c){const F=c.fed&&INF(c.fed),l=c.fed?F?[F.res,...arr(F.hechos).map(h=>h.t+'.')]:[]:[baseBrief(c),...instDe(c).slice(0,4).map(x=>x.t+'.')];return l.join(' ').slice(0,1800)}
async function ask(c,q){if(!S.sample||!q.trim())return;S.ask[c.id]={busy:true,q};const paint=()=>{if(c.fed?S.view.k==='fed'&&S.view.cc===c.fed:S.view.id===c.id){const b=$('#ansbox');if(b)b.innerHTML=askHTML(c)}};paint();
 try{const res=await S.sample(`Pregunta sobre ${c.fed?'la federación':'el club'} ${c.fn||c.n} (${C_(c.c).name}). La hace ${QUIEN}. Hoy es ${todayStr()}. Contexto base, con lo que ya tenemos: ${askCtx(c)}\nRespondé en español, en texto plano, breve y concreto (hasta 180 palabras), con datos verificables y recientes. Si no hay información confiable, decilo.\nPregunta: ${q}`,{webSearch:S.canSearch});S.ask[c.id]={q,text:(res.text||'').trim(),src:res.sources}}
 catch(e){S.ask[c.id]={q,err:aiErr(e,'No se pudo responder. Probá de nuevo.')}}paint()}
function loadBrief(c){if(S.brief[c.id])return;loadPriv('briefs',c.id).then(b=>{if(b&&b.data&&!S.brief[c.id])S.brief[c.id]=b})}

/* ---------- lectura en voz alta ---------- */
function speechLines(c){const C=C_(c.c),d=D_(c.dv),K=curC(c),L=LV(c),l=[`${c.n}, de ${C.name}. Juega en ${d.name}.`];if(K.pres)l.push(`El presidente es ${K.pres}.`);if(K.dt)l.push(`El entrenador es ${K.dt}.`);l.push(seasonLine(c)||arr(c.ctx)[0]||'');
 if(arr(c.q27).length)l.push(`${cupSay(c)}.`);const nd=arr(L.necesidades).map(str).filter(Boolean).slice(0,3);if(nd.length)l.push(`Está buscando: ${nd.map(x=>x.replace(/\(.*?\)/g,'')).join('. ')}.`);const y=youth(c);if(y.length)l.push(`Tiene ${plural(y.length,'futbolista','futbolistas')} en selecciones: ${joinY(y.slice(0,4).map(x=>x.n))}.`);if(fifaBan(c))l.push('Figura en la lista de inhibidos de la FIFA.');
 for(const n of arr(L.noticias).filter(n=>n&&n.titulo).slice(0,2))l.push(`${str(n.titulo)}. ${str(n.resumen)}`);let t=0;return l.filter(x=>{t+=x.length;return t<1900}).map(text=>({text,language:'es'}))}
async function speak(c){if(!S.tts)return;if(S.speaking){try{S.tts.stop()}catch(e){}return}try{await S.tts.speak(speechLines(c))}catch(e){if(e&&e.code==='not_granted'){S.tts=null;ttsUI()}}}
function ttsUI(){$$('[data-tts]').forEach(b=>{b.hidden=!S.tts;const s=$('span',b);if(s)s.textContent=S.speaking?'Detener':'Escuchar'})}
function webTTS(){const ss=window.speechSynthesis;if(!ss||typeof SpeechSynthesisUtterance!=='function')return null;let cb=()=>{};
 const pick=()=>{const v=ss.getVoices()||[];return v.find(x=>/^es[-_]AR/i.test(x.lang))||v.find(x=>/^es[-_](419|US|MX|UY|CL|CO)/i.test(x.lang))||v.find(x=>/^es/i.test(x.lang))||null};
 return {speak(lines){ss.cancel();const v=pick();lines.forEach((l,i)=>{const u=new SpeechSynthesisUtterance(l.text);u.lang=v?v.lang:'es-AR';if(v)u.voice=v;if(!i)u.onstart=()=>cb({state:'speaking'});if(i===lines.length-1)u.onend=()=>cb({state:'idle'});u.onerror=()=>cb({state:'idle'});ss.speak(u)});return Promise.resolve()},stop(){ss.cancel();cb({state:'idle'})},onState(f){cb=f}}}

/* ---------- capacidades de Claude ---------- */
function caps(){const use=n=>{try{return window.claude&&window.claude.use?Promise.resolve(window.claude.use(n)).catch(()=>null):Promise.resolve(null)}catch(e){return Promise.resolve(null)}};let rt;
 const later=()=>{S.rev++;S.liveAt=Math.max(S.liveAt,...S.clubs.map(at));clearTimeout(rt);rt=setTimeout(()=>{trackChanges();refreshView()},250)};
 const priv=()=>{if(!S.db||!S.uid||S.prefRef)return;const d=prefDoc();if(!d)return;S.prefRef=d;
  d.onSnapshot(s=>{if(!s.exists)return;const p=s.data()||{};if(Array.isArray(p.favs))S.favs=new Set(p.favs.filter(id=>S.by[id]));if(Array.isArray(p.seg))S.seg=p.seg.filter(x=>x&&x.c&&x.n);S.auto=!!p.auto;S.noSrv=arr(p.nosrv);LS.set('prefs',{favs:[...S.favs],seg:S.seg,auto:S.auto,nosrv:S.noSrv});if(/home|lista|division/.test(S.view.k))refreshView()},()=>{});
  for(const k of ['notes','contacts','meets','props']){const col=privCol(k);if(!col)continue;try{col.onSnapshot(s=>{S.P[k]=s.docs.map(d=>({id:d.id,...d.data()}));paintMio()},()=>{})}catch(e){}}};
 use('user').then(async u=>{if(!u)return;try{S.uid=await u.id()}catch(e){}priv()});
 use('db').then(db=>{if(!db)return;S.db=db;const sub=(col,f)=>{try{db.collection(col).onSnapshot(s=>{f(s.docs);later()},()=>{})}catch(e){}};
  sub('estado',ds=>{const e={};for(const d of ds){const x=d.data();if(x)e[d.id]=x}S.estado=e;applyTables()});
  sub('clubs',ds=>{for(const d of ds){const x=d.data();if(x&&x.data&&S.by[d.id]){const cur=S.live[d.id];if(!cur||cur.at<=x.at)S.live[d.id]=x}}});
  sub('perfil',ds=>{for(const d of ds){const x=d.data();if(x&&x.data&&S.by[d.id])S.perfil[d.id]=x}});
  sub('sponsors',ds=>{const o={};for(const d of ds){const x=d.data();if(x&&x.data&&S.by[d.id])o[d.id]=x}S.spo=o});priv();const v=S.view;if(v.k==='club'||v.k==='gente')traerG(S.by[v.id])});
 use('sample').then(async s=>{if(!s)return;S.sample=s;try{const l=await s.limits();S.canSearch=!!(l&&l.webSearch)}catch(e){}$('#aiDot').hidden=false;aiUI();if(S.view.k==='gente')refreshView();else if(S.view.k==='club')gPaint(S.by[S.view.id])});
 use('tts').then(t=>{if(!t&&!(window.claude&&window.claude.use))t=webTTS();if(!t)return;S.tts=t;try{t.onState(({state})=>{S.speaking=state==='speaking'||state==='paused';ttsUI()})}catch(e){}ttsUI()})}
