// Investigación de dirigentes y sponsors: arma la lista de trabajo y controla cada ficha antes de guardarla.
//
// 1) Próximos clubes para investigar, con lo que ya sabemos de cada uno y la forma exacta de la ficha:
//      node tools/fichas.mjs --config <archivo> [--gente <copia>] [--sponsors <copia>] [--estado <copia>] --lista 8 --carpeta <carpeta>
//    --config es la copia del documento config/app (trae el código que abre los datos). Las copias son las colecciones de la base, un documento por línea.
// 2) Control: lee los <id>.json de la carpeta, saca lo que no corresponde y deja en <carpeta>/db los documentos y manifiesto.json:
//      node tools/fichas.mjs --revisar <carpeta> [--clubes ar-boca,ar-river] [--gente <copia>] [--sponsors <copia>]
//    Con --clubes, solo esos: así una segunda tanda no vuelve a escribir lo que ya se guardó.
// 3) Contratos, sponsor por sponsor: --lista 6 --contratos 10 pone primero los contratos sin vencimiento de los clubes ya investigados, con las búsquedas armadas.
//    Mientras haya diez clubes por buscar no salen clubes nuevos; cuando quedan menos, el lugar que sobra es para ellos.
//    Se buscan por club y por marca («contrato boca cetrogar camiseta»); lo que sale va en {"id","contratos":[…]} y --revisar, con --config, lo suma a la ficha que ya está.
//    Cada vencimiento trae en "cita" la frase de la nota que lo dice: sirve para el control y no se guarda. Sin ella, la fecha no entra.
//
// Colecciones que alimenta:
//   gente/<club>    {id,at,by,data:{personas:[{n,k,at,data:{…}}],li:[{n,u,t,s,o,at}]}}      (data: la misma forma que limpiaG() en js/gente.js; li: su perfil de LinkedIn según el buscador, ver linkDe())
//   sponsors/<club> {id,at,by,data:{t,k:{…},z:[{z,n,r,d,h,p,v,o,x,u}],l:[{z,o,u}],com:{n,r,u},nw:[{f,t,u}],q:[],b,nb:[]}}   (ver js/sponsors.js; b: día en que se buscó marca por marca; nb: marcas que ese día quedaron sin buscar)
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {webcrypto as wc} from 'node:crypto';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),D=path.join(R,'data');
const A={};for(let i=2;i<process.argv.length;i++){const k=process.argv[i];if(k.startsWith('--')){const v=process.argv[i+1];if(v&&!v.startsWith('--')){A[k.slice(2)]=v;i++}else A[k.slice(2)]=true}}
const die=m=>{console.error('ERROR: '+m);process.exit(1)};
const arr=x=>Array.isArray(x)?x:[],str=x=>x==null||typeof x==='object'?'':String(x).trim();
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=n=>norm(String(n||'').replace(/\(.*?\)/g,' ')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
/* copia de una colección: {id:{version,data}} */
function docs(f){const o={};if(!f||f===true||!fs.existsSync(f))return o;for(const l of fs.readFileSync(f,'utf8').split('\n')){const i=l.indexOf('{');if(i<0)continue;let j;try{j=JSON.parse(l.slice(i))}catch(e){continue}if(j&&j.id&&j.data&&typeof j.data==='object')o[j.id]={version:j.version,data:j.data}}return o}
const plu=(n,a,b)=>`${n} ${n===1?a:b}`,DIA=864e5,HOY=new Date(Date.now()-3*36e5).toISOString().slice(0,10);

/* ---------- 1. lista de trabajo ---------- */
const ORDEN=['ar1','br1','uy1','cl1','py1','co1','mx1','es1','it1','pt1','gb1','fr1','de1','us1','nl1','be1','gr1','pe1','bo1','ve1','ar2','br2','cl2','uy2','co2','py2','ve2'];
const PRIM=['ar-boca','ar-river','ar-independiente','ar-racing','ar-sanlorenzo','ar-velez','py-olimpia','ar-estudiantes','ar-lanus','ar-talleres','ar-central','ar-newells','ar-belgrano','ar-huracan','ar-argentinos'];
const ZN={k:'indumentaria',f:'frente',f2:'frente secundario',l:'lateral',m:'mangas',e:'espalda',s:'short',d:'medias',x:'otro'};
export const RUBROS=['apuestas','banca y finanzas','seguros y salud','telecomunicaciones','viajes y transporte','autos y movilidad','alimentos y bebidas','comercio y consumo','construcción y materiales','tecnología','energía, industria y agro','gobierno y región','educación y ONG','medios y entretenimiento','empleo y servicios'];
const LINK=`- "linkedin": la usuaria abre ese enlace antes de la reunión, así que importa que sea la persona correcta. Buscalo con WebSearch en modo "standard", con allowed_domains ["linkedin.com"] y pocas palabras, como las escribe ella en Google: nombre apellido club linkedin. De a una persona: con dos nombres juntos el buscador suele no encontrar a ninguna. Si no sale, una vez más, con la empresa donde trabaja o trabajó, o solo con el nombre si es poco común. Hasta cuatro llamadas por club. Leé solo lo que devuelve el buscador, que es el título y la dirección: no abras ninguna dirección de linkedin.com ni una copia en otro sitio.
  "seguro": true solo si el resultado nombra al club, su cargo, o un trabajo o estudio que otra fuente le atribuye. Si coinciden nada más que el nombre completo y el país, false, con la duda en "nota". Si hay varios con ese nombre y nada los distingue, o no aparece, null. Si el resultado muestra otro trabajo actual, volvé a comprobar que siga en el club.
  Si es seguro, lo que dice el título va también al perfil: otra empresa, otro cargo o un estudio se suman a "profesion" (o a "recorrido", si es de un club), con el enlace en "fuentes" como «LinkedIn, según el buscador» y la fecha. Un trabajo distinto del actual puede ser el anterior o uno en paralelo: comprobalo con otra fuente y, si no se puede, decilo en "dudas". No copies contactos, publicaciones ni foto.`;
const CAMPOS=`- "hasta" solo si una nota que abriste dice cuándo termina o cuánto dura el contrato: esa nota va en "fuente" y la frase exacta, en "cita" (hasta 25 palabras, en su idioma). Sin "cita", la fecha no entra. "calculado": true cuando sale de sumar la duración al comienzo: «tres años desde enero de 2025» es 2027-12. Fin de temporada: diciembre en Sudamérica, junio en Europa. "reemplazo": la marca que ya firmó para después.
- "valor": el monto tal como lo publica la fuente, con moneda y período.
- Rubros: ${RUBROS.join(' · ')}.`;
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
   "x":"usuario de X si se presenta con su cargo"|null,
   "linkedin":{"url":"https://www.linkedin.com/in/…","titulo":"como aparece en el buscador: nombre y empresa","seguro":true|false,"nota":"de dónde sale la duda, en una frase"|null}|null,
   "fuentes":[{"titulo":"medio y fecha","url":"https://…"}]}],
 "salieron":["quien figuraba en la ficha anterior y ya no está en el club, según una fuente"],
 "sponsors":{"temporada":"2026 o 2026/27",
   "indumentaria":{"marca":string,"desde":"AAAA"|null,"hasta":"AAAA-MM-DD, AAAA-MM o AAAA"|null,"calculado":true|false,"valor":string|null,"nota":string|null,"reemplazo":string|null,"cita":"frase exacta de la nota que dice el plazo"|null,"fuente":{"titulo":string,"url":"https://…","fecha":"AAAA-MM-DD"}},
   "camiseta":[{"zona":"frente|frente secundario|lateral|mangas|espalda|short|medias|otro","marca":string,"rubro":"uno de la lista"|null,"desde":…,"hasta":…,"calculado":…,"valor":…,"nota":…,"reemplazo":…,"cita":…,"fuente":{…}}],
   "libres":[{"zona":string,"nota":"por qué está o quedaría libre","fuente":{…}}],
   "comercial":{"nombre":string,"cargo":string,"fuente":{…}}|null,
   "noticias":[{"fecha":"DD/MM/AAAA","titulo":string,"url":"https://…"}],"dudas":[string],"contratos_buscados":true|false,"sin_buscar":["marca que no buscaste por separado"]}}
