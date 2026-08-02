/* Descarga de texto bíblico: getBible para las versiones públicas, memoria para las propias.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { LIBROS } from './datos.js';
import { S, LOCAL_ACTIVA } from './estado.js';

export const CACHE = {};
const FUENTES = [
  (v,n)=>`https://api.getbible.net/v2/${v}/${n}.json`,
  (v,n)=>`https://cdn.jsdelivr.net/gh/getbible/v2@master/${v}/${n}.json`,
  (v,n)=>`https://raw.githubusercontent.com/getbible/v2/master/${v}/${n}.json`
];
const limpiar = t => String(t||"").replace(/<[^>]*>/g,"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim();

let FUENTE_OK = null;  // una vez que una fuente responde, seguimos con esa

export async function traerLibro(v,n){
  const k=v+":"+n;
  if(CACHE[k]) return CACHE[k];

  if(v.startsWith("local:")){
    const b = LOCAL_ACTIVA && LOCAL_ACTIVA.libros[n];
    if(!b) throw new Error("El libro no está en esta versión");
    const caps={};
    Object.keys(b).forEach(c=>{ caps[c]=b[c].map(par=>({n:par[0],t:par[1]})); });
    const out={nombre:LIBROS[n-1].nombre,caps};
    CACHE[k]=out; return out;
  }

  let ultimo;
  const orden = FUENTE_OK!==null ? [FUENTES[FUENTE_OK],...FUENTES.filter((_,i)=>i!==FUENTE_OK)] : FUENTES;
  for(const f of orden){
    try{
      const r = await fetch(f(v,n));
      if(!r.ok) throw new Error("HTTP "+r.status);
      const j = await r.json();
      const caps={};
      (j.chapters||[]).forEach(c=>{
        caps[c.chapter]=(c.verses||[]).map(x=>({n:x.verse,t:limpiar(x.text)})).filter(x=>x.t);
      });
      if(!Object.keys(caps).length) throw new Error("vacío");
      const out={nombre:LIBROS[n-1].nombre,caps};
      FUENTE_OK = FUENTES.indexOf(f);
      CACHE[k]=out; return out;
    }catch(e){ ultimo=e; }
  }
  throw ultimo||new Error("sin fuente");
}

export async function traerTodo(nums,onprog){
  const cola=[...nums], faltan=[]; let hechos=0;
  const worker = async()=>{
    while(cola.length){
      const n=cola.shift();
      try{ await traerLibro(S.version,n); }
      catch(e){ faltan.push(n); }
      onprog(++hechos,nums.length);
    }
  };
  await Promise.all([0,1,2,3].map(worker));
  return faltan;
}
