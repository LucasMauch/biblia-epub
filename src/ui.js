/* Interfaz: formularios, vista previa del dispositivo y descargas.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */



import {
  LIBROS, VERSIONES, PLANTILLAS, CATEGORIAS, ATAJOS, DIAS_SEM, MESES, esc, PORTADAS_ILUSTRADAS
} from './datos.js';
import { S, usarLocal, esLocal, infoVersion, libroSirve, capsLibro, tituloPlan } from './estado.js';
import { armarPlan, capsGrupo, fechasDe, fCorta, fLarga, referencia } from './plan.js';
import { CACHE, traerLibro, traerTodo } from './fuentes.js';
import { Almacen } from './almacen.js';
import { parsearBiblia } from './importar.js';
import { cuerpoHTML } from './render.js';
import { generarEpub, generarTxt, nombreArchivo } from './epub.js';

let diaPrevia = 0;   // qué día del plan se está mirando en el lector

const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
let uid=0;

function cargarPlantilla(id){
  const p = PLANTILLAS.find(x=>x.id===id); if(!p) return;
  S.plantilla=id;
  S.tabla = p.tabla || null;
  if(p.grupos) S.grupos = p.grupos.map(g=>({id:++uid,nombre:g.nombre,libros:[...g.libros],cpd:g.cpd,rep:g.rep,orden:g.orden}));
  if(p.tipo){ S.tipo=p.tipo; $$("input[name=ritmo]").forEach(r=>r.checked = r.value===p.tipo); }
  S.dias=p.dias; $("#totalDias").value=p.dias;
  diaPrevia = 0;
  if(id==="libre") $("#plegableGrupos").open = true;
  S.semana = p.semana ? [...p.semana] : [0,1,2,3,4,5,6];
  pintarSemana();
  pintarPlantillas(); pintarGrupos(); recalcular();
}


function pintarVersiones(){
  const porIdioma = {};
  Object.entries(VERSIONES).forEach(([id,v])=>{ (porIdioma[v.idioma] ||= []).push([id,v]); });
  $("#version").innerHTML = Object.entries(porIdioma).map(([idioma,lista])=>
    `<optgroup label="${esc(idioma)}">`+
    lista.map(([id,v])=>`<option value="${id}">${esc(v.nombre)}</option>`).join("")+
    `</optgroup>`).join("");
  $("#version").value = esLocal() ? "valera" : S.version;
}

/* Etiqueta corta de cuánto dura la plantilla, para poder compararlas de un vistazo. */
function duracion(p){
  const d = p.dias;
  if(p.id==="provmes") return "sin fin";
  if(d>=730) return "2 años";
  if(d===365) return "1 año";
  if(p.semana && p.semana.length===5 && d>=250 && d<=270) return "1 año";
  if(d>=300) return Math.round(d/30)+" meses";
  if(d>=60) return Math.round(d/30)+" meses";
  if(d>=14) return d+" días";
  return d+" días";
}

function pintarPlantillas(){
  $("#plantillas").innerHTML = CATEGORIAS.map(([cat,rotulo])=>{
    const lista = PLANTILLAS.filter(p=>p.cat===cat);
    if(!lista.length) return "";
    return `<div class="grupo-chips"><h3 class="rotulo">${esc(rotulo)}</h3><div class="chips">`+
      lista.map(p=>`<button class="chip" type="button" data-p="${p.id}" aria-pressed="${p.id===S.plantilla}">${p.tit}<small>${p.sub}</small><span class="dur">${duracion(p)}</span></button>`).join("")+
      `</div></div>`;
  }).join("");
  $$("#plantillas .chip").forEach(b=>b.onclick=()=>cargarPlantilla(b.dataset.p));

  const actual = PLANTILLAS.find(p=>p.id===S.plantilla);
  const nota = $("#notaPlantilla");
  nota.textContent = actual && actual.detalle ? actual.detalle : "";
  nota.hidden = !nota.textContent;
}