- Listas de hasta 6 elementos (12 en fuentes y camiseta), frases cortas, español rioplatense. Lo que no encuentres va en null o []: no completes con suposiciones.
- Si de una persona dice TRAYECTORIA YA CARGADA, dejá "recorrido" y "profesion" vacíos: la app los completa con eso y con su fuente. Escribilos solo si encontraste algo nuevo, y en ese caso enteros.
- Si de un club no sale nada, escribí el archivo igual, con "personas" y las listas de "sponsors" vacías: así cuenta como investigado.
${LINK}
${CAMPOS}
- "contratos_buscados": true recién cuando buscaste, de a una (más abajo está cómo), la indumentaria, el frente, las mangas y la espalda. Si no, dejalo en false: esas marcas salen solas en la próxima corrida, antes que los clubes nuevos.`;
/* cómo se busca un contrato en cada país: [todos juntos, marca por marca, la liga entera]. Así lo escribe la usuaria en Google, y así aparece */
const BUS={es:[n=>`todos los sponsors que tiene ${n}, cuánto dinero le dejan y cuándo se vencen`,(n,m)=>`contrato ${n} ${m} camiseta`,(l,t)=>`camisetas de la ${l} ${t}: marcas, sponsors, cuánto pagan y hasta cuándo`],
 br:[n=>`patrocinadores do ${n}: quanto paga cada um e até quando vai o contrato`,(n,m)=>`contrato ${n} ${m} camisa patrocínio até`,(l,t)=>`patrocínios e fornecedores dos clubes do Brasileirão ${l} ${t}: valores e prazo dos contratos`],
 pt:[n=>`patrocinadores do ${n}: quanto paga cada um e até quando vai o contrato`,(n,m)=>`contrato ${n} ${m} camisola patrocínio até`,(l,t)=>`patrocínios das camisolas da ${l} ${t}: valores e duração dos contratos`],
 en:[n=>`all ${n} shirt sponsors, how much they pay and when each deal expires`,(n,m)=>`${n} ${m} shirt sponsor deal until worth per season`,(l,t)=>`${l} ${t} shirt sponsors and kit suppliers: value and contract length`],
 it:[n=>`tutti gli sponsor di maglia di ${n}: quanto pagano e quando scadono i contratti`,(n,m)=>`contratto ${n} ${m} sponsor maglia fino al`,(l,t)=>`sponsor di maglia e sponsor tecnici ${l} ${t}: valore e scadenza dei contratti`],
 fr:[n=>`sponsors maillot ${n}: combien ils paient et fin des contrats`,(n,m)=>`contrat ${n} ${m} sponsor maillot jusqu'en`,(l,t)=>`sponsors maillot et équipementiers ${l} ${t}: montants et fin des contrats`],
 de:[n=>`${n} Trikotsponsoren: wie viel sie zahlen und bis wann die Verträge laufen`,(n,m)=>`${n} ${m} Trikotsponsor Vertrag bis`,(l,t)=>`${l} ${t} Trikotsponsoren und Ausrüster: Summen und Vertragslaufzeiten`],
 nl:[n=>`${n} shirtsponsors: hoeveel betalen ze en tot wanneer lopen de contracten`,(n,m)=>`${n} ${m} shirtsponsor contract tot`,(l,t)=>`${l} ${t} shirtsponsors en kledingsponsors: bedragen en looptijd contracten`],
 el:[n=>`${n} χορηγοί φανέλας: ποσά και λήξη συμβολαίων`,(n,m)=>`${n} ${m} χορηγός φανέλα συμβόλαιο μέχρι`,(l,t)=>`Super League ${t} χορηγοί φανέλας: ποσά και διάρκεια συμβολαίων`]};
