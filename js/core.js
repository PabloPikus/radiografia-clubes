'use strict';
/* Club360 · piezas básicas: estado, formato, colores, insignias, banderas e íconos.
   Todo dato que viene de afuera pasa por esc() antes de entrar en el HTML. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const arr=x=>Array.isArray(x)?x:[];
const str=x=>x==null||typeof x==='object'?'':String(x).trim();
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DESK=matchMedia('(min-width: 1000px)');
/* países que están en la app: se llena con la base, en el orden en que vienen */
const CC=[];
/* regiones: latitud, longitud y altura de la cámara en la computadora y en el celular */
const REG=[{k:'sa',t:'Sudamérica',pov:[-14,-60,2.05,2.35]},{k:'eu',t:'Europa',pov:[46,7,.62,.54]},{k:'na',t:'Norteamérica',pov:[32,-98,.95,.72]}];
const regOf=cc=>(S.meta.countries[cc]||{}).reg||'sa';
const isReg=k=>REG.some(r=>r.k===k);
/* filtros por país o por región: '' es todo, 'eu' una región y 'ES' un país */
const okCC=(sel,cc)=>!sel||sel===cc||(isReg(sel)&&!isReg(cc)&&regOf(cc)===sel);
/* de dónde salen los datos: 'pwa' (app instalable, datos con código), 'claude' (artifact), 'archivo' (un solo archivo) */
const MODE=(document.querySelector('meta[name=rc-modo]')||{}).content||'claude';
const PWA=MODE==='pwa';
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
if(IOS&&STANDALONE)document.documentElement.classList.add('inst');
const S={noSrv:[],foco:'pas',clubs:[],by:{},meta:null,enr:{c:{}},live:{},perfil:{},estado:{},spo:{},gente:{},liveAt:0,rev:1,
 favs:new Set(),seg:[],auto:false,salto:'',P:{notes:[],contacts:[],meets:[],props:[]},
 uid:null,db:null,sample:null,canSearch:false,tts:null,speaking:false,G:null,selC:null,hov:null,prefRef:null,
 view:{k:'home'},reg:'sa',lab:[],busy:{},err:{},brief:{},ask:{},drafts:{},gq:'',gAll:'',gc:''};
