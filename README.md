<img src="icons/club360-192.png" width="96" alt="">

# Club360

App instalable (celular, tablet y computadora) con la radiografía de casi 1.800 clubes de fútbol de 20 países, desde la primera categoría hasta la tercera o más abajo: Argentina, Bolivia, Brasil, Chile, Colombia, Paraguay, Perú, Uruguay, Venezuela, Inglaterra, España, Italia, Francia, Portugal, Alemania, Países Bajos, Bélgica, Grecia, México y Estados Unidos.

Sirve para preparar reuniones por pases y sponsors, y también para ofrecerles a clubes y federaciones trabajos de profesionalización y de salida internacional: por qué ahora, qué proponer, con quién hablar y con qué fondos.

**Abrirla:** https://pablopikus.github.io/radiografia-clubes/ (pide un código de acceso).

## Cómo se instala

- **iPhone o iPad:** abrir el enlace en Safari, tocar Compartir y elegir «Agregar a inicio».
- **Android:** abrir el enlace en Chrome y tocar «Instalar app».
- **Computadora:** abrir el enlace en Chrome o Edge y tocar el ícono de instalar en la barra de direcciones.

## Cómo está armada

| Carpeta | Qué tiene |
|---|---|
| `index.html`, `sw.js` | Generados por `node tools/armar.mjs` a partir de `tools/plantillas/` |
| `css/`, `js/` | La app, sin librerías de interfaz ni paso de compilación |
| `data/` | Los datos, cifrados (AES-GCM; la clave sale del código de acceso) |
| `vendor/` | globe.gl 2.46.2 y fflate 0.8.2 |
| `geo/`, `img/`, `fonts/`, `icons/` | Mapa, texturas de la Tierra, Barlow e íconos |
| `tools/publicar.mjs` | Valida, comprime y cifra los datos nuevos |
| `tools/fichas.mjs` | Lista de clubes para investigar (dirigentes y sponsors) y control de cada ficha antes de guardarla |
| `tools/inst.mjs` | Lista de federaciones para revisar y control de cada ficha (instituciones, fondos y licencias) antes de guardarla |
| `tools/ligas.mjs` | Trae de ESPN y Wikipedia las tablas, rachas y próximos partidos de las ligas en curso |
| `tools/federaciones.mjs` | Ranking FIFA, técnicos y partidos de las selecciones, y control de los presidentes de federaciones |

El código de acceso y los datos sin cifrar no se guardan en este repositorio.

## Actualización

Cada semana, tareas programadas de Claude investigan los clubes de las categorías principales (actualidad, plantel y lo institucional: licencia, gerencias, convenios y obras) y guardan el resultado en la base privada de la app. Otra, cada dos horas hasta completar la primera vuelta y después una vez por día, investiga dirigentes y sponsors de unos pocos clubes por vez, busca marca por marca los contratos que figuran sin vencimiento y sube lo que encuentra. Otra más revisa seis federaciones por semana, así cada una se actualiza más o menos una vez por mes. La última pasa los datos a `data/` todos los días, con `tools/publicar.mjs`. Con la opción `--ligas`, ese mismo paso suma las tablas y los resultados de las ligas en curso, incluidas las del ascenso. La app instalada revisa `data/version.json` al abrirse y baja solo lo que cambió.

Después de tocar `css/`, `js/`, `vendor/` o las plantillas hay que correr `node tools/armar.mjs` antes de subir: así los celulares reciben la versión nueva.

Los perfiles profesionales de dirigentes y los vencimientos de sponsors salen de fuentes públicas (sitio del club, prensa y Wikipedia), con el enlace a cada una. Se guardan en la misma base privada y viajan cifrados como el resto de los datos.

## Créditos

Planteles, mercado, historial, camisetas y trayectorias de dirigentes: Wikipedia (CC BY-SA 4.0). Resultados y calendario: ESPN. Autoridades y ventanas de pases: directorio público de la FIFA. Fotos de estadios: Wikimedia Commons, con autor y licencia en cada foto. Enlaces oficiales: Wikidata (CC0). Mapa: Natural Earth; terreno, Blue Marble de la NASA y, de cerca, [Sentinel-2 cloudless](https://s2maps.eu) de EOX IT Services GmbH (contiene datos modificados de Copernicus Sentinel 2016 y 2017), CC BY 4.0. Tipografías: Barlow (OFL) y, como base del nombre en el logo, Outfit (OFL). Los escudos no están en este repositorio: la app enlaza la imagen publicada en Wikimedia Commons, Wikipedia o Flashscore. Son marcas de cada club y solo se usan para identificarlo.