const LEN={BR:'br',PT:'pt',GB:'en',US:'en',IT:'it',FR:'fr',DE:'de',NL:'nl',BE:'nl',GR:'el'},busDe=c=>BUS[LEN[c.c]||'es'],nomDe=c=>/\(/.test(c.n)?str(c.fn)||c.n:c.n;
/* medios que suelen publicar los plazos y los montos */
const MEDIOS={AR:'El Economista, Marketing Registrado, El Cronista, iProfesional, Marca en Zona, Todo Sobre Camisetas y el diario de la ciudad',BR:'Máquina do Esporte, MKT Esportivo, Lance!, ge, InfoMoney, BNLData y Mantos do Futebol',UY:'El Observador, Ovación y Montevideo Portal',CL:'La Tercera, RedGol, Al Aire Libre y El Mercurio',PY:'ABC Color, Última Hora, D10 e Infonegocios',CO:'La República, Valora Analitik, El Colombiano y P&M',MX:'El Economista, Merca2.0, El Financiero y Expansión',PE:'Gestión, El Comercio, Depor y Mercado Negro',BO:'El Deber, La Razón, Los Tiempos y Diez',VE:'Líder, El Nacional y Banca y Negocios',ES:'2Playbook, Palco23, Marca, Expansión y el diario de la ciudad',IT:'Calcio e Finanza, Sporteconomy y La Gazzetta dello Sport',PT:'ECO, Jornal de Negócios, A Bola, Record y O Jogo',FR:'Sport Buzz Business, Sport Business Club, Sportune y Ecofoot',DE:'Sponsors.de, Kicker, Horizont y Sport Bild',GB:'SportsPro, SportBusiness, Insider Sport y The Athletic',US:'Sports Business Journal, SportsPro y Front Office Sports',NL:'Sponsorreport, SportNEXT, AD y Voetbal International',BE:'Het Laatste Nieuws, Het Nieuwsblad, Sporza y L’Echo',GR:'Gazzetta.gr, Sport24, SDNA y Marketing Week'};
const BUSCAR=`CÓMO BUSCAR LOS CONTRATOS, SPONSOR POR SPONSOR, siempre en modo "extended": en modo "standard" estas notas no aparecen.
  1) La liga entera, una vez para todos los clubes de esa liga: una nota que repase marcas, montos y plazos resuelve varios juntos.
  2) El club: suele haber una nota que repasa cada marca, cuánto paga y cuándo vence.
  3) Lo que siga sin fecha, DE A UNA MARCA y con pocas palabras, como en Google: «contrato boca cetrogar camiseta». Primero indumentaria y frente; después frente secundario, mangas y espalda; al final, short, medias y las chicas.
  El título casi nunca dice el plazo: ABRÍ LA NOTA CON LA QUE SE ANUNCIÓ EL ACUERDO, la del club, la de la marca o la de un medio de marketing deportivo. Ahí suele decir «por tres años», «por dos temporadas» o «hasta diciembre de 2027». Si no sale, una vez más con otra palabra: nuevo sponsor, renovó, main sponsor, hasta 2028. Camisetas de todo el mundo: Footy Headlines.
  Usá la nota más nueva. Si el plazo publicado ya venció y la marca sigue, buscá la renovación; si no está publicada, "hasta" va en null y se cuenta en "nota": «El contrato publicado iba hasta diciembre de 2025 y en 2026 seguía en la camiseta: la renovación no se publicó». Si dice «varios años» sin número, tampoco hay fecha.
  El resumen que arma un buscador no es una fuente, y un título solo tampoco: va la nota que lo dice. Si dos no coinciden, van las dos: la oficial o la más nueva en el dato y la otra en "nota" o en "dudas". No sirve un acuerdo que es solo del equipo femenino, de otro deporte, del estadio o de un jugador.`;
/* abre los datos publicados con el código de config/app; devuelve la función que lee cada archivo */
async function abrir(){let code='';if(A.config&&A.config!==true){const m=fs.readFileSync(A.config,'utf8').match(/"codigo"\s*:\s*"([A-Za-z0-9-]{8,})"/);if(m)code=m[1]}if(!code&&A.codigo)code=A.codigo;code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<8)die('falta --config');
 const V=JSON.parse(fs.readFileSync(path.join(D,'version.json'),'utf8')),km=await wc.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),bits=await wc.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(V.sal,'base64'),iterations:V.vueltas},km,256),key=await wc.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);
 return async k=>{const b=fs.readFileSync(path.join(D,k+'.bin'));return JSON.parse(zlib.gunzipSync(Buffer.from(await wc.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12)))))}}
