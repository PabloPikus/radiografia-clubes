# Instrucciones para Claude

App web instalable y estática, publicada con GitHub Pages desde `main` (raíz). Todo el texto va en español rioplatense.

- **Nunca** subas a este repositorio el código de acceso, `base.json` ni ningún dato de clubes sin cifrar: es público.
- Datos nuevos: `node tools/publicar.mjs …` (ver la cabecera del archivo). Solo cambian `data/base.bin`, `data/live.bin` y `data/version.json`.
- Código nuevo: editá `js/`, `css/` o `tools/plantillas/` y corré `node tools/armar.mjs`. No edites `index.html` ni `sw.js` a mano.
- Todo dato externo pasa por `esc()` antes de entrar en HTML. No uses `alert`, `confirm` ni scripts en línea (la política de seguridad los bloquea).
- Escudos: `badge()` enlaza el escudo real de cada club (`enr.c[id].cr` en la base: Wikimedia Commons, Wikipedia o Flashscore). No copies las imágenes a este repositorio. Si una no carga, `drawn()` dibuja la insignia con los colores del club.