function pintarGrupos(){
  const cont = $("#grupos");
  cont.innerHTML = S.grupos.map((g,gi)=>{
    let libs="", ult="";
    LIBROS.forEach(L=>{
      if(L.t!==ult){ ult=L.t; libs += `<div class="sep">${L.t==="AT"?"Antiguo Testamento":"Nuevo Testamento"}</div>`; }
      const hay = libroSirve(L.n);
      libs += `<button class="lib" type="button" data-g="${gi}" data-n="${L.n}" aria-pressed="${g.libros.includes(L.n)}"${hay?"":" disabled"} title="${L.nombre}${hay?" · "+capsLibro(L.n)+" cap.":" · no está en esta versión"}">${L.nombre}</button>`;
    });
    return `<div class="grupo">
      <div class="grupo-cab">
        <input type="text" value="${esc(g.nombre)}" data-nom="${gi}" aria-label="Nombre del grupo">
        <label class="mini">cap./día <input type="number" min="1" max="50" value="${g.cpd}" data-cpd="${gi}"></label>
        <label class="mini"><input type="checkbox" data-rep="${gi}" ${g.rep?"checked":""}> repetir</label>
        <button class="borrar" type="button" data-del="${gi}" aria-label="Quitar grupo" title="Quitar grupo">×</button>
      </div>
      <div class="grupo-cuerpo">
        <div class="atajos">${ATAJOS.map((a,ai)=>`<button class="atajo" type="button" data-at="${ai}" data-gi="${gi}">${a[0]}</button>`).join("")}</div>
        <div class="libros">${libs}</div>
        <div class="ayuda" data-cuenta="${gi}"></div>
      </div>
    </div>`;
  }).join("");

  $$("#grupos .lib").forEach(b=>b.onclick=()=>{
    const g=S.grupos[+b.dataset.g], n=+b.dataset.n;
    const i=g.libros.indexOf(n);
    if(i<0) g.libros.push(n); else g.libros.splice(i,1);
    b.setAttribute("aria-pressed", i<0);
    S.plantilla=null; pintarPlantillas(); actualizarCuentas(); recalcular();
  });
  $$("#grupos .atajo").forEach(b=>b.onclick=()=>{
    const g=S.grupos[+b.dataset.gi];
    g.libros=[...ATAJOS[+b.dataset.at][1]];
    S.plantilla=null; pintarPlantillas(); pintarGrupos(); recalcular();
  });
  $$("#grupos [data-nom]").forEach(i=>i.oninput=()=>{S.grupos[+i.dataset.nom].nombre=i.value; recalcular();});
  $$("#grupos [data-cpd]").forEach(i=>i.oninput=()=>{S.grupos[+i.dataset.cpd].cpd=Math.max(1,+i.value||1); recalcular();});
  $$("#grupos [data-rep]").forEach(i=>i.onchange=()=>{S.grupos[+i.dataset.rep].rep=i.checked; recalcular();});
  $$("#grupos [data-del]").forEach(b=>b.onclick=()=>{
    if(S.grupos.length<2) return;
    S.grupos.splice(+b.dataset.del,1); S.plantilla=null; pintarPlantillas(); pintarGrupos(); recalcular();
  });
  actualizarCuentas();
}

function actualizarCuentas(){
  S.grupos.forEach((g,gi)=>{
    const el=$(`#grupos [data-cuenta="${gi}"]`); if(!el) return;
    const c=capsGrupo(g).length;
    el.textContent = c ? `${g.libros.length} libro${g.libros.length===1?"":"s"} · ${c} capítulos` : "Sin libros elegidos.";
  });
}

