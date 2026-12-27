// Investigación de dirigentes y sponsors: arma la lista de trabajo y controla cada ficha antes de guardarla.
//
// 1) Próximos clubes para investigar, con lo que ya sabemos de cada uno y la forma exacta de la ficha:
//      node tools/fichas.mjs --config <archivo> [--gente <copia>] [--sponsors <copia>] [--estado <copia>] --lista 8 --carpeta <carpeta>
//    --config es la copia del documento config/app (trae el código que abre los datos). Las copias son las colecciones de la base, un documento por línea.
// 2) Control: lee los <id>.json de la carpeta, saca lo que no corresponde y deja en <carpeta>/db los documentos y manifiesto.json:
//      node tools/fichas.mjs --revisar <carpeta> [--clubes ar-boca,ar-river] [--gente <copia>] [--sponsors <copia>]
//    Con --clubes, solo esos: así una segunda tanda no vuelve a escribir lo que ya se guardó.
//
// Colecciones que alimenta:
//   gente/<club>    {id,at,by,data:{personas:[{n,k,at,data:{…}}]}}      (data: la misma forma que limpiaG() en js/gente.js)
//   sponsors/<club> {id,at,by,data:{t,k:{…},z:[{z,n,r,d,h,p,v,o,x,u}],l:[{z,o,u}],com:{n,r,u},nw:[{f,t,u}],q:[]}}   (ver js/sponsors.js)
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {webcrypto as wc} from 'node:crypto';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),D=path.join(R,'data');
const A={};for(let i=2;i<process.argv.length;i++){const k=process.argv[i];if(k.startsWith('--')){const v=process.argv[i+1];if(v&&!v.startsWith('--')){A[k.slice(2)]=v;i++}else A[k.slice(2)]=true}}
const die=m=>{console.error('ERROR: '+m);process.exit(1)};
const arr=x=>Array.isArray(x)?x:[],str=x=>x==null||typeof x==='object'?'':String(x).trim();
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=n=>norm(String(n||'').replace(/\(.*?\)/g,' ')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
/* copia de una colección: {id:{version,data}} */
function docs(f){const o={};if(!f||f===true||!fs.existsSync(f))return o;for(const l of fs.readFileSync(f,'utf8').split('\n')){const i=l.indexOf('{');if(i<0)continue;let j;try{j=JSON.parse(l.slice(i))}catch(e){continue}if(j&&j.id&&j.data&&typeof j.data==='object')o[j.id]={version:j.version,data:j.data}}return o}
const DIA=864e5,HOY=new Date(Date.now()-3*36e5).toISOString().slice(0,10);

/* ---------- 1. lista de trabajo ---------- */
const ORDEN=['ar1','br1','uy1','cl1','py1','co1','mx1','es1','it1','pt1','gb1','fr1','de1','us1','nl1','be1','gr1','pe1','bo1','ve1','ar2','br2','cl2','uy2','co2','py2','ve2'];
const PRIM=['ar-boca','ar-river','ar-independiente','ar-racing','ar-sanlorenzo','ar-velez','py-olimpia','ar-estudiantes','ar-lanus','ar-talleres','ar-central','ar-newells','ar-belgrano','ar-huracan','ar-argentinos'];
const ZN={k:'indumentaria',f:'frente',f2:'frente secundario',l:'lateral',m:'mangas',e:'espalda',s:'short',d:'medias',x:'otro'};
export const RUBROS=['apuestas','banca y finanzas','seguros y salud','telecomunicaciones','viajes y transporte','autos y movilidad','alimentos y bebidas','comercio y consumo','construcción y materiales','tecnología','energía, industria y agro','gobierno y región','educación y ONG','medios y entretenimiento','empleo y servicios'];
const FORMA=`FORMA DE CADA FICHA (un archivo JSON por club, en la carpeta de trabajo, con el nombre <id>.json)
{"id":"<id>",
 "personas":[{"nombre":"nombre completo","corto":"como lo llama la prensa","cargo":"cargo actual, tal como lo publica el club","desde":"desde cuándo lo ocupa"|null,"confirmado":"fuente y fecha que confirman el cargo",
   "resumen":"quién es y qué lugar ocupa en el club, hasta 420 caracteres",
   "decide":"qué puede cerrar por su cuenta, qué tiene que elevar y a quién, según hechos publicados, hasta 260 caracteres"|null,
   "tareas":["qué hace o hizo en el club, concreto"],
   "recorrido":[{"periodo":"2020-2024","cargo":string,"detalle":string|null}],
   "profesion":{"resumen":string|null,"trabajo":[{"periodo":string|null,"que":string,"donde":string|null}],"formacion":[string]},
   "gestiones":[{"fecha":"DD/MM/AAAA","titulo":"hecho comprobable","detalle":"montos, plazos y resultado","url":"https://…"}],
   "negocia":["cómo negoció en casos publicados: qué pidió, qué aceptó, forma de pago, porcentaje que se guardó el club, plazos, qué dijo sobre representantes o sponsors; cada línea con fecha y medio"],
   "declaraciones":["una idea que sostuvo en público sobre el club, contada con tus palabras, con fecha y medio"],
   "lectura":["conclusión tuya, basada en lo anterior"],"reunion":["idea concreta para la reunión"],"dudas":["lo que no se pudo confirmar o fuentes que no coinciden"],
   "x":"usuario de X si se presenta con su cargo"|null,"fuentes":[{"titulo":"medio y fecha","url":"https://…"}]}],
 "sponsors":{"temporada":"2026 o 2026/27",
   "indumentaria":{"marca":string,"desde":"AAAA"|null,"hasta":"AAAA-MM-DD, AAAA-MM o AAAA"|null,"calculado":true|false,"valor":string|null,"nota":string|null,"reemplazo":string|null,"fuente":{"titulo":string,"url":"https://…","fecha":"AAAA-MM-DD"}},
   "camiseta":[{"zona":"frente|frente secundario|lateral|mangas|espalda|short|medias|otro","marca":string,"rubro":"uno de la lista"|null,"desde":…,"hasta":…,"calculado":…,"valor":…,"nota":…,"reemplazo":…,"fuente":{…}}],
   "libres":[{"zona":string,"nota":"por qué está o quedaría libre","fuente":{…}}],
   "comercial":{"nombre":string,"cargo":string,"fuente":{…}}|null,
   "noticias":[{"fecha":"DD/MM/AAAA","titulo":string,"url":"https://…"}],"dudas":[string]}}
- Listas de hasta 6 elementos (12 en fuentes y camiseta), frases cortas, español rioplatense. Lo que no encuentres va en null o []: no completes con suposiciones.
- Si de una persona dice TRAYECTORIA YA CARGADA, dejá "recorrido" y "profesion" vacíos: la app los completa con eso y con su fuente. Escribilos solo si encontraste algo nuevo, y en ese caso enteros.
- Si de un club no sale nada, escribí el archivo igual, con "personas" y las listas de "sponsors" vacías: así cuenta como investigado.
- "hasta" solo si una fuente dice cuándo termina o cuánto dura el contrato, y esa fuente va en el mismo renglón. "calculado": true cuando sale de sumar la duración a la firma. Fin de temporada: diciembre en Sudamérica, junio en Europa. "reemplazo": la marca que ya firmó para después.
- "valor": el monto tal como lo publica la fuente, con moneda y período.
- Rubros: ${RUBROS.join(' · ')}.`;
async function lista(){let code='';if(A.config&&A.config!==true){const m=fs.readFileSync(A.config,'utf8').match(/"codigo"\s*:\s*"([A-Za-z0-9-]{8,})"/);if(m)code=m[1]}if(!code&&A.codigo)code=A.codigo;code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<8)die('falta --config');
 const V=JSON.parse(fs.readFileSync(path.join(D,'version.json'),'utf8')),km=await wc.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),bits=await wc.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(V.sal,'base64'),iterations:V.vueltas},km,256),key=await wc.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);
 const read=async k=>{const b=fs.readFileSync(path.join(D,k+'.bin'));return JSON.parse(zlib.gunzipSync(Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12)))))};
 const B=await read('base'),L=await read('live'),G=docs(A.gente),S=docs(A.sponsors),E=docs(A.estado),M=B.meta,spo=(M.spo||{c:{},u:[]});
 const est={...L.estado,...Object.fromEntries(Object.entries(E).map(([k,x])=>[k,x.data]))};
 const cl=B.clubs.filter(c=>!M.divs[c.dv].asc),rk=c=>{const p=PRIM.indexOf(c.id),o=ORDEN.indexOf(c.dv);return p>=0?p:100+(o<0?99:o)*100+(c.s26&&c.s26.pos||60)};
 const ult=c=>Math.min((G[c.id]&&+G[c.id].data.at)||0,(S[c.id]&&+S[c.id].data.at)||0);
 /* vuelve a la lista a los 75 días, o antes si vence un contrato en los próximos cuatro meses */
 const pronto=c=>{const d=(S[c.id]||{data:{}}).data.data||{};return [d.k,...arr(d.z)].some(x=>x&&x.h&&new Date((x.h+'-28-28').slice(0,10))-Date.now()<120*DIA)};
 const falta=cl.filter(c=>{const t=ult(c);return !t||Date.now()-t>(pronto(c)?30:75)*DIA}).sort((a,b)=>(ult(a)>0)-(ult(b)>0)||ult(a)-ult(b)||rk(a)-rk(b)),hechos=cl.filter(c=>ult(c)).length;
 console.log(`AVANCE: ${hechos} de ${cl.length} clubes con ficha. Pendientes: ${falta.length}.`);if(!falta.length){console.log('NADA PENDIENTE');return}
 const n=Math.max(1,+A.lista||8),car=path.resolve(String(A.carpeta||'fichas'));fs.mkdirSync(car,{recursive:true});console.log(`CARPETA: ${car}\nHOY: ${HOY}\n`);console.log(FORMA+'\n');
 for(const c of falta.slice(0,n)){const l=(L.clubs[c.id]||{}).data||{},p=(L.perfil[c.id]||{}).data||{},b=spo.c[c.id]||{},o=[],u=x=>spo.u[x.s]?` [${spo.u[x.s][0]}, ${spo.u[x.s][2]}]`:'',r=x=>`${x.n}${x.h?` hasta ${x.h}`:''}${x.v?`, ${x.v}`:''}${x.o?` (${x.o})`:''}`;
  o.push(`## ${c.id} | ${c.n} (${c.fn||c.n}), ${c.city}, ${M.countries[c.c].name} | ${M.divs[c.dv].name}`);const w=str((p.contacto||{}).web)||((B.enr.c[c.id]||{}).w||{}).web;if(w)o.push(`Sitio oficial: ${w}`);
  o.push(`Presidente: ${str(l.presidente)||str(c.pres)||'sin confirmar'}`,`Fútbol: ${str(l.director_deportivo)||str(c.mgr)||'sin confirmar'}`);if(str(p.quien_decide))o.push(`Quién decide los pases: ${str(p.quien_decide)}`);if(str(p.presidente_perfil))o.push(`Lo que sabemos del presidente: ${str(p.presidente_perfil)}`);
  const com=arr(l.comision).map(x=>x&&`${str(x.nombre)} (${str(x.cargo)})`).filter(Boolean).slice(0,10);if(com.length)o.push(`Autoridades: ${com.join('; ')}`);if(c.owner||c.legal)o.push(`Propiedad: ${[c.legal,c.owner].filter(Boolean).join('. ')}`);
  const pf=Object.values(est).filter(x=>x&&x.tipo==='gente'&&x.c===c.id&&Date.now()-x.at<60*DIA).map(x=>`${x.n} (${new Date(x.at).toISOString().slice(0,10)})`);if(pf.length)o.push(`YA TIENEN PERFIL, no los rehagas: ${pf.join('; ')}`);
  if(G[c.id])o.push(`Ficha anterior del ${new Date(+G[c.id].data.at).toISOString().slice(0,10)}: ${arr((G[c.id].data.data||{}).personas).map(x=>`${x.n}, ${str((x.data||{}).cargo)}`).join('; ')}. Revisá qué cambió.`);
  /* la trayectoria que ya está en la base: la app la suma sola a la ficha, así que no hace falta volver a buscarla */
  for(const x of arr((M.bio||{})[c.id])){const d=x.data||{};o.push(`TRAYECTORIA YA CARGADA de ${x.n} (${str(d.cargo)}${d.desde?`, desde ${str(d.desde)}`:''}): ${str(d.resumen)}${arr(d.dudas).length?` DUDA: ${arr(d.dudas).join(' ')}`:''} [${arr(d.fuentes).map(y=>str(y.titulo)).join('; ')}]`)}
  const prev=(S[c.id]||{data:{}}).data.data;if(prev)o.push(`Sponsors de la ficha anterior: ${[prev.k?`indumentaria ${r(prev.k)}`:'',...arr(prev.z).map(x=>`${ZN[x.z]} ${r(x)}`)].filter(Boolean).join(' · ')}`);
  o.push(`Camiseta según la base (${b.t||'sin temporada'}): ${[b.k?`indumentaria ${r(b.k)}${u(b.k)}`:'indumentaria sin datos',...arr(b.z).map(x=>`${ZN[x.z]} ${r(x)}`),...arr(b.l).map(x=>`${ZN[x.z]} LIBRE: ${x.o}`)].join(' · ')}`,`Escribí: ${path.join(car,c.id+'.json')}\n`);console.log(o.join('\n'))}}

