// Prepara los datos de la app: valida, comprime y cifra. Escribe data/*.bin y data/version.json.
//
// Actualización semanal (lo que hace la tarea programada):
//   node tools/publicar.mjs --config <archivo> --clubs <archivo> --perfil <archivo> --estado <archivo> [--gente <archivo>] [--sponsors <archivo>]
//     Los archivos son las copias de las colecciones de la base (un documento JSON por línea).
//     --config es la copia del documento config/app, que trae el código de acceso.
//     Con --ligas, además, trae de ESPN y Wikipedia las tablas, las rachas y los próximos partidos de las ligas en curso (tools/ligas.mjs).
//     Con --guardar <archivo>, deja ahí ese resultado para la base del artifact (documento estado/asc).
// Solo dirigentes y sponsors investigados (colecciones gente y sponsors; cada país va en su archivo data/g-<país>.bin):
//   node tools/publicar.mjs --config <archivo> --gente <archivo> --sponsors <archivo>
// Solo instituciones: federaciones, fondos y licencias (documento estado/inst de la base del artifact; la forma está arriba de js/inst.js):
//   node tools/publicar.mjs --config <archivo> --inst <archivo>
// Solo las ligas, sin tocar lo demás:
//   node tools/publicar.mjs --config <archivo> --ligas
// Base (solo cuando cambian clubes, tablas o planteles):
//   node tools/publicar.mjs --codigo XXXXX-XXXXX --base base.json
// Revisar lo publicado:
//   node tools/publicar.mjs --config <archivo> --ver
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {webcrypto as wc,randomBytes,createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),D=path.join(R,'data');
const A={};for(let i=2;i<process.argv.length;i++){const k=process.argv[i];if(k.startsWith('--')){const v=process.argv[i+1];if(v&&!v.startsWith('--')){A[k.slice(2)]=v;i++}else A[k.slice(2)]=true}}
const die=m=>{console.error('ERROR: '+m);process.exit(1)};
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
/* lee una copia exportada: cada documento viene en una línea con {id, data, …} */
function docs(file){const o={};let bad=0;for(const line of fs.readFileSync(file,'utf8').split('\n')){const i=line.indexOf('{');if(i<0)continue;let j;try{j=JSON.parse(line.slice(i))}catch(e){bad++;continue}
  if(j&&Array.isArray(j.documents)){for(const x of j.documents)if(x&&x.id&&x.data)o[x.id]=x.data;continue}
  if(j&&j.id&&j.data&&typeof j.data==='object'&&!j.count)o[j.id]=j.data}
 if(!Object.keys(o).length)die(`no encontré documentos en ${file}${bad?` (${bad} líneas ilegibles)`:''}`);return o}
let code=norm(A.codigo);
if(!code&&A.config){const t=fs.readFileSync(A.config,'utf8');const m=t.match(/"codigo"\s*:\s*"([A-Za-z0-9-]{8,})"/);if(m)code=norm(m[1])}
if(code.length<8)die('falta el código de acceso (--config o --codigo)');
const VF=path.join(D,'version.json');let V=fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF,'utf8')):null;
if(!V)V={sal:randomBytes(16).toString('base64'),vueltas:600000};
const km=await wc.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
const bits=await wc.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(V.sal,'base64'),iterations:V.vueltas},km,256);
const key=await wc.subtle.importKey('raw',bits,'AES-GCM',false,['encrypt','decrypt']);
const enc=async b=>{const iv=randomBytes(12);return Buffer.concat([iv,Buffer.from(await wc.subtle.encrypt({name:'AES-GCM',iv},key,b))])};
const dec=async b=>Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12)));
const read=async k=>JSON.parse(zlib.gunzipSync(await dec(fs.readFileSync(path.join(D,k+'.bin')))));
if(V.prueba){try{await dec(Buffer.from(V.prueba,'base64'))}catch(e){die('el código no abre los datos publicados')}}else V.prueba=(await enc(Buffer.from('ok'))).toString('base64');
const write=async(k,obj,at,o=V,q=k)=>{const raw=Buffer.from(JSON.stringify(obj)),h=createHash('sha256').update(raw).digest('hex').slice(0,12);if(o[q]&&o[q].v===h){console.log(`${k}: sin cambios`);return false}
 const b=await enc(zlib.gzipSync(raw,{level:9}));fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(D,k+'.bin'),b);o[q]={v:h,at,kb:Math.round(b.length/1024)};console.log(`${k}: ${Math.round(raw.length/1024)} KB, publicado ${o[q].kb} KB`);return true};