function pintarSemana(){
  $("#semana").innerHTML = [1,2,3,4,5,6,0].map(d=>
    `<button class="dia-sem" type="button" data-d="${d}" aria-pressed="${S.semana.includes(d)}">${DIAS_SEM[d]}</button>`).join("");
  $$("#semana .dia-sem").forEach(b=>b.onclick=()=>{
    const d=+b.dataset.d, i=S.semana.indexOf(d);
    if(i<0) S.semana.push(d); else if(S.semana.length>1) S.semana.splice(i,1); else return;
    b.setAttribute("aria-pressed", i<0); recalcular();
  });
}

let PLAN=null, FECHAS=null;

function recalcular(){
  PLAN = armarPlan();
  FECHAS = fechasDe(PLAN.total);
  const caps = PLAN.dias.reduce((s,d)=>s+d.length,0);
  const conLect = PLAN.dias.filter(d=>d.length).length || 1;

  $("#rDias").textContent = PLAN.total ? PLAN.total.toLocaleString("es-AR") : "—";
  $("#rCaps").textContent = caps ? caps.toLocaleString("es-AR") : "—";
  $("#rProm").textContent = caps ? (caps/conLect).toFixed(1).replace(".",",") : "—";
  $("#rFin").textContent = FECHAS && FECHAS.length ? fCorta(FECHAS[FECHAS.length-1])+" "+FECHAS[FECHAS.length-1].getFullYear() : "—";

  const porPag = 640/ (S.fmt.tamano*S.fmt.tamano) * (S.fmt.parrafoVerso?0.72:1);
  const chars = caps*3400;
  $("#rPag").textContent = caps ? "~"+Math.round(chars/porPag).toLocaleString("es-AR") : "—";

  const info=$("#ritmoInfo");
  if(S.tipo==="dias" && caps) info.textContent = `≈ ${(caps/conLect).toFixed(1).replace(".",",")} capítulos por día.`;
  else info.textContent = "";

  const todosRepiten = S.grupos.length && S.grupos.every(g=>g.rep);
  $("#totalDias").disabled = !(S.tipo==="dias" || todosRepiten);

  const fija = !!S.tabla;
  $("#bloqueGrupos").hidden = fija;
  $("#fichaRitmo").hidden = fija;
  $("#campoEstiloPortada").hidden = !S.fmt.portada;
  $("#galeriaPortadas").hidden = !(S.fmt.portada && S.fmt.portadaEstilo==="ilustrada");

  pintarPrevia(); pintarPantalla(); if(!fija) actualizarCuentas();
  $("#btnEpub").disabled = $("#btnTxt").disabled = !caps;
  if(!caps) msg("Elegí al menos un libro para armar el plan.");
}

function pintarPrevia(){
  const tb=$("#tablaPrevia tbody");
  if(!PLAN.dias.length){
    tb.innerHTML=`<tr><td colspan="2" class="vacio">Elegí libros en el paso 2 y acá aparecen los primeros días.</td></tr>`;
    return;
  }
  const desde = Math.max(0, Math.min(diaPrevia-2, PLAN.dias.length-10));
  const n = Math.min(desde+10, PLAN.dias.length);
  let h="";
  for(let i=desde;i<n;i++){
    const et = FECHAS ? fCorta(FECHAS[i]) : "Día "+(i+1);
    h+=`<tr data-dia="${i}" aria-current="${i===diaPrevia}"><td class="d">${et}</td><td>${esc(referencia(PLAN.dias[i]).join(" · "))}</td></tr>`;
  }
  const restan = PLAN.dias.length-n;
  if(restan>0) h+=`<tr><td class="d">…</td><td style="color:var(--tinta-3)">y ${restan.toLocaleString("es-AR")} días más</td></tr>`;
  tb.innerHTML=h;
  tb.querySelectorAll("[data-dia]").forEach(f=>f.onclick=()=>verDia(+f.dataset.dia));
}