/* ---------- 2. control de las fichas ---------- */
const sinDC=s=>str(s).replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'').replace(/\+?\d(?:[\s().-]?\d){9,}/g,'').replace(/\s{2,}/g,' ').trim(),T=(s,n)=>{s=sinDC(s);return s.length>n?s.slice(0,s.lastIndexOf(' ',n)).replace(/[,;:]$/,'')+'…':s},web=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u.trim())?u.trim():'';
/* vida privada, patrimonio y causas: esos renglones no se guardan */
const PRIV=/\b(espos[oa]|marido|novi[oa]|pareja|hij[oa]s? (de|menor|mayor)|sus hij[oa]s|padre de|madre de|casad[oa]|divorci|domicilio|vive en|patrimonio personal|fortuna|imputad[oa]|procesad[oa]|condenad[oa]|denunciad[oa]|detenid[oa]|prisi[oó]n|allanad|soborno|lavado de|estafa|fraude|corrupci[oó]n|delito|querella|causa (judicial|penal)|enfermedad|religi[oó]n|cat[oó]lic[oa] practicante|partido pol[ií]tico al que)\b/i;
const FE=s=>/^\d{4}(-\d{2}(-\d{2})?)?$/.test(str(s))?str(s):'',PR=h=>({4:'a',7:'m',10:'d'})[h.length];
const DMA=s=>{s=str(s);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.split('-').reverse().join('/'):/^\d{2}\/\d{2}\/\d{4}$/.test(s)?s:''};
const ZID=z=>{z=norm(z);return /secund|segund|terc|clavicul|pecho sup|hombro/.test(z)?'f2':/frente|pecho|principal/.test(z)?'f':/lateral|costado/.test(z)?'l':/manga/.test(z)?'m':/espalda/.test(z)?'e':/short|pantalon/.test(z)?'s':/media/.test(z)?'d':'x'};
function ficha(j,av){const f={},L=(l,k=6,n=260)=>arr(l).map(x=>T(x,n)).filter(x=>{if(x&&PRIV.test(x)){av.push('se quitó un renglón de vida privada o judicial');return false}return x}).slice(0,k),tx=(s,n)=>{s=T(s,n);if(PRIV.test(s)){const o=s.split(/(?<=\.)\s+/).filter(x=>!PRIV.test(x)).join(' ');av.push('se quitó una oración de vida privada o judicial');return o}return s},U=x=>x&&web(x.url)?[T(x.titulo,120)||new URL(web(x.url)).hostname,web(x.url),FE(x.fecha)||HOY]:null;
 f.personas=arr(j.personas).map(p=>{const P=p.profesion&&typeof p.profesion==='object'?p.profesion:{},src=arr(p.fuentes).filter(x=>x&&web(x.url)).slice(0,14).map(x=>({titulo:T(x.titulo,120)||new URL(web(x.url)).hostname,url:web(x.url)}));const n=T(p.nombre,70);
  if(slug(n).split('-').length<2){av.push(`persona sin nombre y apellido: ${n||'(vacía)'}`);return null}if(!str(p.cargo)||src.length<2){av.push(`${n}: necesita cargo y al menos dos fuentes; no se guarda`);return null}if(!str(p.confirmado))av.push(`${n}: falta «confirmado»`);
  return {n,k:slug(n),at:Date.now(),data:{nombre:n,corto:T(p.corto,60),cargo:T(p.cargo,90),desde:T(p.desde,40),confirmado:p.confirmado===true?'Sí':T(p.confirmado,140),resumen:tx(p.resumen,460),decide:tx(p.decide,300),tareas:L(p.tareas),recorrido:arr(p.recorrido).filter(x=>x&&str(x.cargo)&&!PRIV.test(str(x.cargo)+' '+str(x.detalle))).slice(0,10).map(x=>({p:T(x.periodo||x.p,40),cargo:T(x.cargo,110),d:T(x.detalle||x.d,220)})),
   profesion:{resumen:tx(P.resumen,320),trabajo:arr(P.trabajo).filter(x=>x&&str(x.que)).slice(0,8).map(x=>({p:T(x.periodo||x.p,40),que:T(x.que,120),d:T(x.donde||x.d,120)})),formacion:L(P.formacion,5,160)},
   gestiones:arr(p.gestiones).filter(x=>x&&str(x.titulo)&&!PRIV.test(str(x.titulo)+' '+str(x.detalle))).slice(0,10).map(x=>({fecha:DMA(x.fecha)||T(x.fecha,10),titulo:T(x.titulo,120),detalle:T(x.detalle,260),url:web(x.url)})),
   negocia:L(p.negocia,6,300),declaraciones:L(p.declaraciones,5,300),lectura:L(p.lectura,5),reunion:L(p.reunion,5),dudas:L(p.dudas,5,340),x:/^\w{2,20}$/.test(str(p.x))?str(p.x):'',fuentes:src}}}).filter(Boolean).slice(0,5);
 const s=j.sponsors&&typeof j.sponsors==='object'?j.sponsors:null;if(s){const it=(x,z)=>{const n=T(x&&x.marca,60);if(!n||/^(sin |ningun|no tiene|vacante|libre)/i.test(n))return null;const o={...(z?{z}:{}),n},u=U(x.fuente),rb=RUBROS.find(r=>norm(r)===norm(x.rubro));if(z&&rb)o.r=rb;if(/^\d{4}/.test(str(x.desde)))o.d=str(x.desde).slice(0,4);const h=FE(x.hasta);
   if(h&&!u)av.push(`${n}: «hasta» sin fuente; se guarda sin fecha`);else if(h){o.h=h;o.p=x.calculado===true?'c':PR(h)}if(str(x.valor))o.v=T(x.valor,80);if(str(x.nota))o.o=T(x.nota,180);if(str(x.reemplazo))o.x=T(x.reemplazo,120);if(u)o.u=u;return o};
  const o={t:/^20\d\d(\/\d\d)?$/.test(str(s.temporada))?str(s.temporada):HOY.slice(0,4)},k=s.indumentaria&&it(s.indumentaria);if(k)o.k=k;o.z=arr(s.camiseta).map(x=>x&&it(x,ZID(x.zona))).filter(Boolean).slice(0,16);o.l=arr(s.libres).filter(x=>x&&str(x.zona)).map(x=>({z:ZID(x.zona),o:T(x.nota,180),...(U(x.fuente)?{u:U(x.fuente)}:{})})).slice(0,6);
  const c=s.comercial;if(c&&slug(c.nombre).includes('-')&&str(c.cargo))o.com={n:T(c.nombre,70),r:T(c.cargo,90),...(U(c.fuente)?{u:U(c.fuente)}:{})};o.nw=arr(s.noticias).filter(x=>x&&str(x.titulo)&&web(x.url)).slice(0,6).map(x=>({f:DMA(x.fecha),t:T(x.titulo,140),u:web(x.url)}));o.q=L(s.dudas,5,300);f.sponsors=o}
 return f}
