# BibliaEPUB

Generador de planes de lectura bíblica en español. Armás tu recorrido, elegís el ritmo y te llevás un **EPUB** listo para un lector de tinta electrónica de bolsillo.

**→ [Probalo acá](https://bibliaepub.netlify.app/)**

Todo pasa en tu navegador. No hay servidor, no hay cuenta, no se sube nada.

---

## Qué hace

- **Treinta y una plantillas listas**, agrupadas por lo que querés leer:
  - *Toda la Biblia*: en un año, en medio año, en 90 días, en dos años, cinco días por semana, en orden histórico, el plan M'Cheyne, Antiguo y Nuevo en paralelo, el sistema de Horner.
  - *Nuevo Testamento*: en 90 días, un capítulo cinco días por semana, los cuatro Evangelios, Marcos en dos semanas, Juan en 21 días, Hechos, las cartas de Pablo, Hebreos y las cartas generales, Apocalipsis.
  - *Porciones*: Salmos y Proverbios, los Salmos uno por día, Proverbios todos los meses, Pentateuco, Génesis, Job, Isaías, los profetas, los profetas menores, los libros sapienciales, la historia de Israel.
  - *Tiempos del año*: Semana Santa y Adviento.
- **Grupos de lectura**: cada grupo avanza por su cuenta, con sus propios libros, sus capítulos por día y la opción de volver a empezar cuando termina. Así podés leer Génesis y Mateo el mismo día.
- **Ritmo a elección**: fijás cuántos días querés que dure y reparte los capítulos parejo, o fijás capítulos por día y el plan dura lo que haga falta.
- **Calendario**: fechas reales con los días de la semana que vos leas, o días numerados sin fecha.
- **Vista previa en el aparato**: la maqueta del lector muestra el día que elijas con el texto real de la versión, y se pasa de día con los botones laterales o tocando una fila de la tabla.
- **Salida pensada para pantallas chicas**: EPUB 2 con un archivo por día, sin imágenes ni fuentes embebidas. También exporta TXT.
- **Cinco estilos de portada**: Actual, Clásico, Moderno, Ficha o Ilustrada (con uno de doce grabados de Gustave Doré a elección, ~25-60 KB). Las primeras cuatro son solo texto; la ilustrada es la única que agrega peso al EPUB.
- **Biblias propias**: si armaste tu propia traducción, una armonía de los Evangelios o una compilación devocional en `.xmm` o Zefania, la cargás y queda guardada en tu navegador.

## Versiones incluidas

Las de dominio público, servidas desde [getBible](https://getbible.net):

| Versión | Idioma | Alcance |
|---|---|---|
| Reina-Valera 1909 | Español | Biblia completa |
| Sagradas Escrituras 1569 (Biblia del Oso) | Español | Biblia completa |
| Reina-Valera 1858 | Español | Solo Nuevo Testamento |
| Evangelio de Lucas en caló | Español (caló) | Solo Lucas |
| World English Bible | Inglés | Biblia completa |
| King James Version | Inglés | Biblia completa |
| American Standard Version | Inglés | Biblia completa |
| Almeida Atualizada | Portugués | Biblia completa |

En español no hay mucho más: todo lo que está libre de derechos pertenece al linaje Reina-Valera anterior a 1928. La única traducción moderna al español con licencia abierta que conocemos es la [Versión Biblia Libre](https://ebible.org/spavbl/) (CC BY-SA 4.0), que todavía no está integrada porque hay que descargarla de eBible y convertirla. Si querés sumarla, abrí un issue.

Tampoco sirven las APIs de bibliotecas licenciadas como API.Bible o YouVersion Platform: sus términos exigen refrescar el contenido guardado cada 30 días, incorporar DRM que impida copiar el texto y no distribuirlo a terceros. Un EPUB sin protección que el usuario se lleva para siempre es exactamente lo contrario. Sirven para mostrar Escritura en pantalla, no para exportarla.

**La Reina-Valera 1960, la NVI, la NTV, la LBLA y las demás traducciones modernas no están, y no las vamos a agregar.** Tienen derechos de autor vigentes y publicarlas acá sería redistribuirlas sin permiso.

## Biblias propias

La solapa **Biblias propias** es para texto que vos armaste: tu propia traducción, una armonía de los Evangelios, una compilación devocional con formato de libros y capítulos. Acepta:

- `.xmm` — formato de OpenLP y OpenSong
- `.xml` — formato Zefania
- `.zip` con cualquiera de los anteriores adentro

Se guarda en el `IndexedDB` del navegador, así no lo volvés a cargar cada vez. Si limpiás los datos del sitio, se va.

## Pasarlo al lector

Está afinado para el [Xteink X4](https://www.xteink.com/products/xteink-x4) (4,3", 480 × 800), pero anda en cualquier lector que acepte EPUB.

1. Descargá el EPUB.
2. Copialo por Wi-Fi desde la app del lector, o sacá la microSD y pasalo directo. El X4 no acepta transferencia por USB.
3. Si tarda en abrir, probá con el TXT o hacé un plan más corto.

El X4 corre sobre un ESP32 con unos 380 KB de RAM útil y cachea contra la tarjeta, por eso el EPUB sale partido en un archivo chico por día en vez de un tomo único.

## Desarrollo

No hay dependencias ni paso de compilación obligatorio. Es HTML, CSS y módulos ES.

```bash
git clone https://github.com/LucasMauch/biblia-epub.git
cd biblia-epub
python3 -m http.server 8000    # o: npx serve
```

Abrí <http://localhost:8000>. Hace falta un servidor porque los módulos ES no cargan desde `file://`.

Para armar la versión de un solo archivo, que sí se abre con doble clic:

```bash
node build.mjs   # genera dist/biblia-epub.html
```

### Cómo está armado

```
index.html                 estructura de la página
src/
  estilos.css              todo el CSS
  datos.js                 canon, versiones, plantillas de plan
  estado.js                estado de la app y consultas por versión
  plan.js                  armado del plan, calendario y referencias
  fuentes.js               descarga de texto y caché
  almacen.js               guardado de biblias propias (IndexedDB)
  importar.js              lectura de .xmm y Zefania
  render.js                maquetado de versículos
  epub.js                  generación del EPUB y del TXT
  ui.js                    formularios, vista previa y descargas
build.mjs                  arma dist/biblia-epub.html
```

### Agregar una versión

En `src/datos.js`, sumá una entrada a `VERSIONES` con el identificador que usa getBible. Solo aceptamos versiones de dominio público o con licencia que permita la redistribución; si no estás seguro, abrí un issue antes de mandar el PR.

### Agregar un plan

Hay dos clases de plan.

**Por grupos**: en `src/datos.js`, sumá una entrada a `PLANTILLAS` con su categoría, sus grupos (nombre, libros, capítulos por día, si se repite) y la duración por defecto. La app reparte los capítulos sola.

**Por calendario fijo**, como el de M'Cheyne: agregá la tabla a `src/tablas.js` y referenciala con `tabla:"tu-id"`. Cada renglón es un día, las columnas van separadas por `|` y cada referencia se escribe `libro.capítulo`, `libro.desde-hasta` o `libro.capítulo:versoDesde-versoHasta`, con el libro numerado del 1 (Génesis) al 66 (Apocalipsis). Los planes con tabla desactivan el editor de grupos y el ritmo.

Solo entran planes de dominio público o de elaboración propia. El calendario en sí (qué se lee cada día) no es el texto bíblico, pero muchos planes modernos igual están registrados.

## Estar en Google

El sitio trae lo básico para indexar bien: título y descripción pensados para búsquedas como «biblia epub» o «biblia xteink», Open Graph y Twitter Cards con una imagen propia (`og-image.png`), datos estructurados (`WebApplication` y `FAQPage`) y un `sitemap.xml` con `robots.txt`.

Si cambiás el título, la descripción o las preguntas frecuentes en `index.html`, tocá los tres lugares a la vez: las etiquetas `<meta>`, el bloque `<script type="application/ld+json">` de tipo `FAQPage`, y el texto visible en `.nota-cols` — tienen que decir lo mismo, porque Google descarta los datos estructurados que no coinciden con lo que se ve en la página.

Dos cosas que no se resuelven desde el código:
- **Search Console.** Verificá el sitio en [Google Search Console](https://search.google.com/search-console) y mandá el sitemap a mano; acelera bastante el primer rastreo.
- **Temas del repositorio.** En Settings → tuerquita de "About", agregá temas como `biblia`, `epub`, `ebook`, `xteink`, `plan-de-lectura`. GitHub los indexa en sus propias búsquedas.

## Licencia

Código: [MIT](LICENSE).

Textos bíblicos: las tres versiones incluidas son de dominio público. Cualquier cosa que importes vos se rige por su propia licencia y queda bajo tu responsabilidad.

## Créditos

- La idea original es el [BSB Reading Plan Generator](https://github.com/benkaiser/bsb-plan-generator) de Ben Kaiser.
- El texto de las versiones públicas viene de la [API de getBible](https://getbible.net), construida sobre los módulos de [CrossWire Bible Society](https://crosswire.org).
- El calendario de lectura de Robert Murray M'Cheyne se publicó en Dundee en 1842 y está en dominio público.
- El plan "Cinco días por semana" usa el cronograma del [Five Day Bible Reading Program](https://www.fivedaybiblereading.com/) (Lower Light Publications), redistribuido con su permiso: gratis, sin alterar el orden de lectura.
- El sistema de las diez listas es el de Grant Horner, profesor de The Master's University.
- La portada "Ilustrada" deja elegir entre doce grabados de Gustave Doré (1866) para *La Grande Bible de Tours*, todos de dominio público, vía [Wikimedia Commons](https://commons.wikimedia.org/wiki/Dor%C3%A9's_Bible_Illustrations): *La creación de la luz* (Gn 1), *El diluvio* (Gn 7), *La entrega de la Ley* (Éx 20), *David vence a Goliat* (1 S 17), *La reina de Sabá visita a Salomón* (1 R 10), *Elías sube al cielo* (2 R 2), *Job recibe las malas noticias* (Job 1), *El profeta Isaías*, *El valle de los huesos secos* (Ez 37), *Daniel en el foso de los leones* (Dn 6), *El Sermón del Monte* (Mt 5) y *Juan en Patmos* (Ap 1).