let muestraCache={clave:null,html:""};
function pintarPantalla(){
  const p=$("#pantalla");
  p.style.setProperty("--esc", S.fmt.tamano);
  const hay = PLAN.dias.length > 0;
  const conPortada = hay && S.fmt.portada;
  const piso = conPortada ? -1 : 0;
  diaPrevia = Math.min(Math.max(piso,diaPrevia), Math.max(piso,PLAN.dias.length-1));

  $("#diaAnterior").disabled = !hay || diaPrevia<=piso;
  $("#diaAnterior").title = (hay && conPortada && diaPrevia===0) ? "Ver la portada" : "Día anterior";
  $("#diaSiguiente").disabled = !hay || diaPrevia>=PLAN.dias.length-1;
  $("#contadorDia").textContent = !hay ? "Sin plan" : diaPrevia===-1 ? "Portada" : `Día ${diaPrevia+1} de ${PLAN.dias.length.toLocaleString("es-AR")}`;

  if(!hay){
    p.innerHTML=`<p class="p-tit">Todavía nada</p><p style="font-size:6.6px;color:#666">Elegí libros en el paso 2 y el día aparece acá.</p>`;
    return;
  }

  if(diaPrevia===-1){
    const {titulo, sub, categoria} = tituloPlan();
    const fin = FECHAS && FECHAS[FECHAS.length-1];
    const rango = FECHAS ? `Del ${esc(fCorta(FECHAS[0]))}<br>al ${esc(fCorta(fin)+" "+fin.getFullYear())}` : `${PLAN.total} días`;
    const rangoLinea = FECHAS ? `${esc(fCorta(FECHAS[0]))} – ${esc(fCorta(fin)+" "+fin.getFullYear())}` : `${PLAN.total} días`;
    const estilo = S.fmt.portadaEstilo;
    const catHtml = categoria ? `<p class="p-tapa-cat">${esc(categoria)}</p>` : "";
    const subHtml = sub ? `<p class="p-tapa-sub">${esc(sub)}</p>` : "";
    const img = PORTADAS_ILUSTRADAS.find(x=>x.id===S.fmt.portadaImagen) || PORTADAS_ILUSTRADAS[0];
    p.innerHTML =
      `<div class="p-tapa p-tapa-${esc(estilo)}">`+
      (estilo==="ilustrada"
        ? `<img class="p-tapa-img" src="img/portada-dore-${esc(img.id)}.jpg" alt="" />`+
          catHtml+
          `<p class="p-tapa-tit">${esc(titulo)}</p>`+
          `<p class="p-tapa-ver">${esc(infoVersion().nombre)}</p>`
        : estilo==="moderno"
        ? catHtml+`<p class="p-tapa-tit">${esc(titulo)}</p>`+subHtml+
          `<p class="p-tapa-meta">${esc(infoVersion().nombre)} · ${rangoLinea}</p>`
        : catHtml+`<p class="p-tapa-tit">${esc(titulo)}</p>`+subHtml+
          `<p class="p-tapa-ver">${esc(infoVersion().nombre)}</p>`+
          `<p class="p-tapa-rango">${rango}</p>`)+
      `</div>`;
    return;
  }

  const lect=PLAN.dias[diaPrevia];
  const refs=referencia(lect);
  const r0=lect[0], L0=LIBROS[r0.b-1];
  const cap0 = r0.v1!=null ? `${L0.nombre} ${r0.c}:${r0.v1}-${r0.v2}`
             : capsLibro(r0.b)===1 ? L0.nombre : `${L0.nombre} ${r0.c}`;
  const fecha = FECHAS ? fLarga(FECHAS[diaPrevia]) : infoVersion().abrev;

  p.innerHTML =
    `<p class="p-tit">Día ${diaPrevia+1}</p>`+
    `<p class="p-fecha">${esc(fecha)}</p>`+
    (S.fmt.resumen?`<div class="p-lista">${refs.map(r=>`<div>${esc(r)}</div>`).join("")}</div>`:"")+
    `<p class="p-cap">${esc(cap0)}</p>`+
    (muestraCache.html || `<p style="color:#777">Buscando el texto…</p>`)+
    `<div class="p-fade"></div>`;
  pedirMuestra();
}

