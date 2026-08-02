/* Generación del EPUB 2 y de la salida en texto plano.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { LIBROS, esc } from './datos.js';
import { S, infoVersion, capsLibro, esLocal, tituloPlan } from './estado.js';
import { referencia, fCorta, fLarga } from './plan.js';
import { cuerpoHTML } from './render.js';

export const pad = (n,l)=>String(n).padStart(l,"0");
export const CAB_X = `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">\n<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="es">`;
export const xhtml = (t,c)=>`${CAB_X}\n<head><meta http-equiv="Content-Type" content="text/html; charset=utf-8" /><title>${esc(t)}</title><link rel="stylesheet" type="text/css" href="estilo.css" /></head>\n<body>\n${c}\n</body>\n</html>`;

export function hojaEstilo(){
  const j = S.fmt.justificado ? "justify" : "left";
  return `@page { margin: 0; }
body { margin: 0; padding: 0.4em 0.5em; font-size: ${S.fmt.tamano}em; line-height: 1.42;
       text-align: ${j}; -webkit-hyphens: auto; hyphens: auto; word-wrap: break-word; }
h1 { font-size: 1.15em; margin: 0 0 0.1em 0; line-height: 1.2; }
h2 { font-size: 1.02em; margin: 1em 0 0.25em 0; line-height: 1.2; page-break-after: avoid; }
.fecha { font-size: 0.78em; margin: 0 0 0.7em 0; text-transform: uppercase; letter-spacing: 0.06em; }
.sumario { border-top: 1px solid #888; border-bottom: 1px solid #888;
           padding: 0.35em 0; margin: 0 0 0.9em 0; font-size: 0.9em; }
.sumario p { margin: 0.1em 0; text-align: left; }
p { margin: 0 0 0.45em 0; }
sup { font-size: 0.68em; vertical-align: super; line-height: 0; }
.tapa { text-align: center; padding-top: 3em; }
.tapa h1 { font-size: 1.7em; margin-bottom: 0.4em; }
.tapa p { font-size: 0.9em; margin: 0.2em 0; }
.tapa-clasico h1 { text-transform: uppercase; letter-spacing: 0.1em; font-size: 1.4em;
                    padding: 0.5em 0; border-top: 1px solid #888; border-bottom: 1px solid #888; }
.tapa-clasico p { font-style: italic; }
.tapa-moderno { text-align: left; padding-top: 1.2em; }
.tapa-moderno h1 { font-size: 1.6em; }
.tapa-moderno .meta { margin-top: 8em; font-size: 0.8em; }
.tapa-ficha h1 { font-size: 1.2em; text-transform: uppercase; letter-spacing: 0.05em; }
.tapa-ficha p { font-size: 0.85em; }
.tapa .sub { font-size: 0.8em; color: #555; margin: 0 0 0.8em 0; }
.tapa .cat { font-size: 0.7em; font-weight: bold; letter-spacing: 0.14em; text-transform: uppercase; margin: 0 0 0.3em 0; }
.tapa-ilustrada { padding-top: 0; }
.tapa-ilustrada img { width: 100%; display: block; margin: 0 0 1.2em 0; }
.tapa-ilustrada h1 { font-size: 1.3em; }
.indice p { margin: 0.15em 0; font-size: 0.9em; text-align: left; }
`;
}

export function paginaDia(i,lect,fecha,libros){
  const refs = referencia(lect);
  const titulo = "Día "+(i+1);
  let c = `<h1>${titulo}</h1>`;
  if(fecha) c += `<p class="fecha">${esc(fLarga(fecha))}</p>`;
  if(S.fmt.resumen) c += `<div class="sumario">${refs.map(r=>`<p>${esc(r)}</p>`).join("")}</div>`;
  lect.forEach(r=>{
    const lib=libros[r.b];
    c += `<h2>${esc(encabezado(r))}</h2>`;
    const vs = recortar(lib && lib.caps[r.c], r);
    c += vs && vs.length ? cuerpoHTML(vs) : `<p>[No se pudo obtener este pasaje.]</p>`;
  });
  return xhtml(titulo,c);
}

/* Título del pasaje, con el rango de versículos si la lectura es parcial. */
function encabezado(r){
  const L=LIBROS[r.b-1];
  if(r.v1!=null) return `${L.nombre} ${r.c}:${r.v1}-${r.v2}`;
  return capsLibro(r.b)===1 ? L.nombre : `${L.nombre} ${r.c}`;
}