if(A.ver){const b=await read('base'),l=await read('live');console.log(JSON.stringify({version:V,clubes:b.clubs.length,actualidad:Object.keys(l.clubs).length,perfiles:Object.keys(l.perfil).length,estado:Object.keys(l.estado),sponsors:Object.keys(l.sponsors||{}).length,dirigentes:V.g||{}},null,1));process.exit(0)}
let ch=false;
/* ligas en curso: si algo no se puede leer, queda lo de la vez anterior */
let asc=null,antes=null;if(V.live){try{antes=await read('live')}catch(e){}}
const ascAnt=(antes&&antes.estado&&antes.estado.asc)||null;
if(A.ligas){try{const {ligas}=await import('./ligas.mjs');const r=await ligas(A.base?JSON.parse(fs.readFileSync(A.base,'utf8')):await read('base'),ascAnt||{});if(r.sirve){asc=r.asc;if(typeof A.guardar==='string')fs.writeFileSync(A.guardar,JSON.stringify({grupo:'asc',titulo:'Ligas en curso',...asc}))}console.log(r.error?`ligas: ${r.error}`:r.sirve?r.resumen:`${r.resumen}; queda lo anterior`)}catch(e){console.log('ligas: no se pudieron leer, queda lo anterior. '+e.message)}}
/* instituciones: una copia con menos federaciones no pisa la publicada, y entre dos gana la más nueva */
const instAnt=(antes&&antes.estado&&antes.estado.inst)||null;let inst=null;
if(A.inst){let d=JSON.parse(fs.readFileSync(A.inst,'utf8'));if(d&&d.data&&d.data.c)d=d.data;const n=Object.keys((d&&d.c)||{}).length,m=Object.keys((instAnt||{}).c||{}).length;if(!n||!Number.isFinite(+d.at)||!Array.isArray(d.prog))die('el archivo de instituciones está incompleto');if(n<m)die(`llegaron ${n} federaciones y ya había ${m}: no publico`);inst=d;console.log(`instituciones: ${n} federaciones, ${d.prog.length} fondos y cursos`)}
if(A.base){const b=JSON.parse(fs.readFileSync(A.base,'utf8'));if(!Array.isArray(b.clubs)||b.clubs.length<200||!b.meta||!b.enr)die('la base está incompleta');ch=await write('base',b,new Date(Date.now()-3*36e5).toISOString().slice(0,10))||ch}
/* dirigentes y sponsors investigados: un archivo por país para los perfiles; los sponsors van con lo que cambia todos los días */
const fichaOK=(k,d)=>/^[a-z]{2}-[a-z0-9]+$/.test(k)&&d&&Number.isFinite(+d.at)&&d.data&&typeof d.data==='object';
const orden=o=>Object.fromEntries(Object.entries(o).sort((a,b)=>a[0]<b[0]?-1:1));
let spo=(antes&&antes.sponsors)||{};
if(A.sponsors){const o={};for(const [k,d] of Object.entries(docs(A.sponsors)))if(fichaOK(k,d))o[k]={at:+d.at,data:d.data};if(Object.keys(o).length<Object.keys(spo).length)die('llegaron menos fichas de sponsors que las publicadas: no publico');spo=orden(o)}
if(A.gente){const g={};for(const [k,d] of Object.entries(docs(A.gente)))if(fichaOK(k,d))(g[k.slice(0,2)]=g[k.slice(0,2)]||{})[k]={at:+d.at,data:d.data};V.g=V.g||{};for(const cc of Object.keys(V.g))if(!g[cc])die(`faltan las fichas de ${cc}: no publico`);
 let n=0;for(const cc of Object.keys(g).sort()){if(V.g[cc]){const prev=await read('g-'+cc);if(Object.keys(g[cc]).length<Object.keys(prev).length)die(`llegaron menos fichas de ${cc} que las publicadas: no publico`)}n+=Object.keys(g[cc]).length;ch=await write('g-'+cc,orden(g[cc]),Math.max(...Object.values(g[cc]).map(x=>x.at)),V.g,cc)||ch}console.log(`fichas de dirigentes: ${n} clubes`)}
if(A.clubs){const C=docs(A.clubs),P=A.perfil?docs(A.perfil):{},E=A.estado?docs(A.estado):{};
 const ok=o=>o&&typeof o==='object'&&Number.isFinite(+o.at)&&o.data&&typeof o.data==='object'&&!Array.isArray(o.data);
 const clubs={},perfil={};for(const [k,d] of Object.entries(C))if(/^[a-z]{2}-[a-z0-9]+$/.test(k)&&ok(d))clubs[k]={at:+d.at,by:String(d.by||'semanal'),data:d.data,...(Array.isArray(d.src)&&d.src.length?{src:d.src}:{})};
 for(const [k,d] of Object.entries(P))if(/^[a-z]{2}-[a-z0-9]+$/.test(k)&&ok(d))perfil[k]={at:+d.at,by:String(d.by||'semanal'),data:d.data};
 const estado={};for(const [k,d] of Object.entries(E))if(/^[a-z0-9]{2,8}$/.test(k))estado[k]=d;
 const prev=antes;
 const n=Object.keys(clubs).length;if(n<200)die(`solo llegaron ${n} clubes: no publico para no perder datos`);if(prev&&n<Object.keys(prev.clubs).length)die(`llegaron ${n} clubes y ya había ${Object.keys(prev.clubs).length}: no publico`);
 if(prev&&Object.keys(perfil).length<Object.keys(prev.perfil||{}).length)die('llegaron menos perfiles que los publicados: no publico');
 if(prev&&!Object.keys(estado).length)Object.assign(estado,prev.estado);
 if(asc||ascAnt)estado.asc=asc||ascAnt;
 if(inst)estado.inst=inst;else if(instAnt&&!((estado.inst||{}).c&&+estado.inst.at>=+instAnt.at))estado.inst=instAnt;
 const sort=o=>Object.fromEntries(Object.entries(o).sort((a,b)=>a[0]<b[0]?-1:1));
 ch=await write('live',{clubs:sort(clubs),perfil:sort(perfil),estado:sort(estado),...(Object.keys(spo).length?{sponsors:spo}:{})},Math.max(...Object.values(clubs).map(x=>x.at)))||ch;console.log(`clubes ${n}, perfiles ${Object.keys(perfil).length}, estado ${Object.keys(estado).join(' ')}`)}
else if(antes&&(asc||inst||A.sponsors)){if(asc)antes.estado={...antes.estado,asc};if(inst)antes.estado={...antes.estado,inst};if(Object.keys(spo).length)antes.sponsors=spo;ch=await write('live',antes,V.live.at)||ch}
fs.writeFileSync(VF,JSON.stringify(V,null,1)+'\n');console.log(ch?'LISTO: hay datos nuevos para subir':'LISTO: no había cambios');