const LS={get(k,d){try{const v=localStorage.getItem('rc.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem('rc.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('rc.'+k)}catch(e){}}};

/* ---------- texto, números y fechas ---------- */
const nf=new Intl.NumberFormat('es-AR');
const fmt=n=>n==null?'':nf.format(n);
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const pad2=n=>String(n).padStart(2,'0');
const isoOf=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const todayISO=()=>isoOf(new Date());
const todayStr=()=>{const d=new Date();return `${d.getDate()} de ${MESL[d.getMonth()]} de ${d.getFullYear()}`};
const dparts=iso=>{const [y,m,d]=iso.split('-').map(Number);return {d:d||'',m:MES[(m||1)-1],y,ml:MESL[(m||1)-1]}};
const dmy=t=>{const d=new Date(t);return isNaN(d)?'':`${pad2(d.getDate())}/${pad2(d.getMonth()+1)}/${d.getFullYear()}`};
const isoToDmy=s=>{const p=String(s||'').split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:p.length===2&&p[0].length===4&&+p[1]>0&&+p[1]<13?`${p[1]}/${p[0]}`:String(s||'')};
/* "DD/MM/AAAA" → "AAAA-MM-DD"; si no es una fecha, '' */
const dmyToIso=s=>{const m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?`${m[3]}-${pad2(m[2])}-${pad2(m[1])}`:''};
const daysTo=iso=>{const [y,m,d]=iso.split('-').map(Number);const a=new Date();a.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d||1)-a)/864e5)};
const ago=t=>{const s=(Date.now()-t)/1000;if(s<90)return 'recién';const m=s/60;if(m<60)return `hace ${Math.round(m)} min`;const h=m/60;if(h<24)return `hace ${Math.round(h)} h`;const d=Math.floor(h/24);return d<2?'ayer':`hace ${d} días`};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const plural=(n,a,b)=>`${fmt(n)} ${n===1?a:b}`;
const cap1=s=>s?s.charAt(0).toUpperCase()+s.slice(1):'';
const httpsOnly=u=>typeof u==='string'&&/^https:\/\//i.test(u.trim());
const webOnly=u=>typeof u==='string'&&/^https?:\/\/[^\s"'<>]+$/i.test(u.trim());
/* separa el dato principal de su explicación: "Nombre (asumió el…). Más texto." → ["Nombre","Asumió el… Más texto."] */
function lead(s){s=str(s);if(!s)return ['',''];
 const t=s.replace(/^((?:Dr|Dra|Ing|Lic|Cr|Cdor|Arq|Prof|Esc)\.)\s/,'$1\u00a0');
 const m=t.match(/^(.{2,80}?)(?=\s*\(|[.;:](?:\s|$)|,\s|\s+(?:tras|desde|hasta|con contrato|quien|que|según)\s)/);
 const a=(m?m[1]:t).replace(/\u00a0/g,' ').trim();let r=t.slice((m?m[1]:t).length).replace(/\u00a0/g,' ').trim();
 if(r.startsWith('(')){let d=0,i=0;for(;i<r.length;i++){if(r[i]==='(')d++;if(r[i]===')'&&!--d)break}const q=r.slice(i+1),p=q.match(/^\s*;\s*(.*)$/s);r=r.slice(1,i)+(p?'. '+cap1(p[1]):q.replace(/^\s*\.?\s*/,m0=>i<r.length-1&&/[.]/.test(m0)?'. ':' '))}
 r=r.replace(/^[.,;:]\s*/,'').trim();return [a,cap1(r)]}
/* corta en un límite de oración para que nada quede partido */
function brief1(s,n=170){s=str(s);if(s.length<=n)return s;const c=s.slice(0,n+1);const i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('; '));let o=i>n*.45?c.slice(0,i+1):c.slice(0,c.lastIndexOf(' '))+'…';
 /* si quedó un paréntesis abierto, corta antes */
 if((o.match(/\(/g)||[]).length>(o.match(/\)/g)||[]).length){const k=o.lastIndexOf('(');if(k>24)o=o.slice(0,k).trim().replace(/[,;:]$/,'')+'…'}return o.replace(/;$/,'.')}

/* ---------- color, insignias y banderas ---------- */
const rgb=h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)||0);
const lum=h=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};const [r,g,b]=rgb(h);return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const onInk=h=>lum(h)>.36?'#0A1119':'#FFFFFF';
const mix=(h,b='#080F18',t=.6)=>{const A=rgb(h),B=rgb(b);return `rgb(${A.map((v,i)=>Math.round(v*(1-t)+B[i]*t)).join(',')})`};
/* color de fondo del club: si el principal es blanco o negro, usa el otro */
function clubHue(c){const [a,b]=(c.pc||c.col);const flat=h=>{const [r,g,l]=rgb(h);return Math.max(r,g,l)-Math.min(r,g,l)<28};if(!flat(a))return mix(a,'#080F18',lum(a)>.35?.62:.42);if(!flat(b))return mix(b,'#080F18',lum(b)>.35?.62:.42);return '#1B2A3A'}
const SHIELD='M24 1.6c6 3 12.7 4.3 19.6 4.5v18.1c0 11.7-7.6 18.4-19.6 22.4C12 42.600 4.400 35.900 4.400 24.200V6.100C11.300 5.900 18 4.600 24 1.600z';
const HEX=/^#[0-9a-f]{6}$/i;
function shieldArt(p,a,b,c){let s=`<rect width="48" height="48" fill="${a}"/>`;
 if(p==='v'){const n=7,w=39.2/n;for(let i=0;i<n;i++)s+=`<rect x="${(4.4+i*w).toFixed(2)}" width="${(w+.1).toFixed(2)}" height="48" fill="${c?[a,b,c][i%3]:i%2?b:a}"/>`}
 else if(p==='h'){const n=6,w=46/n;for(let i=0;i<n;i++)s+=`<rect y="${(1.5+i*w).toFixed(2)}" width="48" height="${(w+.1).toFixed(2)}" fill="${c?[a,b,c][i%3]:i%2?b:a}"/>`}
 else if(p==='s')s+=`<path d="M-2 3 10-5 52 38 40 48z" fill="${b}"/>`;
 else if(p==='m')s+=`<rect x="24" width="24" height="48" fill="${b}"/>`;
 else if(p==='c')s+=c?`<rect y="12.500" width="48" height="5" fill="${b}"/><rect y="32.500" width="48" height="5" fill="${c}"/>`:`<rect y="15" width="48" height="16" fill="${b}"/>`;
 else if(p==='V')s+=`<path d="M4 6h11l9 17 9-17h11L24 41z" fill="${b}"/>`;
 else if(p==='k'){for(let y=0;y<6;y++)for(let x=0;x<5;x++)if((x+y)%2)s+=`<rect x="${(4.4+x*7.84).toFixed(2)}" y="${(1.5+y*7.84).toFixed(2)}" width="7.900" height="7.900" fill="${b}"/>`}
 else if(p==='p')s+=`<path d="M4 5h40v5.500H4z" fill="${b}" opacity=".9"/>`;
 else s+=`<path d="M46 14v34H12z" fill="${b}"/>`;
 return s}
