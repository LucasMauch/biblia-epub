/* Arma dist/biblia-epub.html: un solo archivo con todo el CSS y el JS
   adentro, para poder abrirlo con doble clic sin levantar un servidor.

   Uso:  node build.mjs
   No necesita dependencias. */

import { readFile, writeFile, mkdir } from 'node:fs/promises';

/* Orden de dependencias. Los módulos no tienen nombres repetidos entre sí,
   así que alcanza con concatenarlos y sacarles import/export. */
const MODULOS = [
  'datos.js', 'estado.js', 'tablas.js', 'plan.js', 'fuentes.js',
  'almacen.js', 'importar.js', 'render.js', 'epub.js', 'ui.js'
];

const desnudar = (js) => js
  .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
  .replace(/^export\s*\{[\s\S]*?\};\s*$/gm, '')
  .replace(/^export\s+(?=(const|let|var|function|async|class)\b)/gm, '')
  /* Un `export` suelto (por ejemplo delante de un comentario) rompería el
     bundle en silencio: node lo acepta, el navegador tira ReferenceError. */
  .replace(/^export\s*$/gm, '');

const juntos = [];
const fuentes = new Map();
for (const nombre of MODULOS) {
  fuentes.set(nombre, await readFile(new URL(`./src/${nombre}`, import.meta.url), 'utf8'));
}

/* Si un módulo importa algo que no está en la lista, el bundle compila igual
   pero revienta en el navegador. Mejor cortar acá. */
for (const [nombre, js] of fuentes) {
  for (const [, ruta] of js.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)) {
    if (!fuentes.has(ruta)) {
      throw new Error(`src/${nombre} importa src/${ruta}, que falta en MODULOS de build.mjs`);
    }
  }
}

for (const nombre of MODULOS) {
  juntos.push(`/* ===== src/${nombre} ===== */\n${desnudar(fuentes.get(nombre)).trim()}`);
}

const css = await readFile(new URL('./src/estilos.css', import.meta.url), 'utf8');
let html = await readFile(new URL('./index.html', import.meta.url), 'utf8');

/* Ojo: el reemplazo va como función. Si fuese un string, un `$$` dentro del
   código (por ejemplo el atajo de querySelectorAll) se interpretaría como
   secuencia de escape y se comería un carácter. */
html = html
  .replace('<link rel="stylesheet" href="src/estilos.css">', () => `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="src/ui.js"></script>', () => `<script>\n${juntos.join('\n\n')}\n</script>`);

await mkdir(new URL('./dist/', import.meta.url), { recursive: true });
await writeFile(new URL('./dist/biblia-epub.html', import.meta.url), html);

console.log(`dist/biblia-epub.html · ${(html.length / 1024).toFixed(0)} KB`);