/* Deja solo los versículos pedidos cuando la lectura no es el capítulo entero. */
function recortar(versos,r){
  if(!versos || r.v1==null) return versos;
  return versos.filter(v => v.n>=r.v1 && v.n<=r.v2);
}

export function nombreArchivo(ext,plan){
  const g = S.grupos.map(x=>x.nombre).join("-").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-")
    .replace(/^-|-$/g,"").slice(0,40) || "plan";
  const v = infoVersion().abrev.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,24);
  return `plan-${g}-${plan.total}dias-${v}.${ext}`;
}

export async function generarEpub(plan,fechas,libros,onProgreso,onAviso){
  const zip = new JSZip();
  zip.file("mimetype","application/epub+zip",{compression:"STORE"});
  zip.file("META-INF/container.xml",
`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/contenido.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`);

  const O = zip.folder("OEBPS");
  O.file("estilo.css",hojaEstilo());

  const titulo = tituloPlan().titulo + ` — ${plan.total} días`;
  const uuid = "urn:uuid:"+((self.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,ch=>{
        const r=Math.random()*16|0; return (ch==="x"?r:(r&0x3|0x8)).toString(16);
      }));

  const manifiesto=[], lomo=[], nav=[];
  let orden=1, hayImgTapa=false;

  if(S.fmt.portada){
    const {titulo:nombrePlan, sub, categoria} = tituloPlan();
    const tit = esc(nombrePlan);
    const catHtml = categoria ? `<p class="cat">${esc(categoria)}</p>` : "";
    const estiloId = S.fmt.portadaEstilo || "actual";
    const estilo = estiloId!=="actual" ? " tapa-"+estiloId : "";
    const subHtml = sub ? `<p class="sub">${esc(sub)}</p>` : "";
    const rangoLargo = fechas ? `Del ${fLarga(fechas[0])}<br />al ${fLarga(fechas[fechas.length-1])}` : `${plan.total} días`;
    let img = "";
    if(estiloId==="ilustrada"){
      try{
        const id = S.fmt.portadaImagen || "creacion";
        const buf = await fetch(`img/portada-dore-${id}.jpg`).then(r=>r.arrayBuffer());
        O.file("portada.jpg", buf);
        manifiesto.push(`<item id="img-tapa" href="portada.jpg" media-type="image/jpeg"/>`);
        img = `<img src="portada.jpg" alt="" />`;
        hayImgTapa = true;
      }catch(e){
        if(onAviso) onAviso("No se pudo agregar la imagen de la portada (revisá la conexión); el resto del EPUB salió bien.");
      }
    }
    const cuerpo = estiloId==="moderno"
      ? `${catHtml}<h1>${tit}</h1>${subHtml}<p class="meta">${esc(infoVersion().nombre)} — ${rangoLargo}</p>`
      : `${img}${catHtml}<h1>${tit}</h1>${subHtml}<p>${esc(infoVersion().nombre)}</p><p>${rangoLargo}</p>`;
    O.file("tapa.xhtml",xhtml("Portada",`<div class="tapa${estilo}">${cuerpo}</div>`));
    manifiesto.push(`<item id="tapa" href="tapa.xhtml" media-type="application/xhtml+xml"/>`);
    lomo.push(`<itemref idref="tapa"/>`);
    nav.push({id:"tapa",src:"tapa.xhtml",t:"Portada",o:orden++});
  }

  const paginas=[];
  for(let i=0;i<plan.dias.length;i++){
    if(!plan.dias[i].length) continue;
    const id="d"+pad(i+1,4), arch=id+".xhtml";
    O.file(arch,paginaDia(i,plan.dias[i],fechas?fechas[i]:null,libros));
    const et = (fechas? fCorta(fechas[i])+" — " : "Día "+(i+1)+" — ") + referencia(plan.dias[i]).join("; ");
    paginas.push({id,arch,et});
  }

  if(S.fmt.indice){
    O.file("indice.xhtml",xhtml("Índice",
      `<h1>Índice</h1><div class="indice">`+
      paginas.map(p=>`<p><a href="${p.arch}">${esc(p.et)}</a></p>`).join("")+
      `</div>`));
    manifiesto.push(`<item id="indice" href="indice.xhtml" media-type="application/xhtml+xml"/>`);
    lomo.push(`<itemref idref="indice"/>`);
    nav.push({id:"indice",src:"indice.xhtml",t:"Índice",o:orden++});
  }

  paginas.forEach(p=>{
    manifiesto.push(`<item id="${p.id}" href="${p.arch}" media-type="application/xhtml+xml"/>`);
    lomo.push(`<itemref idref="${p.id}"/>`);
    nav.push({id:p.id,src:p.arch,t:p.et,o:orden++});
  });

  O.file("contenido.opf",
`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
    <dc:title>${esc(titulo)}</dc:title>
    <dc:creator opf:role="aut">${esc(infoVersion().nombre)}</dc:creator>
    <dc:language>es</dc:language>
    <dc:identifier id="BookId">${uuid}</dc:identifier>
    <dc:date>${new Date().toISOString().slice(0,10)}</dc:date>
    <dc:rights>${esc(esLocal()?"Uso personal.":"Texto bíblico de dominio público.")}</dc:rights>
${hayImgTapa ? '    <meta name="cover" content="img-tapa"/>\n' : ''}  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="estilo.css" media-type="text/css"/>
${manifiesto.map(m=>"    "+m).join("\n")}
  </manifest>
  <spine toc="ncx">
${lomo.map(m=>"    "+m).join("\n")}
  </spine>
</package>`);

  O.file("toc.ncx",
`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE ncx PUBLIC "-//NISO//DTD ncx 2005-1//EN" "http://www.daisy.org/z3986/2005/ncx-2005-1.dtd">
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${uuid}"/><meta name="dtb:depth" content="1"/>
  <meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head>
  <docTitle><text>${esc(titulo)}</text></docTitle>
  <navMap>
${nav.map(n=>`    <navPoint id="n${n.id}" playOrder="${n.o}"><navLabel><text>${esc(n.t)}</text></navLabel><content src="${n.src}"/></navPoint>`).join("\n")}
  </navMap>
</ncx>`);

  return zip.generateAsync({type:"blob",mimeType:"application/epub+zip",compression:"DEFLATE"},
    m=>{ if(onProgreso) onProgreso(m.percent); });
}