/* escudo real: se enlaza la imagen publicada en Wikimedia Commons o Wikipedia (unos pocos, en Flashscore).
   Si no carga, prueba la dirección siguiente y, si no queda ninguna, dibuja la insignia con los colores del club */
const CRX=new Set(),CRK=new Set();
const crURLs=(p,small)=>{if(p.slice(0,2)==='F:')return ['https://static.flashscore.com/res/image/data/'+p.slice(2)];const w=(h,q)=>`https://${h}.wikimedia.org/wikipedia/${q}`;if(!/\/thumb\//.test(p))return [w('upload',p)];const s=p.replace('/250px-','/120px-');return small?[w('thumb',s),w('upload',s)]:[w('thumb',p),w('upload',p),w('thumb',s)]};
function crest(c,sz){if(MODE==='claude')return null;const e=EN(c).cr||[];for(let i=0;i<e.length;i+=2)for(const u of crURLs(e[i],sz<=48))if(!CRX.has(u))return {u,k:e[i+1]};return null}
function badge(c,sz,cls=''){const r=crest(c,sz);if(!r)return drawn(c,sz,cls);
 return `<span class="bdg real ${r.k} ${cls}${CRK.has(r.u)?' on':''}" style="width:${sz}px;height:${sz}px" data-cr="${esc(c.id)}" data-sz="${sz}" data-cl="${cls}"><img src="${esc(r.u)}" alt="Escudo de ${esc(c.n)}" decoding="async"></span>`}
const crOf=e=>{const i=e.target,p=i&&i.tagName==='IMG'&&i.parentNode;return p&&p.dataset&&(p.dataset.cr||p.dataset.fcr)?p:null};
document.addEventListener('load',e=>{const p=crOf(e);if(p){CRK.add(e.target.getAttribute('src'));p.classList.add('on')}},true);
document.addEventListener('error',e=>{const p=crOf(e);if(!p)return;CRX.add(e.target.getAttribute('src'));if(p.dataset.fcr){p.outerHTML=fbadge(p.dataset.fcr,+p.dataset.sz,p.dataset.cl);return}const c=S.by[p.dataset.cr];if(c)p.outerHTML=badge(c,+p.dataset.sz,p.dataset.cl)},true);
addEventListener('online',()=>{if(CRX.size){CRX.clear();refreshView()}});
/* de dónde sale el escudo, para el pie de la ficha */
function crestCredit(c){const r=crest(c,92);if(!r)return 'La insignia es una creación para esta app, no el escudo oficial.';const m=r.u.match(/\/wikipedia\/([a-z]+)\/(?:thumb\/)?\w\/\w\w\/([^/]+)/),com=m&&m[1]==='commons';
 return `Escudo: <a href="${esc(m?`https://${com?'commons.wikimedia':m[1]+'.wikipedia'}.org/wiki/File:${m[2]}`:'https://www.flashscore.com/')}" target="_blank" rel="noopener">${com?'Wikimedia Commons':m?'Wikipedia':'Flashscore'}</a>. Es marca del club y acá solo lo identifica.`}
function drawn(c,sz,cls=''){const col=(c.pc||c.col).map(h=>HEX.test(h)?h:'#345'),[a,b,d]=col,p=c.pt||'',ab=(c.ab||c.n.slice(0,3)).toUpperCase();
 const plate=/[vhkmsV]/.test(p)||(p==='c'&&d);const fs=ab.length>3?13:ab.length<3?18:15.5;
 const t=plate?`<rect x="4" y="17.300" width="40" height="15.400" fill="#0A1119" opacity=".9"/><text x="24" y="30.300" fill="#fff" font-size="${fs}" class="bt">${esc(ab)}</text>`
  :`<text x="${p?24:21.5}" y="${p==='c'?28.3:p==='p'?31.5:27.5}" fill="${onInk(p==='c'?b:a)}" font-size="${fs+(p==='p'?1.5:0)}" class="bt">${esc(ab)}</text>`;
 return `<svg class="bdg ${cls}" viewBox="0 0 48 48" width="${sz}" height="${sz}" role="img" aria-label="Insignia de ${esc(c.n)}"><g clip-path="url(#shd)">${shieldArt(p,a,b,d)}${t}<path d="M4 5h20v42H4z" fill="#fff" opacity=".07"/></g><path d="${SHIELD}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.300"/></svg>`}
const st8=(cx,cy,r,n,a0,a1)=>Array.from({length:n},(_,i)=>{const t=(a0+(a1-a0)*i/(n-1))*Math.PI/180;return `<circle cx="${(cx+r*Math.cos(t)).toFixed(2)}" cy="${(cy-r*Math.sin(t)).toFixed(2)}" r=".62"/>`}).join('');
const FLAG={
 AR:'<rect width="30" height="20" fill="#74ACDF"/><rect y="6.670" width="30" height="6.670" fill="#fff"/><circle cx="15" cy="10" r="2.200" fill="#F6B40E"/>',
 BR:'<rect width="30" height="20" fill="#009C3B"/><path d="M15 2.600 27 10 15 17.400 3 10z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.300" fill="#002776"/>',
 CL:'<rect width="30" height="20" fill="#fff"/><rect y="10" width="30" height="10" fill="#D52B1E"/><rect width="10" height="10" fill="#0039A6"/><path d="m5 1.800 1.200 3.600h3.800l-3 2.200 1.100 3.600L5 9l-3.100 2.200L3 7.600 0 5.400h3.800z" fill="#fff"/>',
 CO:'<rect width="30" height="20" fill="#FCD116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#CE1126"/>',
 PY:'<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.670" fill="#D52B1E"/><rect y="13.330" width="30" height="6.670" fill="#0038A8"/><circle cx="15" cy="10" r="2.300" fill="none" stroke="#2F7D32" stroke-width=".9"/><circle cx="15" cy="10" r=".9" fill="#FEDF00"/>',
 UY:'<rect width="30" height="20" fill="#fff"/><g fill="#0038A8"><rect y="2.220" width="30" height="2.220"/><rect y="6.670" width="30" height="2.220"/><rect y="11.110" width="30" height="2.220"/><rect y="15.560" width="30" height="2.220"/></g><rect width="11.100" height="11.100" fill="#fff"/><circle cx="5.550" cy="5.550" r="2.600" fill="#FCD116"/>',
 VE:`<rect width="30" height="20" fill="#FFCC00"/><rect y="6.670" width="30" height="6.670" fill="#00247D"/><rect y="13.330" width="30" height="6.670" fill="#CF142B"/><g fill="#fff">${st8(15,12.6,4.6,8,165,15)}</g>`,
 EC:'<rect width="30" height="20" fill="#FFDD00"/><rect y="10" width="30" height="5" fill="#034EA2"/><rect y="15" width="30" height="5" fill="#ED1C24"/><circle cx="15" cy="10" r="2.600" fill="#8a5a2b"/>',
 PE:'<rect width="30" height="20" fill="#D91023"/><rect x="10" width="10" height="20" fill="#fff"/>',
 GB:'<rect width="30" height="20" fill="#fff"/><path d="M13 0h4v8h13v4H17v8h-4v-8H0V8h13z" fill="#CE1124"/>',
 ES:'<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/><rect x="7" y="7.500" width="3.600" height="4.600" rx="1" fill="#AA151B"/>',
 IT:'<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#008C45"/><rect x="20" width="10" height="20" fill="#CD212A"/>',
 FR:'<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#000091"/><rect x="20" width="10" height="20" fill="#E1000F"/>',
 PT:'<rect width="30" height="20" fill="#DA291C"/><rect width="12" height="20" fill="#046A38"/><circle cx="12" cy="10" r="3.700" fill="#FFE900"/><rect x="10.300" y="8" width="3.400" height="4" rx=".8" fill="#fff" stroke="#DA291C" stroke-width=".8"/>',
 DE:'<rect width="30" height="20" fill="#DD0000"/><rect width="30" height="6.670" fill="#000"/><rect y="13.330" width="30" height="6.670" fill="#FFCC00"/>',
 NL:'<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.670" fill="#AE1C28"/><rect y="13.330" width="30" height="6.670" fill="#21468B"/>',
 BE:'<rect width="30" height="20" fill="#FDDA24"/><rect width="10" height="20" fill="#000"/><rect x="20" width="10" height="20" fill="#EF3340"/>',
 GR:'<rect width="30" height="20" fill="#fff"/><path d="M0 0h30v2.220H0zM0 4.440h30v2.220H0zM0 8.890h30v2.220H0zM0 13.330h30v2.220H0zM0 17.780h30V20H0z" fill="#0D5EAF"/><rect width="11.110" height="11.110" fill="#0D5EAF"/><path d="M4.440 0h2.220v11.110H4.440zM0 4.440h11.110v2.220H0z" fill="#fff"/>',
 MX:'<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#006341"/><rect x="20" width="10" height="20" fill="#C8102E"/><circle cx="15" cy="10" r="2.500" fill="#8C6A2F"/>',
 US:`<rect width="30" height="20" fill="#fff"/><path d="${[0,2,4,6,8,10,12].map(i=>`M0 ${(i*1.5385).toFixed(2)}h30v1.54H0z`).join('')}" fill="#B31942"/><rect width="12.500" height="10.770" fill="#0A3161"/><g fill="#fff">${[1.8,4.1,6.4,8.7].flatMap((y,j)=>[1.700,4,6.300,8.600,10.900].slice(0,j%2?4:5).map(x=>`<circle cx="${x+(j%2?1.15:0)}" cy="${y}" r=".6"/>`)).join('')}</g>`,
 CA:'<rect width="30" height="20" fill="#fff"/><path d="M0 0h7.500v20H0zM22.500 0H30v20h-7.500z" fill="#D80621"/><path d="m15 3.300 1.100 2.200 1.500-.8-.6 3.100 1.500-1.600.4 1 1.900-.3-.7 2 .9.500-3.200 2.700.3 1.100-2.900-.5.100 3h-.6l.1-3-2.900.5.300-1.100-3.200-2.700.9-.5-.7-2 1.900.3.400-1 1.500 1.600-.6-3.100 1.500.8z" fill="#D80621"/>',
 BO:'<rect width="30" height="20" fill="#F9E300"/><rect width="30" height="6.670" fill="#D52B1E"/><rect y="13.330" width="30" height="6.670" fill="#007934"/>'};
const flag=(cc,w=24)=>`<svg width="${w}" height="${Math.round(w*2/3)}" viewBox="0 0 30 20" aria-hidden="true">${FLAG[cc]||''}</svg>`;
/* nacionalidades (código FIFA → país en español) */
const NAT={ARG:'Argentina',BRA:'Brasil',URU:'Uruguay',CHI:'Chile',COL:'Colombia',PAR:'Paraguay',VEN:'Venezuela',ECU:'Ecuador',PER:'Perú',BOL:'Bolivia',PAN:'Panamá',USA:'Estados Unidos',MEX:'México',ITA:'Italia',ESP:'España',POR:'Portugal',SYR:'Siria',ARM:'Armenia',PLE:'Palestina',CIV:'Costa de Marfil',NGA:'Nigeria',HON:'Honduras',PUR:'Puerto Rico',SVN:'Eslovenia',JPN:'Japón',IRL:'Irlanda',SUI:'Suiza',HAI:'Haití',AUS:'Australia',CPV:'Cabo Verde',CRC:'Costa Rica',SWE:'Suecia',NZL:'Nueva Zelanda',GHA:'Ghana',ENG:'Inglaterra',ANG:'Angola',CHN:'China',GUI:'Guinea',MAR:'Marruecos',NED:'Países Bajos',BEL:'Bélgica',CRO:'Croacia',DEN:'Dinamarca',SEN:'Senegal',GNB:'Guinea-Bisáu',LTU:'Lituania',SLV:'El Salvador',FRA:'Francia',GER:'Alemania',CMR:'Camerún',GUA:'Guatemala',NCA:'Nicaragua',DOM:'República Dominicana',CUB:'Cuba',CUW:'Curazao',MLI:'Malí',COD:'RD del Congo',GAM:'Gambia',TUR:'Turquía',RUS:'Rusia',KOR:'Corea del Sur',EQG:'Guinea Ecuatorial',ALB:'Albania',ALG:'Argelia',ATG:'Antigua y Barbuda',AUT:'Austria',AZE:'Azerbaiyán',BDI:'Burundi',BEN:'Benín',BES:'Bonaire',BFA:'Burkina Faso',BIH:'Bosnia y Herzegovina',BLR:'Bielorrusia',BUL:'Bulgaria',CAN:'Canadá',CGO:'Congo',CHA:'Chad',COM:'Comoras',CTA:'República Centroafricana',CYP:'Chipre',CZE:'República Checa',EGY:'Egipto',ERI:'Eritrea',EST:'Estonia',FIN:'Finlandia',GAB:'Gabón',GEO:'Georgia',GLP:'Guadalupe',GRE:'Grecia',GRN:'Granada',GUF:'Guayana Francesa',GUY:'Guyana',HUN:'Hungría',IDN:'Indonesia',IRN:'Irán',IRQ:'Irak',ISL:'Islandia',ISR:'Israel',JAM:'Jamaica',JOR:'Jordania',KAZ:'Kazajistán',KEN:'Kenia',KSA:'Arabia Saudita',KVX:'Kosovo',LBY:'Libia',LCA:'Santa Lucía',LUX:'Luxemburgo',LVA:'Letonia',MAD:'Madagascar',MAS:'Malasia',MDA:'Moldavia',MKD:'Macedonia del Norte',MLT:'Malta',MNE:'Montenegro',MOZ:'Mozambique',MRI:'Mauricio',MTN:'Mauritania',MTQ:'Martinica',NIG:'Níger',NIR:'Irlanda del Norte',NOR:'Noruega',PHI:'Filipinas',POL:'Polonia',ROU:'Rumania',RSA:'Sudáfrica',RWA:'Ruanda',SCO:'Escocia',SLE:'Sierra Leona',SRB:'Serbia',SUR:'Surinam',SVK:'Eslovaquia',TAN:'Tanzania',THA:'Tailandia',TOG:'Togo',TRI:'Trinidad y Tobago',TUN:'Túnez',UGA:'Uganda',UKR:'Ucrania',UZB:'Uzbekistán',VIN:'San Vicente y las Granadinas',WAL:'Gales',ZAM:'Zambia',ZIM:'Zimbabue'};
const N2={ARG:'AR',BRA:'BR',URU:'UY',CHI:'CL',COL:'CO',PAR:'PY',VEN:'VE',ECU:'EC',PER:'PE',BOL:'BO',ENG:'GB',ESP:'ES',ITA:'IT',FRA:'FR',POR:'PT',GER:'DE',NED:'NL',BEL:'BE',GRE:'GR',MEX:'MX',USA:'US',CAN:'CA'};
const C2N={AR:'ARG',BR:'BRA',UY:'URU',CL:'CHI',CO:'COL',PY:'PAR',VE:'VEN',PE:'PER',BO:'BOL',GB:'ENG',ES:'ESP',IT:'ITA',FR:'FRA',PT:'POR',DE:'GER',NL:'NED',BE:'BEL',GR:'GRE',MX:'MEX',US:'USA'};
/* nombre del país → código de la FIFA */
const N2C=Object.fromEntries(Object.entries(NAT).map(([k,v])=>[v,k]));
const natFlag=(k,w=18)=>N2[k]?flag(N2[k],w):'';
const POSN=['Arquero','Defensor','Mediocampista','Delantero'],POSP=['Arqueros','Defensores','Mediocampistas','Delanteros'],POSA=['ARQ','DEF','MED','DEL'];

/* ---------- íconos ---------- */
const IC={
 camiseta:'<path d="M8.700 4 4 6.300 2.500 10.800l3.300 1.300V20h12.400v-7.900l3.300-1.300L20 6.300 15.300 4c-.7 1.500-1.900 2.200-3.300 2.200S9.400 5.500 8.700 4z"/><path d="M9 12.500h6"/>',
 fed:'<path d="M4 20.200h16M5.800 17.500v-6M10 17.500v-6M14 17.500v-6M18.200 17.500v-6M3.800 9.200 12 4l8.200 5.200z"/>',
 inst:'<path d="M4 20h16M6.500 16.500v-4M11 16.500V9M15.500 16.500v-6M15 4.500h4.500V9M19.500 4.500 12.500 11.500"/>',
 calc:'<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M8.500 7.500h7M8.600 12h.01M12 12h.01M15.400 12h.01M8.600 16h.01M12 16h.01M15.400 16h.01"/>',
 vs:'<rect x="3.500" y="6" width="6.500" height="12" rx="2"/><rect x="14" y="6" width="6.500" height="12" rx="2"/><path d="M12 3.500v17"/>',
 red:'<circle cx="12" cy="5.800" r="2.400"/><circle cx="5.700" cy="17.800" r="2.400"/><circle cx="18.300" cy="17.800" r="2.400"/><path d="M10.900 8 6.900 15.700M13.100 8l4 7.700M8.100 17.800h7.800"/>',
 ruta:'<path d="M5 18.500C5.500 10.500 11 6 19 7M15.800 3.800 19.200 7l-3.300 3.300"/><circle cx="5" cy="18.500" r="1.700"/>',
 globe:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.600 2.400 3.800 5.300 3.800 8.500s-1.200 6.100-3.800 8.500c-2.600-2.400-3.800-5.300-3.800-8.500S9.400 5.900 12 3.500z"/>',
 radar:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.300"/><path d="M12 12 18 6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 player:'<circle cx="12" cy="7.300" r="3.600"/><path d="M4.800 20c.6-4.200 3.400-6.400 7.200-6.400s6.600 2.200 7.200 6.400"/>',
 cal:'<rect x="3.800" y="5" width="16.400" height="15" rx="3"/><path d="M3.800 10h16.400M8.300 3v4M15.700 3v4"/>',
 star:'<path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700L12 16.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
 search:'<circle cx="10.500" cy="10.500" r="6.300"/><path d="M15.300 15.300 20.500 20.500"/>',
 back:'<path d="M15 5 8 12l7 7"/>',chev:'<path d="m9 5 7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 share:'<path d="M12 15V4M8 7.500 12 3.500l4 4M6 11.500H5v8.500h14v-8.500h-1"/>',
 vol:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
 meet:'<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500zM8 8.500h8M8 11.800h5"/>',
 phone:'<path d="M6.500 4h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3A2.500 2.500 0 0 1 17.500 20 13.500 13.500 0 0 1 4 6.500 2.500 2.500 0 0 1 6.500 4z"/>',
 mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="2.500"/><path d="m4.500 7.500 7.500 5.500 7.500-5.500"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
 pin:'<path d="M12 21c4.700-4.800 7-8.300 7-11.300a7 7 0 1 0-14 0C5 12.700 7.300 16.200 12 21z"/><circle cx="12" cy="9.700" r="2.500"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',trash:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>',
 check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',down2:'<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>',
 sync:'<path d="M20 12a8 8 0 1 1-2.300-5.600M20 4v4.500h-4.500"/>',lock:'<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8.200 10.500V8a3.800 3.800 0 0 1 7.600 0v2.500"/>',
 alert:'<path d="M12 4 21 19.500H3zM12 10v4.500"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
 clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.300l3.500 2"/>',news:'<path d="M4 5.500h12.500v13H6a2 2 0 0 1-2-2zM16.500 9H20v7.500a2 2 0 0 1-3.500 1.400M7 9h6.500M7 12.200h6.500M7 15.400h4"/>',
 coach:'<rect x="4" y="4.500" width="16" height="15" rx="2.500"/><path d="M12 4.500v15M4 12h2.500M17.500 12H20"/><circle cx="12" cy="12" r="2.600"/>',
 vote:'<path d="M4 13.500h16V20H4zM7.500 13.500V4h9v9.500M10 8.500l1.500 1.500 2.700-3"/>',money:'<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9c-.5-1-1.500-1.500-2.800-1.500-1.600 0-2.800.8-2.800 2.100 0 3 5.800 1.500 5.800 4.600 0 1.400-1.300 2.300-3 2.300-1.500 0-2.600-.6-3.100-1.700M12 5.800v12.400"/>',
 swap:'<path d="M4 8.500h14M14.500 5 18 8.500 14.500 12M20 15.500H6M9.500 12 6 15.500 9.500 19"/>',doc:'<path d="M6 3.500h8l4 4V20.500H6zM14 3.500v4h4M9 12h6M9 15.500h6"/>',
 kid:'<path d="M12 3.500 21 8l-9 4.500L3 8zM6.500 10v5c1.500 1.600 3.400 2.400 5.500 2.400s4-.8 5.500-2.400v-5M21 8v5.500"/>',target:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>',
 copy:'<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 8.500V6.500A2.500 2.500 0 0 0 13 4H6.500A2.500 2.500 0 0 0 4 6.500V13a2.500 2.500 0 0 0 2.500 2.500h2"/>',gift:'<path d="M4.500 11h15v9h-15zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500c-1-3-5.500-4-5.500-1.500 0 1.500 3 1.500 5.500 1.500zM12 7.500c1-3 5.500-4 5.500-1.500 0 1.500-3 1.500-5.500 1.500z"/>'};
const ico=(k,w=20,sw=1.8)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||''}</svg>`;
const chev=`<span class="chev">${ico('chev',18,2)}</span>`;
/* logo: el anillo (con la pelota) y el escudo van en capas separadas, así el anillo puede girar solo */
const MARK=(w,k='')=>`<span class="mk ${k}" style="--mk:${w}px" aria-hidden="true"><svg class="r" viewBox="0 0 120 120"><use href="#mkr"/></svg><svg viewBox="0 0 120 120"><use href="#mke"/></svg></span>`;
const WORD=(h,k='')=>`<svg class="wm ${k}" style="height:${h}px" viewBox="0 0 368.2 73.3" role="img" aria-label="Club360"><use href="#mkw"/></svg>`;
const MOV={cup:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8" fill="none" stroke="#B9E3FF" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 up:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="#3DDC84" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 down:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="#FF7B7B" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 star:'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700L12 16.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z" fill="#FFD34D"/></svg>'};

/* ---------- avisos, vibración y copia ---------- */
let tT;function toast(m,act){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>`;if(act){const b=document.createElement('button');b.type='button';b.textContent=act[0];b.onclick=()=>{t.hidden=true;act[1]()};t.append(b)}t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,act?9000:3600)}
const buzz=(n=8)=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
async function copyText(t,label){try{await navigator.clipboard.writeText(t);toast(`${label} copiado.`)}catch(e){openSheet(`<p class="muted" style="margin-bottom:10px">Seleccioná el texto y copialo.</p><textarea class="inp" rows="12" readonly>${esc(t)}</textarea>`,'Copiar');const ta=$('#ov textarea');ta.focus();ta.select()}}
async function shareText(title,text){if(navigator.share&&MODE!=='claude'){try{await navigator.share({title,text});return}catch(e){if(e&&e.name==='AbortError')return}}copyText(text,'Resumen')}