/* Los paneles de tinta electrónica invierten a negro al pasar de página.
   Reproducirlo hace que la maqueta se sienta como el aparato de verdad. */
function destello(){
  const f=$("#pantallaFlash"); if(!f) return;
  if(self.matchMedia && self.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  f.classList.remove("activo");
  void f.offsetWidth;
  f.classList.add("activo");
}

function verDia(n){
  const piso = S.fmt.portada ? -1 : 0;
  const tope = PLAN.dias.length-1;
  const nuevo = Math.min(Math.max(piso,n), Math.max(piso,tope));
  if(nuevo===diaPrevia) return;
  diaPrevia = nuevo;
  destello();
  pintarPantalla();
  pintarPrevia();
}

let muestraTimer=null;
function pedirMuestra(){
  if(!PLAN.dias.length || !PLAN.dias[diaPrevia]) return;
  const r=PLAN.dias[diaPrevia][0];
  const clave=`${S.version}:${r.b}:${r.c}:${r.v1||""}:${S.fmt.numeros}:${S.fmt.parrafoVerso}`;
  if(muestraCache.clave===clave) return;
  clearTimeout(muestraTimer);
  muestraTimer=setTimeout(async()=>{
    try{
      const libro=await traerLibro(S.version,r.b);
      const cap=libro.caps[r.c];
      if(!cap) return;
      const desde = r.v1!=null ? cap.filter(v=>v.n>=r.v1 && v.n<=r.v2) : cap;
      const vs=desde.slice(0,14);
      muestraCache={clave,html:cuerpoHTML(vs,true)};
      pintarPantalla();
    }catch(e){ muestraCache={clave,html:`<p style="color:#777">No se pudo traer el texto. Revisá la conexión.</p>`}; pintarPantalla(); }
  },420);
}

const barra = p => $("#barra").style.width = Math.min(100,Math.max(0,p))+"%";
function msg(t,err){ const e=$("#estado"); e.textContent=t; e.classList.toggle("err",!!err); }

function bajar(blob,nombre){
  const u=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=u; a.download=nombre; document.body.appendChild(a); a.click();
  setTimeout(()=>{URL.revokeObjectURL(u); a.remove();},2000);
}

let ocupado=false;
async function generar(formato){
  if(ocupado) return;
  const totalLect = PLAN.dias.reduce((s,d)=>s+d.length,0);
  if(!totalLect){ msg("No hay lecturas en el plan.",true); return; }
  if(totalLect>6000 && !confirm(`El plan tiene ${totalLect.toLocaleString("es-AR")} capítulos y el archivo va a ser grande. ¿Seguimos?`)) return;

  ocupado=true;
  $("#btnEpub").disabled=$("#btnTxt").disabled=true;
  try{
    const nums=[...new Set(PLAN.dias.flat().map(r=>r.b))].sort((a,b)=>a-b);
    msg(`Trayendo ${nums.length} libro${nums.length===1?"":"s"}…`);
    barra(2);
    const faltan = await traerTodo(nums,(h,t)=>{
      barra(2+ h/t*55);
      msg(`Trayendo texto… ${h} de ${t} libros.`);
    });
    if(faltan.length===nums.length) throw new Error("No se pudo descargar ningún libro. Revisá la conexión a internet.");
    if(faltan.length) msg(`Faltaron ${faltan.length} libro(s): ${faltan.map(n=>LIBROS[n-1].nombre).join(", ")}. Sigo con el resto.`,true);

    const libros={}; nums.forEach(n=>{ if(CACHE[S.version+":"+n]) libros[n]=CACHE[S.version+":"+n]; });

    msg("Armando el archivo…"); barra(60);
    let blob,nombre,avisoPortada=null;
    if(formato==="epub"){
      blob=await generarEpub(PLAN,FECHAS,libros,pc=>barra(60+pc*0.4),a=>avisoPortada=a);
      nombre=nombreArchivo("epub",PLAN);
    }
    else { blob=generarTxt(PLAN,FECHAS,libros); nombre=nombreArchivo("txt",PLAN); barra(100); }

    bajar(blob,nombre);
    barra(100);
    const mb=(blob.size/1048576);
    const tam = mb<1?Math.round(blob.size/1024)+" KB":mb.toFixed(1).replace(".",",")+" MB";
    msg(avisoPortada ? `Listo: ${nombre} · ${tam}. ${avisoPortada}` : `Listo: ${nombre} · ${tam}`, !!avisoPortada);
  }catch(e){
    msg(e.message||"Algo falló al generar el archivo.",true);
    barra(0);
  }finally{
    ocupado=false;
    $("#btnEpub").disabled=$("#btnTxt").disabled=false;
    setTimeout(()=>barra(0),2600);
  }
}

/* ---------- biblias propias ---------- */
let META = [];             // [{clave, nombre, libros, capitulos, versiculos, bytes}]

/* --- importación --- */
async function importarTexto(texto,nombreArchivo){
  const {meta,datos} = parsearBiblia(texto,nombreArchivo);
  const repetida = META.find(m=>m.nombre===meta.nombre);
  if(repetida) await Almacen.borrar(repetida.clave);
  await Almacen.guardar(meta.clave,meta,datos);
  META = await Almacen.listar();
  pintarMias();
  return meta;
}

function estadoImp(t,err){
  const e=$("#estadoImport"); e.textContent=t; e.style.color = err?"var(--rubrica)":"";
}
const espera = ()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));

