/* Armado del plan: agrupación de capítulos, calendario y referencias.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

import { LIBROS, DIAS_SEM, DIAS_LARGO, MESES, MESES_L } from './datos.js';
import { S, libroSirve, capsLibro } from './estado.js';
import { TABLAS, expandirDia } from './tablas.js';

export function capsGrupo(g){
  const out=[];
  /* Por defecto los libros van en orden bíblico. Con orden:"dado" se respeta
     la lista tal como viene, que es lo que necesitan los planes históricos. */
  const libros = g.orden==="dado" ? [...g.libros] : [...g.libros].sort((a,b)=>a-b);
  libros.filter(libroSirve).forEach(n=>{
    const total=capsLibro(n);
    for(let c=1;c<=total;c++) out.push({b:n,c});
  });
  return out;
}

export function armarPlan(){
  /* Planes de calendario fijo: la tabla manda, no hay grupos ni ritmo. */
  if(S.tabla && TABLAS[S.tabla]){
    const dias = TABLAS[S.tabla]
      .map(renglon => expandirDia(renglon).filter(r => libroSirve(r.b) && r.c <= capsLibro(r.b)))
      .filter(d => d.length);
    return {dias, total:dias.length};
  }

  const listas = S.grupos.map(g=>({g,caps:capsGrupo(g)})).filter(l=>l.caps.length);
  if(!listas.length) return {dias:[],total:0};

  let total;
  if(S.tipo==="dias") total = Math.max(1,S.dias);
  else {
    const fijos = listas.filter(l=>!l.g.rep);
    total = fijos.length
      ? Math.max(...fijos.map(l=>Math.ceil(l.caps.length/l.g.cpd)))
      : Math.max(1,S.dias);
  }
  total = Math.min(total, 3650);

  const dias=[];
  for(let d=0; d<total; d++){
    const lect=[];
    listas.forEach(l=>{
      const N=l.caps.length;
      if(l.g.rep){
        const ini=d*l.g.cpd;
        for(let i=ini;i<ini+l.g.cpd;i++) lect.push({...l.caps[i%N],grupo:l.g.nombre});
      } else if(S.tipo==="dias"){
        const ini=Math.floor(d*N/total), fin=Math.floor((d+1)*N/total);
        for(let i=ini;i<fin;i++) lect.push({...l.caps[i],grupo:l.g.nombre});
      } else {
        const ini=d*l.g.cpd;
        for(let i=ini;i<ini+l.g.cpd && i<N;i++) lect.push({...l.caps[i],grupo:l.g.nombre});
      }
    });
    if(lect.length) dias.push(lect);
  }
  return {dias,total:dias.length};
}

export function fechasDe(total){
  if(!S.usarFechas) return null;
  const out=[];
  const [a,m,d]=S.inicio.split("-").map(Number);
  let cur=new Date(a,m-1,d), guarda=0;
  while(out.length<total && guarda++<40000){
    if(S.semana.includes(cur.getDay())) out.push(new Date(cur));
    cur.setDate(cur.getDate()+1);
  }
  return out;
}
export const fCorta = f=>`${DIAS_SEM[f.getDay()]} ${f.getDate()} ${MESES[f.getMonth()]}`;
export const fLarga = f=>`${DIAS_LARGO[f.getDay()]} ${f.getDate()} de ${MESES_L[f.getMonth()]} de ${f.getFullYear()}`;

export function referencia(lect){
  const partes=[]; let cur=null;
  lect.forEach(r=>{
    const suelto = r.v1!=null;
    if(!suelto && cur && !cur.v1 && cur.b===r.b && r.c===cur.fin+1) cur.fin=r.c;
    else { if(cur) partes.push(cur); cur={b:r.b, ini:r.c, fin:r.c, v1:r.v1, v2:r.v2}; }
  });
  if(cur) partes.push(cur);
  return partes.map(p=>{
    const L=LIBROS[p.b-1];
    if(p.v1!=null) return `${L.nombre} ${p.ini}:${p.v1}–${p.v2}`;
    if(capsLibro(p.b)===1) return L.nombre;
    return L.nombre+" "+(p.ini===p.fin?p.ini:p.ini+"–"+p.fin);
  });
}