async function lista(){const read=await abrir();
 const B=await read('base'),L=await read('live'),G=docs(A.gente),S=docs(A.sponsors),E=docs(A.estado),M=B.meta,spo=(M.spo||{c:{},u:[]});
 const est={...L.estado,...Object.fromEntries(Object.entries(E).map(([k,x])=>[k,x.data]))};
 const cl=B.clubs.filter(c=>!M.divs[c.dv].asc),rk=c=>{const p=PRIM.indexOf(c.id),o=ORDEN.indexOf(c.dv);return p>=0?p:100+(o<0?99:o)*100+(c.s26&&c.s26.pos||60)};
 const ult=c=>Math.min((G[c.id]&&+G[c.id].data.at)||0,(S[c.id]&&+S[c.id].data.at)||0);
 /* vuelve a la lista a los 75 días, o antes si vence un contrato en los próximos cuatro meses */
 const pronto=c=>{const d=(S[c.id]||{data:{}}).data.data||{};return [d.k,...arr(d.z)].some(x=>x&&x.h&&new Date((x.h+'-28-28').slice(0,10))-Date.now()<120*DIA)};
 const falta=cl.filter(c=>{const t=ult(c);return !t||Date.now()-t>(pronto(c)?30:75)*DIA}).sort((a,b)=>(ult(a)>0)-(ult(b)>0)||ult(a)-ult(b)||rk(a)-rk(b)),hechos=cl.filter(c=>ult(c)).length;
 const ct=ctFalta(cl,S,spo,rk),N=A.contratos&&A.contratos!==true?Math.max(1,+A.contratos||10):0,n0=Math.max(1,+A.lista||8),n=N?Math.round(n0*Math.max(0,1-ct.length/N)):n0;
 console.log(`AVANCE: ${hechos} de ${cl.length} clubes con ficha, faltan ${falta.length}. Contratos sin vencimiento por buscar: ${ct.reduce((a,x)=>a+x.l.length,0)}, en ${ct.length} clubes.`);if(!falta.length&&!ct.length){console.log('NADA PENDIENTE');return}
 if(N)console.log(`EN ESTA CORRIDA: ${ct.length?`primero los contratos de ${plu(Math.min(N,ct.length),'club ya investigado','clubes ya investigados')}`:'no quedan contratos por buscar'}${n?`${ct.length?'; después,':': van'} ${plu(Math.min(n,falta.length),'club nuevo','clubes nuevos')}`:'. Clubes nuevos, ninguno: los contratos van antes'}.`);
 const car=path.resolve(String(A.carpeta||'fichas')),sinLi=liFalta(cl,G,S,rk);fs.mkdirSync(car,{recursive:true});console.log(`CARPETA: ${car}\nHOY: ${HOY}\n`);console.log((n?FORMA+'\n':'')+BUSCAR+'\n');contratos(ct,N,car,M,!n);
 const li=sinLi.filter(x=>!falta.slice(0,n).includes(x.c)).slice(0,4);if(li.length)console.log(`## LINKEDIN PENDIENTE: ${sinLi.length} clubes ya investigados. Estos ${li.length} van ${ct.length&&N?'después de los contratos y ':''}antes que los clubes nuevos, con cinco llamadas como mucho
${n?'Con las reglas de "linkedin"':LINK.replace('- "linkedin": la','La')+'\n'}${n?'. ':''}No rehagas su ficha: escribí ${path.join(car,'<id>.json')} con esta forma y nada más: {"id":"<id>","linkedin":[{"nombre":"tal como figura acá abajo","url":"https://…"|null,"titulo":…,"seguro":…,"nota":…}]}. Quien no aparece va igual, con "url" null: así no vuelve a salir.
Guardalos juntos, en un solo control: --clubes ${li.map(x=>x.c.id).join(',')}
${li.map(x=>`- ${x.c.id} | ${x.c.n}: ${x.l.map(p=>`${p.n} (${p.q})`).join('; ')}`).join('\n')}\n`)
 for(const c of falta.slice(0,n)){const l=(L.clubs[c.id]||{}).data||{},p=(L.perfil[c.id]||{}).data||{},b=spo.c[c.id]||{},o=[],u=x=>spo.u[x.s]?` [${spo.u[x.s][0]}, ${spo.u[x.s][2]}]`:'',r=x=>`${x.n}${x.h?` hasta ${x.h}`:''}${x.v?`, ${x.v}`:''}${x.o?` (${x.o})`:''}`;
  o.push(`## ${c.id} | ${c.n} (${c.fn||c.n}), ${c.city}, ${M.countries[c.c].name} | ${M.divs[c.dv].name}`);const w=str((p.contacto||{}).web)||((B.enr.c[c.id]||{}).w||{}).web;if(w)o.push(`Sitio oficial: ${w}`);
  o.push(`Presidente: ${str(l.presidente)||str(c.pres)||'sin confirmar'}`,`Fútbol: ${str(l.director_deportivo)||str(c.mgr)||'sin confirmar'}`);if(str(p.quien_decide))o.push(`Quién decide los pases: ${str(p.quien_decide)}`);if(str(p.presidente_perfil))o.push(`Lo que sabemos del presidente: ${str(p.presidente_perfil)}`);
  const com=arr(l.comision).map(x=>x&&`${str(x.nombre)} (${str(x.cargo)})`).filter(Boolean).slice(0,10);if(com.length)o.push(`Autoridades: ${com.join('; ')}`);if(c.owner||c.legal)o.push(`Propiedad: ${[c.legal,c.owner].filter(Boolean).join('. ')}`);
  const pf=Object.values(est).filter(x=>x&&x.tipo==='gente'&&x.c===c.id&&Date.now()-x.at<60*DIA).map(x=>`${x.n} (${new Date(x.at).toISOString().slice(0,10)})`);if(pf.length)o.push(`YA TIENEN PERFIL, no los rehagas: ${pf.join('; ')}`);
  if(G[c.id])o.push(`Ficha anterior del ${new Date(+G[c.id].data.at).toISOString().slice(0,10)}: ${arr((G[c.id].data.data||{}).personas).map(x=>`${x.n}, ${str((x.data||{}).cargo)}`).join('; ')}. Revisá qué cambió.`);
  /* la trayectoria que ya está en la base: la app la suma sola a la ficha, así que no hace falta volver a buscarla */
  for(const x of arr((M.bio||{})[c.id])){const d=x.data||{};o.push(`TRAYECTORIA YA CARGADA de ${x.n} (${str(d.cargo)}${d.desde?`, desde ${str(d.desde)}`:''}): ${str(d.resumen)}${arr(d.dudas).length?` DUDA: ${arr(d.dudas).join(' ')}`:''} [${arr(d.fuentes).map(y=>str(y.titulo)).join('; ')}]`)}
  const prev=(S[c.id]||{data:{}}).data.data;if(prev)o.push(`Sponsors de la ficha anterior: ${[prev.k?`indumentaria ${r(prev.k)}`:'',...arr(prev.z).map(x=>`${ZN[x.z]} ${r(x)}`)].filter(Boolean).join(' · ')}`);
  o.push(`Camiseta según la base (${b.t||'sin temporada'}): ${[b.k?`indumentaria ${r(b.k)}${u(b.k)}`:'indumentaria sin datos',...arr(b.z).map(x=>`${ZN[x.z]} ${r(x)}`),...arr(b.l).map(x=>`${ZN[x.z]} LIBRE: ${x.o}`)].join(' · ')}`,`Sus contratos, todos juntos: «${busDe(c)[0](nomDe(c))}». De a una marca: «${busDe(c)[1](nomDe(c),'<marca>')}». Medios: ${MEDIOS[c.c]||'el sitio del club y la prensa local'}`,`Escribí: ${path.join(car,c.id+'.json')}\n`);console.log(o.join('\n'))}}
/* la misma marca, aunque una fuente la escriba más larga: igual que mIgual() en js/sponsors.js */
const mTok=n=>norm(n).replace(/\(.*?\)/g,' ').replace(/\.(sport|news|com|live|ar|pt)\b/g,' ').split(/[^a-z0-9]+/).filter(w=>w&&!/^(the|group|gruppe|grupo|online|banco|bank|de|del|la|el)$/.test(w));
const mIgual=(a,b)=>{const A=mTok(a),B=mTok(b);if(!A.length||!B.length)return norm(a)===norm(b);const [s,l]=A.length<=B.length?[A,B]:[B,A];return s.every(w=>l.includes(w))};
/* contratos sin vencimiento, tal como los ve la usuaria: los de la ficha y, de la base, los lugares que la ficha no trae (ver spoDe() en js/sponsors.js) */
function sinFecha(d,b){d=d||{};b=b||{};const z=arr(d.z),zs=new Set(z.map(x=>x.z)),k=d.k||b.k,con=[...arr(b.z),...(b.k?[{...b.k,z:'k'}]:[])].filter(y=>y.h);
 return [...(k?[{...k,z:'k'}]:[]),...z,...arr(b.z).filter(x=>!zs.has(x.z)&&!z.some(y=>mIgual(y.n,x.n)))].filter(x=>str(x.n)&&!x.h&&!con.some(y=>mIgual(y.n,x.n)&&(y.z===x.z||y.z==='x')))}