async function recibirArchivos(lista){
  const archivos=[...lista];
  if(!archivos.length) return;
  let ok=0, fallos=[];
  for(const f of archivos){
    try{
      if(/\.zip$/i.test(f.name)){ await abrirZip(f); continue; }
      estadoImp(`Leyendo ${f.name}…`); await espera();
      const meta = await importarTexto(await f.text(), f.name);
      ok++;
      estadoImp(`${meta.nombre}: ${meta.libros} libros, ${meta.capitulos.toLocaleString("es-AR")} capítulos.`);
    }catch(e){ fallos.push(f.name+" ("+e.message+")"); }
  }
  if(fallos.length) estadoImp("No se pudo leer: "+fallos.join("; "),true);
  else if(ok) estadoImp(`Listo. ${ok===1?"Guardada":"Guardadas"} en este navegador.`);
}

async function abrirZip(archivo){
  estadoImp(`Abriendo ${archivo.name}…`); await espera();
  const zip = await JSZip.loadAsync(archivo);
  const entradas = Object.values(zip.files).filter(f=>!f.dir && /\.(xmm|xml)$/i.test(f.name));
  if(!entradas.length){ estadoImp("El ZIP no trae archivos .xmm ni .xml.",true); return; }
  const cont = $("#eleccionZip");
  cont.innerHTML =
    `<div class="eleccion">`+
    entradas.map((f,i)=>`<label><input type="checkbox" data-z="${i}"> ${esc(f.name.split("/").pop())} <span style="color:var(--tinta-3);font-size:11px">${Math.round((f._data?f._data.uncompressedSize:0)/1048576*10)/10||"?"} MB</span></label>`).join("")+
    `</div><button class="btn" type="button" id="impSel" style="margin-top:8px">Importar lo marcado</button>`;
  $("#impSel").onclick = async()=>{
    const elegidos = [...cont.querySelectorAll("input:checked")].map(i=>entradas[+i.dataset.z]);
    if(!elegidos.length){ estadoImp("Marcá al menos una versión.",true); return; }
    $("#impSel").disabled=true;
    for(const f of elegidos){
      try{
        estadoImp(`Leyendo ${f.name.split("/").pop()}…`); await espera();
        const meta = await importarTexto(await f.async("string"), f.name.split("/").pop());
        estadoImp(`${meta.nombre}: ${meta.capitulos.toLocaleString("es-AR")} capítulos.`);
      }catch(e){ estadoImp(f.name+": "+e.message,true); }
    }
    cont.innerHTML="";
    estadoImp("Listo. Elegí abajo cuál usar.");
  };
  estadoImp(`${entradas.length} archivos dentro del ZIP. Marcá los que quieras.`);
}

