/* Estado de la aplicación y consultas que dependen de la versión activa.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { LIBROS, VERSIONES, PLANTILLAS, CATEGORIAS } from './datos.js';

export const S = {
  version:"valera",
  plantilla:"anio",
  grupos:[],
  tipo:"dias",
  dias:365,
  tabla:null,
  usarFechas:true,
  inicio:new Date().toISOString().slice(0,10),
  semana:[0,1,2,3,4,5,6],
  fmt:{tamano:1,numeros:"sup",parrafoVerso:false,justificado:false,portada:true,portadaEstilo:"actual",portadaImagen:"creacion",indice:true,resumen:true}
};

/* Biblia propia en uso: {clave, nombre, libros, caps} */
export let LOCAL_ACTIVA = null;
export function usarLocal(b){ LOCAL_ACTIVA = b; }

export function esLocal(){ return S.version.startsWith("local:"); }

export function infoVersion(){
  if(esLocal()){
    const L=LOCAL_ACTIVA;
    return {nombre:L?L.nombre:"Biblia propia", abrev:L?L.nombre:"propia", nota:"", idioma:"Propia", libros:null};
  }
  return VERSIONES[S.version];
}

export function libroSirve(n){
  if(esLocal()) return !!(LOCAL_ACTIVA && LOCAL_ACTIVA.libros[n]);
  const v = VERSIONES[S.version];
  return v.libros ? v.libros.includes(n) : true;
}

/* Cantidad de capítulos: si hay una biblia propia activa, mandan sus datos. */
export function capsLibro(n){
  if(esLocal() && LOCAL_ACTIVA && LOCAL_ACTIVA.caps[n]) return LOCAL_ACTIVA.caps[n];
  return LIBROS[n-1].caps;
}

/* Título, bajada y categoría para la portada: si hay una plantilla conocida
   activa, usa su nombre descriptivo ("Nuevo Testamento en 90 días") y su
   categoría ("Nuevo Testamento") en vez de solo los nombres crudos de los
   grupos de lectura ("Nuevo Testamento"), para que la tapa deje claro de
   qué alcance es el plan (toda la Biblia, solo NT, una porción, etc). */
export function tituloPlan(){
  const p = S.plantilla && PLANTILLAS.find(x=>x.id===S.plantilla);
  if(p){
    const cat = CATEGORIAS.find(c=>c[0]===p.cat);
    return {titulo:p.tit, sub:p.sub||"", categoria:cat?cat[1]:""};
  }
  return {titulo:S.grupos.map(g=>g.nombre).join(" · ")||"Plan de lectura", sub:"", categoria:""};
}