/* clubes ya investigados con contratos sin fecha que todavía no se buscaron marca por marca, o que se buscaron hace más de 60 días. De los ya buscados vuelven antes, al final de la cola, las marcas que quedaron sin buscar (nb) */
function ctFalta(cl,S,spo,rk){return cl.filter(c=>S[c.id]).map(c=>{const d=S[c.id].data.data||{};const l=sinFecha(d,spo.c[c.id]);return {c,d,l:Date.now()-(Date.parse(d.b)||0)>60*DIA?l:l.filter(x=>arr(d.nb).some(m=>norm(m)===norm(x.n)))}}).filter(x=>x.l.length).sort((a,b)=>!!a.d.b-!!b.d.b||rk(a.c)-rk(b.c))}
/* la temporada que se escribe en la búsqueda de la liga: el año, o «2026/27» donde se juega de agosto a mayo */
const tempDe=c=>/^(AR|BO|BR|CL|CO|PY|PE|UY|VE|US)$/.test(c.c)?+HOY.slice(5,7)<4?`${+HOY.slice(0,4)-1} y ${HOY.slice(0,4)}`:HOY.slice(0,4):+HOY.slice(5,7)>6?`${HOY.slice(0,4)}/${String(+HOY.slice(2,4)+1).padStart(2,'0')}`:`${+HOY.slice(0,4)-1}/${HOY.slice(2,4)}`;
function contratos(t,n,car,M,cam){const l=t.slice(0,n);if(!t.length){console.log('CONTRATOS SIN VENCIMIENTO: ya se buscaron todos.\n');return}
 console.log(`## CONTRATOS SIN VENCIMIENTO: ${t.reduce((a,x)=>a+x.l.length,0)} en ${t.length} clubes ya investigados.${l.length?` En esta corrida van estos ${l.length}, en este orden y con once llamadas por club como mucho, entre búsquedas y notas abiertas. Lo que sobra de uno pasa al siguiente.`:' Para verlos: --contratos 10.'}`);if(!l.length){console.log('');return}
 console.log(`No rehagas la ficha: escribí ${path.join(car,'<id>.json')} con esta forma y nada más (si el club también está en LINKEDIN PENDIENTE, en el mismo archivo):
{"id":"<id>","contratos":[{"zona":"indumentaria|frente|mangas|…","marca":"tal como figura acá abajo","rubro":…,"desde":…,"hasta":…,"calculado":…,"valor":…,"nota":…,"reemplazo":…,"cita":"frase exacta de la nota que dice el plazo o el monto","fuente":{…}}],
 "sin_buscar":["marca de la lista que no llegaste a buscar por separado, o que buscaste junto con otras"],
 "libres":[{"zona":…,"nota":"por qué está o quedaría libre","fuente":{…}}],"ya_no_estan":["marca que dejó la camiseta, según una fuente"],"noticias":[…],"dudas":["las que tiene y siguen valiendo, más las nuevas"]}
- En "contratos" va solo lo que encontraste, con su fuente: un vencimiento, un monto, una renovación, un plazo sin número o una marca nueva. Lo que no aparece queda como está.
- "dudas" reemplaza a la lista anterior. Las marcas de las que no salió nada van juntas en una sola, con el día en que las buscaste.
- "libres" solo si cambió algo, y entonces reemplaza a la lista anterior: van los que siguen y los nuevos, cada uno con su fuente. Que un contrato haya terminado no alcanza: tiene que decirlo una nota.
- "sin_buscar" es importante: de esas marcas la app no dice «lo buscamos y no está publicado», y vuelven a salir más adelante.
- Si no salió nada, "contratos" va vacío: el club cuenta como buscado. Si no llegaste a buscar sus marcas principales, no escribas el archivo: vuelve a salir en la próxima corrida.
- Guardalos con --config <archivo> --clubes <los que terminaste, separados por comas>${cam?'\n'+CAMPOS:''}`);
 const lg=[...new Map(l.map(x=>[x.c.dv,x.c])).values()];console.log(`Ligas de esta tanda: ${lg.map(c=>`«${busDe(c)[2](M.divs[c.dv].name+(LEN[c.c]?'':` de ${M.countries[c.c].name}`),tempDe(c))}»`).join('  ')}\nDónde suele salir: ${[...new Set(l.map(x=>x.c.c))].map(k=>`${M.countries[k].name}: el sitio del club, ${MEDIOS[k]||'la prensa local'}`).join('. ')}.`);
 for(const {c,d,l:p} of l)console.log(`- ${c.id} | ${nomDe(c)}, ${M.countries[c.c].name}: ${p.map(x=>`${ZN[x.z]||x.z} ${x.n}${x.r?` (${x.r})`:''}${x.d?`, desde ${x.d}`:''}${x.v?`, ${x.v}`:''}`).join(' · ')}
  2) «${busDe(c)[0](nomDe(c))}»  3) «${busDe(c)[1](nomDe(c),'<marca>')}»${arr(d.l).length?`\n  Lugares libres que figuran: ${arr(d.l).map(x=>`${ZN[x.z]||x.z}: ${x.o}`).join(' | ')}`:''}${arr(d.q).length?`\n  Dudas que tiene: ${arr(d.q).join(' | ')}`:''}`);console.log('')}
/* a quién le falta el enlace: las personas de la ficha y quien lleva lo comercial */
function liFalta(cl,G,S,rk){return cl.filter(c=>G[c.id]).map(c=>{const d=G[c.id].data.data||{},ya=arr(d.li),com=((S[c.id]||{data:{}}).data.data||{}).com,l=arr(d.personas).map(p=>{const q=p.data||{},t=arr((q.profesion||{}).trabajo).map(x=>str(x.d)||str(x.que)).find(Boolean);return {n:str(q.nombre)||str(p.n),q:[str(q.cargo),t].filter(Boolean).join('; fuera del club: ')}});
 if(com&&str(com.n)&&!l.some(x=>misma(x.n,com.n)))l.push({n:str(com.n),q:str(com.r)});return {c,l:l.filter(x=>x.n&&!ya.some(y=>y&&misma(y.n,x.n)))}}).filter(x=>x.l.length).sort((a,b)=>rk(a.c)-rk(b.c))}