function pintarMias(){
  const cont=$("#listaMias");
  if(!META.length){
    cont.innerHTML = `<p class="vacio">Todavía no cargaste ninguna.</p>`;
    return;
  }
  cont.innerHTML = META.map(m=>{
    const act = S.version==="local:"+m.clave;
    return `<div style="display:flex;gap:4px;align-items:stretch">
      <button class="mia" type="button" data-sel="${m.clave}" aria-pressed="${act}">
        <span class="nom">${esc(m.nombre)}</span>
        <span class="det">${m.libros} libros · ${m.capitulos.toLocaleString("es-AR")} cap.</span>
      </button>
      <button class="borrar" type="button" data-borrar="${m.clave}" title="Quitar ${esc(m.nombre)}" aria-label="Quitar ${esc(m.nombre)}">×</button>
    </div>`;
  }).join("");
  cont.querySelectorAll("[data-sel]").forEach(b=>b.onclick=()=>elegirLocal(b.dataset.sel));
  cont.querySelectorAll("[data-borrar]").forEach(b=>b.onclick=async ()=>{
    const clave=b.dataset.borrar;
    await Almacen.borrar(clave);
    META = await Almacen.listar();
    if(S.version==="local:"+clave){ S.version="valera"; usarLocal(null); $("#version").value="valera"; verPanel("pub"); }
    Object.keys(CACHE).forEach(k=>{ if(k.startsWith("local:")) delete CACHE[k]; });
    pintarMias(); pintarGrupos(); recalcular();
  });
}

async function elegirLocal(clave){
  const meta = META.find(m=>m.clave===clave); if(!meta) return;
  estadoImp("Cargando "+meta.nombre+"…"); await espera();
  const datos = await Almacen.leer(clave);
  if(!datos){ estadoImp("No se pudo recuperar esa versión. Volvé a importarla.",true); return; }
  usarLocal({clave, nombre:meta.nombre, libros:datos.libros, caps:datos.caps});
  S.version = "local:"+clave;
  Object.keys(CACHE).forEach(k=>{ if(k.startsWith("local:")) delete CACHE[k]; });
  muestraCache={clave:null,html:""};
  estadoImp("Usando "+meta.nombre+".");
  pintarMias(); pintarGrupos(); recalcular();
}

function verPanel(cual){
  const mias = cual==="mias";
  $("#pestPub").setAttribute("aria-pressed",!mias);
  $("#pestMias").setAttribute("aria-pressed",mias);
  $("#panelPub").hidden = mias;
  $("#panelMias").hidden = !mias;
}

