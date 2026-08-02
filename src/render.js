/* Maquetado de versículos, compartido por la vista previa y el EPUB.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { S } from './estado.js';
import { esc } from './datos.js';

export function cuerpoHTML(versos,previa){
  const num=v=>{
    if(S.fmt.numeros==="no") return "";
    if(S.fmt.numeros==="corch") return `[${v.n}] `;
    return `<sup>${v.n}</sup>`;
  };
  if(S.fmt.parrafoVerso) return versos.map(v=>`<p>${num(v)}${esc(v.t)}</p>`).join("");
  return `<p>${versos.map(v=>num(v)+esc(v.t)).join(" ")}</p>`;
}