export function generarTxt(plan,fechas,libros){
  const lin=[];
  lin.push((S.grupos.map(g=>g.nombre).join(" · ")||"Plan de lectura").toUpperCase());
  lin.push(infoVersion().nombre+" — "+plan.total+" días");
  lin.push("");
  plan.dias.forEach((lect,i)=>{
    if(!lect.length) return;
    lin.push("");
    lin.push("=========================================");
    lin.push("DÍA "+(i+1)+(fechas?"  ·  "+fLarga(fechas[i]):""));
    lin.push(referencia(lect).join("  ·  "));
    lin.push("=========================================");
    lect.forEach(r=>{
      const lib=libros[r.b];
      lin.push("");
      lin.push(encabezado(r).toUpperCase());
      const vs = recortar(lib && lib.caps[r.c], r);
      if(!vs || !vs.length){ lin.push("[Pasaje no disponible]"); return; }
      if(S.fmt.parrafoVerso) vs.forEach(v=>lin.push((S.fmt.numeros==="no"?"":v.n+". ")+v.t));
      else lin.push(vs.map(v=>(S.fmt.numeros==="no"?"":v.n+" ")+v.t).join(" "));
    });
  });
  return new Blob([lin.join("\r\n")],{type:"text/plain;charset=utf-8"});
}