function conectar(){
  $("#version").onchange = e=>{
    S.version=e.target.value; usarLocal(null);
    $("#ayudaVersion").textContent=VERSIONES[S.version].nota;
    muestraCache={clave:null,html:""};
    pintarMias(); pintarGrupos(); recalcular();
  };

  $("#pestPub").onclick = ()=>{
    verPanel("pub"); pintarVersiones();
    if(esLocal()){ S.version=$("#version").value; usarLocal(null);
      $("#ayudaVersion").textContent=VERSIONES[S.version].nota;
      muestraCache={clave:null,html:""}; pintarMias(); pintarGrupos(); recalcular(); }
  };
  $("#pestMias").onclick = ()=>verPanel("mias");
  $("#elegir").onclick = ()=>$("#archivos").click();
  $("#archivos").onchange = e=>{ recibirArchivos(e.target.files); e.target.value=""; };

  const zona=$("#zona");
  ["dragenter","dragover"].forEach(ev=>zona.addEventListener(ev,e=>{
    e.preventDefault(); zona.classList.add("encima");
  }));
  ["dragleave","drop"].forEach(ev=>zona.addEventListener(ev,e=>{
    e.preventDefault(); zona.classList.remove("encima");
  }));
  zona.addEventListener("drop",e=>recibirArchivos(e.dataTransfer.files));
  $("#addGrupo").onclick = ()=>{
    S.grupos.push({id:++uid,nombre:"Grupo "+(S.grupos.length+1),libros:[],cpd:1,rep:false});
    S.plantilla=null; pintarPlantillas(); pintarGrupos(); recalcular();
  };
  $$("input[name=ritmo]").forEach(r=>r.onchange=()=>{ S.tipo=r.value; recalcular(); });
  $("#totalDias").oninput = e=>{ S.dias=Math.max(1,Math.min(3650,+e.target.value||1)); recalcular(); };
  $("#usarFechas").onchange = e=>{
    S.usarFechas=e.target.checked;
    $("#bloqueFechas").style.display=e.target.checked?"":"none";
    recalcular();
  };
  $("#fechaInicio").onchange = e=>{ S.inicio=e.target.value||S.inicio; recalcular(); };

  $("#tamano").onchange = e=>{ S.fmt.tamano=parseFloat(e.target.value); recalcular(); };
  $("#numeros").onchange = e=>{ S.fmt.numeros=e.target.value; muestraCache={clave:null,html:""}; recalcular(); };
  const chk = (id,k)=>$("#"+id).onchange = e=>{ S.fmt[k]=e.target.checked; muestraCache={clave:null,html:""}; recalcular(); };
  chk("parrafoVerso","parrafoVerso"); chk("justificado","justificado");
  chk("conPortada","portada"); chk("conIndice","indice"); chk("conResumen","resumen");
  $("#estiloPortada").onchange = e=>{
    S.fmt.portadaEstilo=e.target.value;
    $("#ayudaIlustrada").hidden = e.target.value!=="ilustrada";
    recalcular();
  };

  $("#diaAnterior").onclick = ()=>verDia(diaPrevia-1);
  $("#diaSiguiente").onclick = ()=>verDia(diaPrevia+1);

  $("#girarX4").onclick = ()=>{
    const horizontal = $(".x4").classList.toggle("horizontal");
    const b = $("#girarX4");
    b.setAttribute("aria-pressed", horizontal);
    b.querySelector("span").textContent = horizontal ? "Ver vertical" : "Ver horizontal";
  };

  $("#btnEpub").onclick = ()=>generar("epub");
  $("#btnTxt").onclick = ()=>generar("txt");
}

function pintarGaleria(){
  const g = $("#galeriaPortadas");
  g.innerHTML = PORTADAS_ILUSTRADAS.map(p=>
    `<button class="miniatura" type="button" data-img="${p.id}" aria-pressed="${p.id===S.fmt.portadaImagen}" title="${esc(p.tit)} — ${esc(p.ref)}">`+
    `<img src="img/mini-${p.id}.jpg" alt="" loading="lazy" />`+
    `</button>`
  ).join("");
  g.querySelectorAll("[data-img]").forEach(b=>b.onclick=()=>{
    S.fmt.portadaImagen = b.dataset.img;
    g.querySelectorAll("[data-img]").forEach(x=>x.setAttribute("aria-pressed", x===b));
    pintarPantalla();
  });
}

(function inicio(){
  $("#fechaInicio").value = S.inicio;
  pintarVersiones();
  $("#ayudaVersion").textContent = VERSIONES[S.version].nota;
  pintarSemana();
  pintarGaleria();
  conectar();
  cargarPlantilla("anio");
  Almacen.listar().then(m=>{ META=m||[]; pintarMias(); }).catch(()=>{ META=[]; pintarMias(); });
})();