/* ---------- 2. control de las fichas ---------- */
/* la misma persona dentro de un club: «Juan Pérez» y «Juan Carlos Pérez» */
function tok(n){return slug(n).split('-').filter(w=>w.length>1&&!/^(de|del|la|las|los|da|do|dos|di|y|van|von)$/.test(w))}
function misma(a,b){const A=tok(a),B=tok(b);if(A.length<2||B.length<2)return !!A.length&&A.join()===B.join();const [s,l]=A.length<=B.length?[A,B]:[B,A];return s.every(w=>l.includes(w))}
function linkIn(u){const m=str(u).match(/^https:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([^/?#\s"'<>]{2,120})/i);if(!m)return '';let k=m[1];try{k=decodeURIComponent(k)}catch(e){}return `https://www.linkedin.com/in/${encodeURIComponent(k)}/`}
/* x: {url,titulo,seguro,nota} o null (se buscó y no apareció) */
function unLi(n,x,av){const o={n:T(n,70),at:HOY};if(!x||!str(x.url)){if(x&&str(x.nota))o.o=T(x.nota,200);return o}const u=linkIn(x.url);if(!u){av.push(`${o.n}: ese enlace de LinkedIn no es de un perfil; no se guarda`);return null}
 o.u=u;o.t=T(x.titulo,90);if(x.seguro===true)o.s=1;if(str(x.nota))o.o=T(x.nota,200);return o}
/* uno dudoso no pisa a uno seguro; y una búsqueda sin resultado saca a uno dudoso solo si explica por qué */
function sumaLi(old,nue){const l=[...arr(old)];for(const x of nue){const i=l.findIndex(y=>y&&misma(y.n,x.n));if(i<0)l.push(x);else if(x.s||!l[i].s&&(x.u||x.o||!l[i].u))l[i]=x}return l.slice(0,16)}
const sinDC=s=>str(s).replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'').replace(/\+?\d(?:[\s().-]?\d){9,}/g,'').replace(/\s{2,}/g,' ').trim(),T=(s,n)=>{s=sinDC(s);return s.length>n?s.slice(0,s.lastIndexOf(' ',n)).replace(/[,;:]$/,'')+'…':s},web=u=>typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u.trim())?u.trim():'';
/* vida privada, patrimonio y causas: esos renglones no se guardan */
const PRIV=/\b(espos[oa]|marido|novi[oa]|pareja|hij[oa]s? (de|menor|mayor)|sus hij[oa]s|padre de|madre de|casad[oa]|divorci|domicilio|vive en|patrimonio personal|fortuna|imputad[oa]|procesad[oa]|condenad[oa]|denunciad[oa]|detenid[oa]|prisi[oó]n|allanad|soborno|lavado de|estafa|fraude|corrupci[oó]n|delito|querella|causa (judicial|penal)|enfermedad|religi[oó]n|cat[oó]lic[oa] practicante|partido pol[ií]tico al que)\b/i;
const FE=s=>/^\d{4}(-\d{2}(-\d{2})?)?$/.test(str(s))?str(s):'',PR=h=>({4:'a',7:'m',10:'d'})[h.length];
const DMA=s=>{s=str(s);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.split('-').reverse().join('/'):/^\d{2}\/\d{2}\/\d{4}$/.test(s)?s:''};
const ZID=z=>{z=norm(z);return /secund|segund|terc|clavicul|pecho sup|hombro/.test(z)?'f2':/frente|pecho|principal/.test(z)?'f':/lateral|costado/.test(z)?'l':/manga/.test(z)?'m':/espalda/.test(z)?'e':/short|pantalon/.test(z)?'s':/media/.test(z)?'d':'x'};
const U=x=>x&&web(x.url)?[T(x.titulo,120)||new URL(web(x.url)).hostname,web(x.url),FE(x.fecha)||HOY]:null;
/* la frase que respalda la fecha: si no es calculada tiene que nombrar el año; si es calculada, una duración */
const DUR=/\d|\b(una?|uno|dos|tres|cuatro|cinco|seis|siete|ocho|diez|um|uma|dois|duas|três|quatro|sete|oito|dez|one|two|three|four|five|six|seven|ten|due|quattro|cinque|un|une|deux|trois|quatre|cinq|eine?[mnrs]?|zwei|drei|vier|fünf|een|één|twee|drie|vijf|próxim[ao]s?|next|nächsten?)\b[^.]{0,30}?(año|ano|temporada|mes|year|season|month|ann[oi]|stagion|\bans?\b|saison|jahr|jaar|seizoen)|\banual|bienal|trienal|triennal|quinquen|fin(al)? de (la |el )?(temporada|año)|(fim|final) d(a|o|e|esta|este) (temporada|ano)|\b(este|neste|deste) m[eê]s\b|\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|janeiro|fevereiro|março|maio|junho|julho|setembro|outubro|novembro|dezembro|january|february|march|april|june|july|august|september|october|november|december)\b|end of (the|this|next) (season|year)|fine (della )?stagione|fin de (la )?saison|saisonende|ende der saison|einde (van het )?seizoen|διετ|τριετ|τετραετ|πενταετ|δύο|τρία|τέσσερα|πέντε|ετή/i;
const citaMal=(h,calc,c)=>!c?'falta "cita", la frase de la nota que dice el plazo':calc?DUR.test(c)?'':`la frase no dice cuánto dura: «${c.slice(0,90)}»`:c.includes(h.slice(0,4))||new RegExp(`\\b\\d{2,4}\\s?[/-]\\s?${h.slice(2,4)}\\b`).test(c)?'':`la frase no nombra ${h.slice(0,4)}: «${c.slice(0,90)}». Si la fecha sale de sumar años, va "calculado": true`;
/* un contrato: {marca,rubro,desde,hasta,calculado,valor,nota,reemplazo,cita,fuente} */
function unCt(x,z,av){const n=T(x&&x.marca,60);if(!n||/^(sin |ningun|no tiene|vacante|libre)/i.test(n))return null;const o={...(z?{z}:{}),n},u=U(x.fuente),rb=RUBROS.find(r=>norm(r)===norm(x.rubro));if(z&&rb)o.r=rb;if(/^\d{4}/.test(str(x.desde)))o.d=str(x.desde).slice(0,4);const h=FE(x.hasta);
 const cm=h&&u?citaMal(h,x.calculado===true,str(x.cita)):'';if(h&&!u)av.push(`${n}: «hasta» sin fuente; se guarda sin fecha`);else if(cm)av.push(`${n}: ${cm}. Se guarda sin fecha`);else if(h){o.h=h;o.p=x.calculado===true?'c':PR(h)}if(str(x.valor))o.v=T(x.valor,80);if(str(x.nota))o.o=T(x.nota,180);if(str(x.reemplazo))o.x=T(x.reemplazo,120);if(u)o.u=u;return o}
const noti=l=>arr(l).filter(x=>x&&str(x.titulo)&&web(x.url)).slice(0,6).map(x=>({f:DMA(x.fecha),t:T(x.titulo,140),u:web(x.url)}));
const libreDe=(l,av)=>arr(l).filter(x=>x&&str(x.zona)).map(x=>{const u=U(x.fuente);if(!u&&av)av.push(`lugar libre, ${str(x.zona)}: falta la fuente`);return {z:ZID(x.zona),o:T(x.nota,180),...(u?{u}:{})}}).slice(0,6);
/* suma a la ficha de sponsors que ya está lo que apareció al buscar marca por marca; b deja dicho cuándo se buscó y nb, qué marcas quedaron sin buscar.
   Si la ficha trae un lugar, la app ya no muestra las marcas que la base (bs) tiene ahí: por eso, al sumar un lugar nuevo, entran todas */
function sumaCt(d0,j,av,bs,us){const d=JSON.parse(JSON.stringify(d0||{})),zs=new Set(arr(d.z).map(x=>x.z)),fue=arr(j.ya_no_estan).map(str).filter(Boolean),sale=x=>x&&fue.some(m=>mIgual(m,x.n)),r={h:0,v:0};d.z=arr(d.z).filter(x=>!sale(x));if(sale(d.k))delete d.k;
 for(const x of arr(j.contratos)){const k=/indument|tecnic|proveedor|^ropa/.test(norm(x&&x.zona)),y=unCt(x,k?'':ZID(x&&x.zona),av);if(!y)continue;if(!y.u){av.push(`${y.n}: falta la fuente; no se suma`);continue}
  let i=k?-1:d.z.findIndex(q=>mIgual(q.n,y.n)&&q.z===y.z);if(!k&&i<0)i=d.z.findIndex(q=>mIgual(q.n,y.n)&&q.z==='x');/* figuraba sin lugar: ahora lo tiene */
  const v=k?(d.k&&mIgual(d.k.n,y.n)?d.k:null):i<0?null:d.z[i],w={...(v||{}),...y};
  if(v&&y.h&&!y.o&&/no se public|no encontramos|sin publicar|no public/i.test(str(v.o)))delete w.o;if(v)w.n=v.n;if(k)d.k=w;else if(v)d.z[i]=w;else d.z.push(w);if(y.h&&!(v&&v.h===y.h))r.h++;if(y.v&&!(v&&v.v))r.v++;
  const dud=arr(d.q).find(q=>y.h&&/no (encontramos|se public)/i.test(q)&&norm(q).includes(norm(y.n)));if(dud&&!Array.isArray(j.dudas))av.push(`la duda «${T(dud,90)}» habla de ${y.n}, que ahora tiene fecha: mandá "dudas" con las que sigan valiendo`)}
 for(const x of arr(bs.z))if(str(x.n)&&!zs.has(x.z)&&d.z.some(y=>y.z===x.z)&&!d.z.some(y=>mIgual(y.n,x.n))&&!sale(x)){const {s:f,...y}=x;d.z.push({...y,...(us[f]?{u:us[f]}:{})})}
 for(const m of fue)if(arr(bs.z).some(x=>mIgual(m,x.n)&&!d.z.some(y=>y.z===x.z)))av.push(`${m}: ese lugar solo está en la base de la app y la marca va a seguir a la vista. Sumá la que la reemplazó`);
 d.z=d.z.slice(0,20);if(Array.isArray(j.libres))d.l=libreDe(j.libres,av);const nb=arr(j.sin_buscar).map(x=>T(x,60)).filter(Boolean).slice(0,20);if(nb.length)d.nb=nb;else delete d.nb;if(Array.isArray(j.dudas))d.q=j.dudas.map(q=>T(q,300)).filter(q=>q&&!PRIV.test(q)).slice(0,5);const nw=noti(j.noticias);if(nw.length)d.nw=[...nw,...arr(d.nw).filter(x=>!nw.some(y=>y.u===x.u))].slice(0,6);d.b=HOY;return {d,r}}
function ficha(j,av){const f={},L=(l,k=6,n=260)=>arr(l).map(x=>T(x,n)).filter(x=>{if(x&&PRIV.test(x)){av.push('se quitó un renglón de vida privada o judicial');return false}return x}).slice(0,k),tx=(s,n)=>{s=T(s,n);if(PRIV.test(s)){const o=s.split(/(?<=\.)\s+/).filter(x=>!PRIV.test(x)).join(' ');av.push('se quitó una oración de vida privada o judicial');return o}return s};
 f.li=[];for(const x of arr(j.linkedin))if(x&&slug(x.nombre).includes('-')){const y=unLi(x.nombre,x,av);if(y)f.li.push(y)}
 f.personas=arr(j.personas).map(p=>{const P=p.profesion&&typeof p.profesion==='object'?p.profesion:{},src=arr(p.fuentes).filter(x=>x&&web(x.url)).slice(0,14).map(x=>({titulo:T(x.titulo,120)||new URL(web(x.url)).hostname,url:web(x.url)}));const n=T(p.nombre,70);
  if(slug(n).split('-').length<2){av.push(`persona sin nombre y apellido: ${n||'(vacía)'}`);return null}if(!str(p.cargo)||src.length<2){av.push(`${n}: necesita cargo y al menos dos fuentes; no se guarda`);return null}if(!str(p.confirmado))av.push(`${n}: falta «confirmado»`);if('linkedin' in p){const y=unLi(n,p.linkedin,av);if(y)f.li.push(y)}else av.push(`${n}: falta «linkedin» (null si lo buscaste y no apareció)`);
  return {n,k:slug(n),at:Date.now(),data:{nombre:n,corto:T(p.corto,60),cargo:T(p.cargo,90),desde:T(p.desde,40),confirmado:p.confirmado===true?'Sí':T(p.confirmado,140),resumen:tx(p.resumen,460),decide:tx(p.decide,300),tareas:L(p.tareas),recorrido:arr(p.recorrido).filter(x=>x&&str(x.cargo)&&!PRIV.test(str(x.cargo)+' '+str(x.detalle))).slice(0,10).map(x=>({p:T(x.periodo||x.p,40),cargo:T(x.cargo,110),d:T(x.detalle||x.d,220)})),
   profesion:{resumen:tx(P.resumen,320),trabajo:arr(P.trabajo).filter(x=>x&&str(x.que)).slice(0,8).map(x=>({p:T(x.periodo||x.p,40),que:T(x.que,120),d:T(x.donde||x.d,120)})),formacion:L(P.formacion,5,160)},
   gestiones:arr(p.gestiones).filter(x=>x&&str(x.titulo)&&!PRIV.test(str(x.titulo)+' '+str(x.detalle))).slice(0,10).map(x=>({fecha:DMA(x.fecha)||T(x.fecha,10),titulo:T(x.titulo,120),detalle:T(x.detalle,260),url:web(x.url)})),
   negocia:L(p.negocia,6,300),declaraciones:L(p.declaraciones,5,300),lectura:L(p.lectura,5),reunion:L(p.reunion,5),dudas:L(p.dudas,5,340),x:/^\w{2,20}$/.test(str(p.x))?str(p.x):'',fuentes:src}}}).filter(Boolean).slice(0,5);
 const s=j.sponsors&&typeof j.sponsors==='object'?j.sponsors:null;if(s){const it=(x,z)=>unCt(x,z,av);
  const o={t:/^20\d\d(\/\d\d)?$/.test(str(s.temporada))?str(s.temporada):HOY.slice(0,4)},k=s.indumentaria&&it(s.indumentaria);if(k)o.k=k;o.z=arr(s.camiseta).map(x=>x&&it(x,ZID(x.zona))).filter(Boolean).slice(0,16);o.l=libreDe(s.libres);
  const c=s.comercial;if(c&&slug(c.nombre).includes('-')&&str(c.cargo))o.com={n:T(c.nombre,70),r:T(c.cargo,90),...(U(c.fuente)?{u:U(c.fuente)}:{})};o.nw=noti(s.noticias);o.q=L(s.dudas,5,300);if(s.contratos_buscados===true){o.b=HOY;const nb=arr(s.sin_buscar).map(x=>T(x,60)).filter(Boolean).slice(0,20);if(nb.length)o.nb=nb}else{const m=[o.k,...o.z].filter(x=>x&&!x.h).map(x=>x.n);if(m.length)av.push(`sin vencimiento y sin buscar marca por marca: ${m.join(', ')}. Buscalos y poné "contratos_buscados": true`)}f.sponsors=o}
 return f}
async function revisar(){const car=path.resolve(String(A.revisar)),out=path.join(car,'db'),G=docs(A.gente),S=docs(A.sponsors),man=[],solo=A.clubes&&A.clubes!==true?new Set(String(A.clubes).split(',')):null;if(!fs.existsSync(car))die('no existe la carpeta '+car);fs.mkdirSync(out,{recursive:true});let n=0,np=0,nh=0,nl=0,spo=null;
 for(const f of fs.readdirSync(car).filter(x=>/^[a-z]{2}-[a-z0-9]+\.json$/.test(x)&&(!solo||solo.has(x.slice(0,-5)))).sort()){const id=f.slice(0,-5),av=[];let j;try{j=JSON.parse(fs.readFileSync(path.join(car,f),'utf8'))}catch(e){console.log(`${id}: JSON inválido (${e.message}). Corregilo.`);continue}if(j.id!==id){console.log(`${id}: el campo "id" no coincide. Corregilo.`);continue}
  const F=ficha(j,av),at=Date.now(),put=(col,d,o,t=at)=>{const p=path.join(out,`${col}_${id}.json`);fs.writeFileSync(p,JSON.stringify({id,at:t,by:'investigacion',data:d}));man.push({op:'set',path:`${col}/${id}`,file_path:p,...(o[id]&&o[id].version?{ifVersion:o[id].version}:{})})};
  /* solo contratos de un club ya investigado: se suman a su ficha de sponsors y lo demás queda como está */
  if(Array.isArray(j.contratos)&&!F.sponsors){const g=S[id];if(!g){console.log(`${id}: todavía no tiene ficha; los contratos van en "sponsors". Corregilo.`);continue}if(!spo)spo=(await (await abrir())('base')).meta.spo||{c:{},u:[]};const c=sumaCt(g.data.data,j,av,spo.c[id]||{},spo.u);put('sponsors',c.d,S);nh+=c.r.h;n++;
   console.log(`${id}: ${c.r.h} vencimientos y ${c.r.v} montos nuevos; en la ficha quedan ${[c.d.k,...c.d.z].filter(x=>x&&!x.h).length} sin fecha${av.length?`\n   - ${[...new Set(av)].join('\n   - ')}`:''}`);if(!F.li.length&&!Array.isArray(j.personas))continue;n--;av.length=0}
  /* las personas de la ficha anterior que no se tocaron se conservan */
  /* si no salió nada, la ficha se guarda igual, vacía: así el club cuenta como investigado y no vuelve a salir en la próxima corrida */
  if(Array.isArray(j.personas)){const ks=new Set(F.personas.map(p=>p.k)),D0=(G[id]||{data:{}}).data.data||{},fue=arr(j.salieron).map(str).filter(Boolean),queda=p=>p&&!fue.some(n=>misma(n,p.n)),old=arr(D0.personas).filter(p=>queda(p)&&p.k&&!ks.has(p.k)&&!F.personas.some(q=>misma(q.n,p.n))),li=sumaLi(arr(D0.li).filter(queda),F.li);put('gente',{personas:[...F.personas,...old].slice(0,8),...(li.length?{li}:{})},G);np+=F.personas.length}
  /* solo el enlace de LinkedIn de un club ya investigado: el resto de la ficha, y su fecha, quedan como están */
  else if(F.li.length){const g=G[id];if(!g){console.log(`${id}: todavía no tiene ficha; el enlace de LinkedIn va dentro de cada persona. Corregilo.`);continue}put('gente',{...g.data.data,li:sumaLi(g.data.data.li,F.li)},G,+g.data.at);n++;nl+=F.li.filter(x=>x.u).length;console.log(`${id}: LinkedIn de ${F.li.length} (${F.li.filter(x=>x.s).length} seguros, ${F.li.filter(x=>x.u&&!x.s).length} por confirmar)${av.length?`\n   - ${[...new Set(av)].join('\n   - ')}`:''}`);if(!F.sponsors)continue}
  if(F.sponsors){const o=(S[id]||{data:{}}).data.data,va=x=>!(x&&(x.k||arr(x.z).length||arr(x.l).length));if(va(F.sponsors)&&!va(o)){F.sponsors={...o,z:arr(o.z),l:arr(o.l)};av.push('la camiseta vino vacía: queda la de la ficha anterior')}
   put('sponsors',F.sponsors,S);nh+=[F.sponsors.k,...F.sponsors.z].filter(x=>x&&x.h).length}n++;if(Array.isArray(j.personas))nl+=F.li.filter(x=>x.u).length;
  console.log(`${id}: ${F.personas.length} personas${Array.isArray(j.personas)?'':' (falta el campo «personas»)'}${F.sponsors?'':' (falta el campo «sponsors»)'}, ${F.sponsors?F.sponsors.z.length+(F.sponsors.k?1:0):0} contratos${av.length?`\n   - ${[...new Set(av)].join('\n   - ')}`:''}`)}
 fs.writeFileSync(path.join(out,'manifiesto.json'),JSON.stringify(man));console.log(`LISTO: ${plu(n,'club','clubes')}, ${plu(np,'persona','personas')}, ${nh} vencimientos con fuente, ${nl} enlaces de LinkedIn. Archivos para la base: ${path.join(out,'manifiesto.json')}`)}
if(A.revisar)await revisar();else if(A.lista)await lista();else die('usá --lista o --revisar (ver la cabecera del archivo)');
