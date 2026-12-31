// Arma index.html y sw.js a partir de tools/plantillas/ con la versión de los archivos.
// Uso: node tools/armar.mjs   (correrlo después de cambiar css/, js/, vendor/, íconos o plantillas)
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const rd=f=>fs.readFileSync(path.join(R,f));
const JS=['core','datos','globo','vistas','fed','gente','sponsors','inst','club','radar','reunion','ia','app'].map(x=>`js/${x}.js`);
const versioned=['css/app.css',...JS];const fixed=['vendor/globe.gl.min.js','geo/world.json','img/earth.jpg','img/topo.jpg','manifest.webmanifest','icons/club360-192.png','icons/club360-180.png','icons/club360-fav.png',...fs.readdirSync(path.join(R,'fonts')).filter(f=>/woff2$/.test(f)&&!/ext/.test(f)).map(f=>'fonts/'+f)];
const tpl=rd('tools/plantillas/index.html').toString(),swT=rd('tools/plantillas/sw.js').toString();
const h=createHash('sha256');for(const f of [...versioned,...fixed])h.update(f).update(rd(f));h.update(tpl).update(swT);const V=h.digest('hex').slice(0,10);
const ios=fs.existsSync(path.join(R,'tools/plantillas/ios.html'))?rd('tools/plantillas/ios.html').toString().trim():'';
fs.writeFileSync(path.join(R,'index.html'),tpl.replaceAll('__VER__',V).replace('<!--arranque-ios-->',ios).replace(/<!--\/?(cabeza|codigo)-->\n/g,''));
const shell=['./',...versioned.map(f=>`${f}?v=${V}`),...fixed];
fs.writeFileSync(path.join(R,'sw.js'),swT.replaceAll('__VER__',V).replace('__SHELL__',JSON.stringify(shell)));
console.log('versión',V,'archivos',shell.length);
