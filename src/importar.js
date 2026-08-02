/* Lectura de biblias en XML: formato .xmm (OpenLP/OpenSong) y Zefania.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { LIBROS } from './datos.js';

/* --- reconocimiento de nombres de libro --- */
const normal = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/^([1-3])\s*[oa°ºra]*\s*/,"$1 ").replace(/^(i{1,3})\s+/,(m,r)=>r.length+" ")
  .replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ").trim();

const ALIAS = {};
LIBROS.forEach(L=>{ ALIAS[normal(L.nombre)] = L.n; });
[["genesis",1],["exodo",2],["levitico",3],["numeros",4],["deuteronomio",5],["josue",6],
 ["rut",8],["ruth",8],["1 reyes",11],["2 reyes",12],["1 cronicas",13],["2 cronicas",14],
 ["esdras",15],["nehemias",16],["ester",17],["esther",17],["job",18],["salmo",19],["salmos",19],
 ["proverbios",20],["eclesiastes",21],["qohelet",21],["cantares",22],["cantar de los cantares",22],
 ["cantar de cantares",22],["cantico de los canticos",22],["isaias",23],["jeremias",24],
 ["lamentaciones",25],["ezequiel",26],["daniel",27],["oseas",28],["joel",29],["amos",30],
 ["abdias",31],["jonas",32],["miqueas",33],["nahum",34],["habacuc",35],["sofonias",36],
 ["hageo",37],["ageo",37],["zacarias",38],["malaquias",39],["mateo",40],["marcos",41],
 ["lucas",42],["juan",43],["hechos",44],["hechos de los apostoles",44],["romanos",45],
 ["galatas",48],["efesios",49],["filipenses",50],["colosenses",51],["filemon",57],
 ["hebreos",58],["santiago",59],["judas",65],["apocalipsis",66],["revelacion",66]
].forEach(([k,v])=>ALIAS[k]=v);

/* --- lectura de .xmm / Zefania --- */
export function parsearBiblia(texto,nombreArchivo){
  texto = String(texto).replace(/^\uFEFF/,"").replace(/^\s+(?=<\?xml)/,"");
  const doc = new DOMParser().parseFromString(texto,"application/xml");
  if(doc.querySelector("parsererror")) throw new Error("el XML está mal formado");

  let nodosLibro = [...doc.querySelectorAll("b")];
  let attrLibro="n", attrCap="n", attrVer="n", selCap="c", selVer="v";
  if(!nodosLibro.length){
    nodosLibro = [...doc.querySelectorAll("BIBLEBOOK")];
    attrLibro="bname"; attrCap="cnumber"; attrVer="vnumber"; selCap="CHAPTER"; selVer="VERS";
  }
  if(!nodosLibro.length) throw new Error("no parece una biblia en XML");

  const porOrden = nodosLibro.length===66;
  const libros={}, caps={};
  let totalCaps=0, totalVers=0, sinReconocer=[];

  nodosLibro.forEach((nb,i)=>{
    const rotulo = nb.getAttribute(attrLibro) || nb.getAttribute("bname") || "";
    let n = ALIAS[normal(rotulo)];
    if(n==null && porOrden) n = i+1;
    if(n==null){ sinReconocer.push(rotulo||("libro "+(i+1))); return; }

    const capitulos={};
    nb.querySelectorAll(selCap).forEach(nc=>{
      const c = parseInt(nc.getAttribute(attrCap),10);
      if(!c) return;
      const versos=[];
      nc.querySelectorAll(selVer).forEach(nv=>{
        const v = parseInt(nv.getAttribute(attrVer),10);
        const t = (nv.textContent||"").replace(/\s+/g," ").trim();
        if(v && t) versos.push([v,t]);
      });
      if(versos.length){ capitulos[c]=versos; totalVers+=versos.length; }
    });
    const cuantos = Object.keys(capitulos).length;
    if(cuantos){ libros[n]=capitulos; caps[n]=cuantos; totalCaps+=cuantos; }
  });

  if(!Object.keys(libros).length) throw new Error("no se encontró ningún libro reconocible");

  const nombre = (doc.querySelector("bible")?.getAttribute("name")
    || doc.querySelector("INFORMATION > title")?.textContent
    || nombreArchivo.replace(/\.(xmm|xml)$/i,"")).trim();

  return {
    meta:{clave:"b"+Date.now()+Math.random().toString(36).slice(2,6), nombre,
          libros:Object.keys(libros).length, capitulos:totalCaps, versiculos:totalVers,
          bytes:texto.length, sinReconocer},
    datos:{libros,caps}
  };
}
