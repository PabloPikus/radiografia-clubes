# Instrucciones para Claude

**Club360** (hasta el 22/12/2026 se llamó «Radiografía de clubes»; la dirección y el nombre del repositorio no cambiaron). App web instalable y estática, publicada con GitHub Pages desde `main` (raíz). Todo el texto va en español rioplatense.

- **Nunca** subas a este repositorio el código de acceso, `base.json` ni ningún dato de clubes sin cifrar: es público.
- Datos nuevos: `node tools/publicar.mjs …` (ver la cabecera del archivo). Solo cambian `data/base.bin`, `data/live.bin` y `data/version.json`.
- Código nuevo: editá `js/`, `css/` o `tools/plantillas/` y corré `node tools/armar.mjs`. No edites `index.html` ni `sw.js` a mano.
- Todo dato externo pasa por `esc()` antes de entrar en HTML. No uses `alert`, `confirm` ni scripts en línea (la política de seguridad los bloquea).
- Escudos: `badge()` enlaza el escudo real de cada club (`enr.c[id].cr` en la base: Wikimedia Commons, Wikipedia o Flashscore). No copies las imágenes a este repositorio. Si una no carga, `drawn()` dibuja la insignia con los colores del club.
- Logo: las curvas están en `tools/plantillas/index.html`, entre `<!--marca-->` y `<!--/marca-->` (anillo, escudo y nombre). En el código se dibuja con `MARK(ancho)` y `WORD(alto)`. Los originales sueltos son `icons/club360-simbolo.svg` y `icons/club360-logo.svg`.
- Íconos: si cambian, van con otro nombre de archivo. Chrome y el iPhone no vuelven a bajar una dirección que ya conocen. No cambies el nombre de los manifiestos, ni `id`, `start_url` o `scope`: las apps instaladas dependen de eso.
- Ascenso: las categorías con `asc` en `meta.divs` no entran en la revisión semanal. Su tabla y su racha salen de `tools/ligas.mjs` (`publicar.mjs --ligas`), que sabe qué equipo es cada club por `meta.asc.src` (en la base cifrada). Una tabla incompleta no se acepta: queda la anterior. Cuando cambia la temporada cambian los equipos y hay que rehacer la base.
- Herramientas del director (`js/fed.js`): federaciones, mercados y reglas, calculadora, comparador, rutas de jugadores y grupos multiclub. Autoridades, ventanas de pases, cupos, reglas y grupos van en `meta.fed` de la base cifrada. Lo que cambia solo (ranking, técnicos, partidos y el aviso de «puede haber cambiado el presidente») sale todos los días de `tools/federaciones.mjs`, que corre dentro de `--ligas`. Para corregir autoridades sin rehacer la base se escribe `estado/fedaut` en la base del artifact (la forma está arriba de `fedMerge()`).
- De dirigentes va solo lo público y profesional: nombre, cargo, fechas y antecedentes. Sin fotos (ni copiadas ni enlazadas), sin vida privada y sin causas judiciales. Si dos fuentes no coinciden, se dice.