function revisar(){const car=path.resolve(String(A.revisar)),out=path.join(car,'db'),G=docs(A.gente),S=docs(A.sponsors),man=[],solo=A.clubes&&A.clubes!==true?new Set(String(A.clubes).split(',')):null;if(!fs.existsSync(car))die('no existe la carpeta '+car);fs.mkdirSync(out,{recursive:true});let n=0,np=0,nh=0;
 for(const f of fs.readdirSync(car).filter(x=>/^[a-z]{2}-[a-z0-9]+\.json$/.test(x)&&(!solo||solo.has(x.slice(0,-5)))).sort()){const id=f.slice(0,-5),av=[];let j;try{j=JSON.parse(fs.readFileSync(path.join(car,f),'utf8'))}catch(e){console.log(`${id}: JSON inválido (${e.message}). Corregilo.`);continue}if(j.id!==id){console.log(`${id}: el campo "id" no coincide. Corregilo.`);continue}
  const F=ficha(j,av),at=Date.now(),put=(col,d,o)=>{const p=path.join(out,`${col}_${id}.json`);fs.writeFileSync(p,JSON.stringify({id,at,by:'investigacion',data:d}));man.push({op:'set',path:`${col}/${id}`,file_path:p,...(o[id]&&o[id].version?{ifVersion:o[id].version}:{})})};
  /* las personas de la ficha anterior que no se tocaron se conservan */
  /* si no salió nada, la ficha se guarda igual, vacía: así el club cuenta como investigado y no vuelve a salir en la próxima corrida */
  if(Array.isArray(j.personas)){const ks=new Set(F.personas.map(p=>p.k)),old=arr(((G[id]||{data:{}}).data.data||{}).personas).filter(p=>p&&p.k&&!ks.has(p.k));put('gente',{personas:[...F.personas,...old].slice(0,8)},G);np+=F.personas.length}
  if(F.sponsors){const o=(S[id]||{data:{}}).data.data,va=x=>!(x&&(x.k||arr(x.z).length||arr(x.l).length));if(va(F.sponsors)&&!va(o)){F.sponsors={...o,z:arr(o.z),l:arr(o.l)};av.push('la camiseta vino vacía: queda la de la ficha anterior')}
   put('sponsors',F.sponsors,S);nh+=[F.sponsors.k,...F.sponsors.z].filter(x=>x&&x.h).length}n++;
  console.log(`${id}: ${F.personas.length} personas${Array.isArray(j.personas)?'':' (falta el campo «personas»)'}${F.sponsors?'':' (falta el campo «sponsors»)'}, ${F.sponsors?F.sponsors.z.length+(F.sponsors.k?1:0):0} contratos${av.length?`\n   - ${[...new Set(av)].join('\n   - ')}`:''}`)}
 fs.writeFileSync(path.join(out,'manifiesto.json'),JSON.stringify(man));console.log(`LISTO: ${n} clubes, ${np} personas, ${nh} vencimientos con fuente. Archivos para la base: ${path.join(out,'manifiesto.json')}`)}
if(A.revisar)revisar();else if(A.lista)await lista();else die('usá --lista o --revisar (ver la cabecera del archivo)');
