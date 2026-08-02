/* Datos fijos: canon, versiones públicas y plantillas de plan.
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

const LIBROS = [
 ["Génesis",50,"AT"],["Éxodo",40,"AT"],["Levítico",27,"AT"],["Números",36,"AT"],["Deuteronomio",34,"AT"],
 ["Josué",24,"AT"],["Jueces",21,"AT"],["Rut",4,"AT"],["1 Samuel",31,"AT"],["2 Samuel",24,"AT"],
 ["1 Reyes",22,"AT"],["2 Reyes",25,"AT"],["1 Crónicas",29,"AT"],["2 Crónicas",36,"AT"],["Esdras",10,"AT"],
 ["Nehemías",13,"AT"],["Ester",10,"AT"],["Job",42,"AT"],["Salmos",150,"AT"],["Proverbios",31,"AT"],
 ["Eclesiastés",12,"AT"],["Cantares",8,"AT"],["Isaías",66,"AT"],["Jeremías",52,"AT"],["Lamentaciones",5,"AT"],
 ["Ezequiel",48,"AT"],["Daniel",12,"AT"],["Oseas",14,"AT"],["Joel",3,"AT"],["Amós",9,"AT"],
 ["Abdías",1,"AT"],["Jonás",4,"AT"],["Miqueas",7,"AT"],["Nahúm",3,"AT"],["Habacuc",3,"AT"],
 ["Sofonías",3,"AT"],["Hageo",2,"AT"],["Zacarías",14,"AT"],["Malaquías",4,"AT"],
 ["Mateo",28,"NT"],["Marcos",16,"NT"],["Lucas",24,"NT"],["Juan",21,"NT"],["Hechos",28,"NT"],
 ["Romanos",16,"NT"],["1 Corintios",16,"NT"],["2 Corintios",13,"NT"],["Gálatas",6,"NT"],["Efesios",6,"NT"],
 ["Filipenses",4,"NT"],["Colosenses",4,"NT"],["1 Tesalonicenses",5,"NT"],["2 Tesalonicenses",3,"NT"],
 ["1 Timoteo",6,"NT"],["2 Timoteo",4,"NT"],["Tito",3,"NT"],["Filemón",1,"NT"],["Hebreos",13,"NT"],
 ["Santiago",5,"NT"],["1 Pedro",5,"NT"],["2 Pedro",3,"NT"],["1 Juan",5,"NT"],["2 Juan",1,"NT"],
 ["3 Juan",1,"NT"],["Judas",1,"NT"],["Apocalipsis",22,"NT"]
].map((x,i)=>({n:i+1,nombre:x[0],caps:x[1],t:x[2]}));

const CORTO = {19:"Sal",20:"Pr",1:"Gn",40:"Mt"};
const rango=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r;};
const AT = rango(1,39), NT = rango(40,66);
const PENT = rango(1,5), HIST = rango(6,17), POET = rango(18,22), PROF = rango(23,39);
const EVANG = [40,41,42,43], PABLO = rango(45,57), SALMOS=[19], PROV=[20];
const AT_SIN_SP = AT.filter(n=>n!==19&&n!==20);

const SAPIENCIALES = [18,19,20,21,22], HISTORIA = rango(6,17);

/* Orden histórico aproximado, a nivel de libro. No es un plan cronológico
   versículo por versículo: es el orden en que los libros cuentan la historia. */
const CRONOLOGICO = [
  1,18,2,3,4,5,6,7,8,9,10,13,19,20,21,22,11,14,30,31,32,28,33,23,12,34,36,35,
  24,25,26,27,37,38,15,17,16,29,39,
  41,40,42,44,59,52,53,48,46,47,45,49,50,51,57,54,56,60,58,61,55,65,43,62,63,64,66
];
const MENORES = rango(28,39);


/* libros: null = la biblia entera. Solo entran versiones de dominio público
   o con licencia que permita redistribuirlas. */
const VERSIONES = {
  valera:{nombre:"Reina-Valera 1909", abrev:"RV1909", idioma:"Español", libros:null,
    nota:"Revisión de 1909 de la traducción de Casiodoro de Reina y Cipriano de Valera. La más legible de las tres en español."},
  sse:{nombre:"Sagradas Escrituras 1569", abrev:"SSE", idioma:"Español", libros:null,
    nota:"La «Biblia del Oso» de Casiodoro de Reina. Castellano del siglo XVI: hermosa, pero exige paciencia."},
  rv1858:{nombre:"Reina-Valera 1858", abrev:"RV1858", idioma:"Español", libros:NT,
    nota:"Solo Nuevo Testamento. Si elegís libros del Antiguo Testamento, se van a saltear."},
  calo:{nombre:"Evangelio de Lucas en caló", abrev:"Caló", idioma:"Español", libros:[42],
    nota:"El evangelio de Lucas al caló, la lengua de los gitanos españoles, traducido por George Borrow en 1837. Solo Lucas."},
  web:{nombre:"World English Bible", abrev:"WEB", idioma:"Inglés", libros:null,
    nota:"Inglés moderno, dominio público."},
  kjv:{nombre:"King James Version", abrev:"KJV", idioma:"Inglés", libros:null,
    nota:"La versión de 1611. Inglés antiguo."},
  asv:{nombre:"American Standard Version", abrev:"ASV", idioma:"Inglés", libros:null,
    nota:"Revisión de 1901 de la King James. Dominio público."},
  almeida:{nombre:"Almeida Atualizada", abrev:"Almeida", idioma:"Portugués", libros:null,
    nota:"La traducción de João Ferreira de Almeida, edición de 1911."}
};

const CATEGORIAS = [
  ["biblia","Toda la Biblia"],
  ["nt","Nuevo Testamento"],
  ["porciones","Porciones"],
  ["tiempos","Tiempos del año"],
  ["libre","A tu manera"]
];

const PLANTILLAS = [
  {id:"anio", cat:"biblia", tit:"La Biblia en un año", sub:"Génesis a Apocalipsis, 365 días",
   grupos:[{nombre:"La Biblia",libros:rango(1,66),cpd:4,rep:false}], dias:365, tipo:"dias"},

  {id:"mcheyne", cat:"biblia", tit:"Plan M'Cheyne", sub:"4 lecturas por día · AT una vez, NT y Salmos dos",
   tabla:"mcheyne", dias:365,
   detalle:"Calendario de Robert Murray M'Cheyne (Dundee, 1842). Dos lecturas pensadas para la familia y dos para el rato a solas. Los días y las porciones están fijos: no se editan los grupos ni el ritmo."},

  {id:"mixto", cat:"biblia", tit:"Antiguo y Nuevo a la vez", sub:"AT · NT · Salmos · Proverbios",
   grupos:[
     {nombre:"Antiguo Testamento",libros:AT_SIN_SP,cpd:3,rep:false},
     {nombre:"Nuevo Testamento",libros:NT,cpd:1,rep:true},
     {nombre:"Salmos",libros:SALMOS,cpd:1,rep:true},
     {nombre:"Proverbios",libros:PROV,cpd:1,rep:true}
   ], dias:365, tipo:"dias"},

  {id:"horner", cat:"biblia", tit:"Sistema Horner", sub:"10 listas, un capítulo de cada una, sin fin",
   grupos:[
     {nombre:"Lista 1 · Evangelios",libros:EVANG,cpd:1,rep:true},
     {nombre:"Lista 2 · Pentateuco",libros:PENT,cpd:1,rep:true},
     {nombre:"Lista 3 · Cartas I",libros:[45,46,47,48,49,50,51,58],cpd:1,rep:true},
     {nombre:"Lista 4 · Cartas II y Apocalipsis",libros:[52,53,54,55,56,57,59,60,61,62,63,64,65,66],cpd:1,rep:true},
     {nombre:"Lista 5 · Sabiduría",libros:[18,21,22],cpd:1,rep:true},
     {nombre:"Lista 6 · Salmos",libros:SALMOS,cpd:1,rep:true},
     {nombre:"Lista 7 · Proverbios",libros:PROV,cpd:1,rep:true},
     {nombre:"Lista 8 · Históricos",libros:HISTORIA,cpd:1,rep:true},
     {nombre:"Lista 9 · Profetas",libros:PROF,cpd:1,rep:true},
     {nombre:"Lista 10 · Hechos",libros:[44],cpd:1,rep:true}
   ], dias:365, tipo:"caps"},

  {id:"b90", cat:"biblia", tit:"La Biblia en 90 días", sub:"Trece capítulos diarios, sin respiro",
   grupos:[{nombre:"La Biblia",libros:rango(1,66),cpd:13,rep:false}], dias:90, tipo:"dias"},

  {id:"b2anios", cat:"biblia", tit:"La Biblia en dos años", sub:"Menos de dos capítulos por día",
   grupos:[{nombre:"La Biblia",libros:rango(1,66),cpd:2,rep:false}], dias:730, tipo:"dias"},

  {id:"b5x5", cat:"biblia", tit:"Cinco días por semana", sub:"La Biblia entera en un año · Antiguo Testamento cronológico, Salmos y Nuevo Testamento intercalados",
   tabla:"cincoDias", dias:260, semana:[1,2,3,4,5],
   detalle:"Cronograma del Five Day Bible Reading Program (Lower Light Publications, edición 2026), fivedaybiblereading.com. El Antiguo Testamento va en el orden aproximado en que pasaron los hechos, los Salmos se intercalan donde corresponden históricamente y el Nuevo Testamento se reparte a lo largo del año. No cubre los ciento cincuenta salmos: faltan el 21, 78, 110 y 137 en el cronograma original."},

  {id:"b180", cat:"biblia", tit:"La Biblia en medio año", sub:"Siete capítulos por día",
   grupos:[{nombre:"La Biblia",libros:rango(1,66),cpd:7,rep:false}], dias:180, tipo:"dias"},

  {id:"crono", cat:"biblia", tit:"En orden histórico", sub:"Los libros según cuándo pasó lo que cuentan",
   grupos:[{nombre:"Orden histórico",libros:CRONOLOGICO,cpd:4,rep:false,orden:"dado"}], dias:365, tipo:"dias",
   detalle:"Reordena los sesenta y seis libros según la época que narran: Job junto a los patriarcas, los profetas entre los reyes, las cartas de Pablo dentro de Hechos. El reordenamiento es por libro, no por capítulo, así que es una aproximación."},

  {id:"nt90", cat:"nt", tit:"Nuevo Testamento en 90 días", sub:"Mateo a Apocalipsis",
   grupos:[{nombre:"Nuevo Testamento",libros:NT,cpd:3,rep:false}], dias:90, tipo:"dias"},

  {id:"nt5x5", cat:"nt", tit:"Un capítulo, cinco días por semana", sub:"El Nuevo Testamento en un año",
   grupos:[{nombre:"Nuevo Testamento",libros:NT,cpd:1,rep:false}], dias:260, tipo:"caps", semana:[1,2,3,4,5]},

  {id:"evang", cat:"nt", tit:"Los cuatro Evangelios", sub:"Mateo, Marcos, Lucas y Juan en un mes",
   grupos:[{nombre:"Evangelios",libros:EVANG,cpd:3,rep:false}], dias:30, tipo:"dias"},

  {id:"juan21", cat:"nt", tit:"Juan en 21 días", sub:"Un capítulo por día",
   grupos:[{nombre:"Juan",libros:[43],cpd:1,rep:false}], dias:21, tipo:"caps"},

  {id:"pablo", cat:"nt", tit:"Cartas de Pablo", sub:"De Romanos a Filemón en dos meses",
   grupos:[{nombre:"Cartas de Pablo",libros:PABLO,cpd:2,rep:false}], dias:60, tipo:"dias"},

  {id:"marcos", cat:"nt", tit:"Marcos en dos semanas", sub:"El evangelio más corto y más rápido",
   grupos:[{nombre:"Marcos",libros:[41],cpd:2,rep:false}], dias:14, tipo:"dias"},

  {id:"hechos", cat:"nt", tit:"Hechos", sub:"La iglesia en marcha, un capítulo por día",
   grupos:[{nombre:"Hechos",libros:[44],cpd:1,rep:false}], dias:28, tipo:"caps"},

  {id:"generales", cat:"nt", tit:"Hebreos y las cartas generales", sub:"De Hebreos a Judas en un mes",
   grupos:[{nombre:"Cartas generales",libros:rango(58,65),cpd:2,rep:false}], dias:30, tipo:"dias"},

  {id:"apoc", cat:"nt", tit:"Apocalipsis", sub:"Veintidós días, un capítulo cada uno",
   grupos:[{nombre:"Apocalipsis",libros:[66],cpd:1,rep:false}], dias:22, tipo:"caps"},

  {id:"salpr", cat:"porciones", tit:"Salmos y Proverbios", sub:"Un mes de sabiduría",
   grupos:[{nombre:"Salmos",libros:SALMOS,cpd:5,rep:false},{nombre:"Proverbios",libros:PROV,cpd:1,rep:false}],
   dias:31, tipo:"dias"},

  {id:"pent", cat:"porciones", tit:"Pentateuco", sub:"Los cinco libros de Moisés",
   grupos:[{nombre:"Pentateuco",libros:PENT,cpd:3,rep:false}], dias:60, tipo:"dias"},

  {id:"sabiduria", cat:"porciones", tit:"Libros sapienciales", sub:"Job, Salmos, Proverbios, Eclesiastés y Cantares",
   grupos:[{nombre:"Sabiduría",libros:SAPIENCIALES,cpd:3,rep:false}], dias:90, tipo:"dias"},

  {id:"profetas", cat:"porciones", tit:"Los profetas", sub:"De Isaías a Malaquías en cuatro meses",
   grupos:[{nombre:"Profetas",libros:PROF,cpd:2,rep:false}], dias:120, tipo:"dias"},

  {id:"historia", cat:"porciones", tit:"Historia de Israel", sub:"De Josué a Ester",
   grupos:[{nombre:"Históricos",libros:HISTORIA,cpd:2,rep:false}], dias:120, tipo:"dias"},

  {id:"salmos150", cat:"porciones", tit:"Los Salmos, uno por día", sub:"Cinco meses de oración",
   grupos:[{nombre:"Salmos",libros:SALMOS,cpd:1,rep:false}], dias:150, tipo:"caps"},

  {id:"provmes", cat:"porciones", tit:"Proverbios todos los meses", sub:"El capítulo del día, mes tras mes",
   grupos:[{nombre:"Proverbios",libros:PROV,cpd:1,rep:true}], dias:365, tipo:"caps",
   detalle:"Un capítulo de Proverbios por día. Al llegar al 31 vuelve a empezar, así que sirve para todo el tiempo que quieras: cambiá los días en el paso 3."},

  {id:"menores", cat:"porciones", tit:"Los profetas menores", sub:"De Oseas a Malaquías",
   grupos:[{nombre:"Profetas menores",libros:MENORES,cpd:1,rep:false}], dias:67, tipo:"caps"},

  {id:"isaias", cat:"porciones", tit:"Isaías", sub:"Sesenta y seis capítulos, sesenta y seis días",
   grupos:[{nombre:"Isaías",libros:[23],cpd:1,rep:false}], dias:66, tipo:"caps"},

  {id:"job", cat:"porciones", tit:"Job", sub:"El libro del sufrimiento, un capítulo por día",
   grupos:[{nombre:"Job",libros:[18],cpd:1,rep:false}], dias:42, tipo:"caps"},

  {id:"genesis", cat:"porciones", tit:"Génesis", sub:"Los comienzos en cincuenta días",
   grupos:[{nombre:"Génesis",libros:[1],cpd:1,rep:false}], dias:50, tipo:"caps"},

  {id:"semanasanta", cat:"tiempos", tit:"Semana Santa", sub:"Ocho días, de la entrada en Jerusalén a la tumba vacía",
   tabla:"semanaSanta", dias:8,
   detalle:"Poné como fecha de inicio el Domingo de Ramos y el plan cae justo en el Domingo de Resurrección. Cada día trae el relato del evangelio y un pasaje del Antiguo Testamento que lo acompaña."},

  {id:"adviento", cat:"tiempos", tit:"Adviento", sub:"Veinticuatro promesas hasta el pesebre",
   tabla:"adviento", dias:24,
   detalle:"Arrancá el 1 de diciembre para terminar en Nochebuena. Va desde la primera promesa en Génesis hasta el nacimiento en Lucas, pasando por los profetas."},

  {id:"libre", cat:"libre", tit:"Armarlo yo", sub:"Empezar de cero",
   grupos:[{nombre:"Mi lectura",libros:[],cpd:1,rep:false}], dias:30, tipo:"dias"}
];

const DIAS_SEM = ["dom","lun","mar","mié","jue","vie","sáb"];
const DIAS_LARGO = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESES_L = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

const ATAJOS = [
  ["Todo",rango(1,66)],["Antiguo",AT],["Nuevo",NT],["Pentateuco",PENT],["Históricos",HIST],
  ["Poéticos",POET],["Profetas",PROF],["Evangelios",EVANG],["Cartas de Pablo",PABLO],["Nada",[]]
];

/* Grabados de Gustave Doré (1866, dominio público) para la portada "Ilustrada".
   Fuente: Wikimedia Commons, colección "Doré's Bible Illustrations". */
const PORTADAS_ILUSTRADAS = [
  {id:"creacion", tit:"La creación de la luz", ref:"Génesis 1"},
  {id:"diluvio", tit:"El diluvio", ref:"Génesis 7"},
  {id:"sinai", tit:"La entrega de la Ley", ref:"Éxodo 20"},
  {id:"goliat", tit:"David vence a Goliat", ref:"1 Samuel 17"},
  {id:"saba", tit:"La reina de Sabá visita a Salomón", ref:"1 Reyes 10"},
  {id:"elias", tit:"Elías sube al cielo", ref:"2 Reyes 2"},
  {id:"job", tit:"Job recibe las malas noticias", ref:"Job 1"},
  {id:"isaias", tit:"El profeta Isaías", ref:"Isaías"},
  {id:"ezequiel", tit:"El valle de los huesos secos", ref:"Ezequiel 37"},
  {id:"daniel", tit:"Daniel en el foso de los leones", ref:"Daniel 6"},
  {id:"sermon", tit:"El Sermón del Monte", ref:"Mateo 5"},
  {id:"patmos", tit:"Juan en Patmos", ref:"Apocalipsis 1"},
];

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

export {
  LIBROS, rango, AT, NT, PENT, HIST, POET, PROF, EVANG, PABLO, SALMOS, PROV, AT_SIN_SP,
  VERSIONES, PLANTILLAS, CATEGORIAS, ATAJOS, SAPIENCIALES, HISTORIA, CRONOLOGICO, MENORES, DIAS_SEM, DIAS_LARGO, MESES, MESES_L, esc, PORTADAS_ILUSTRADAS
};
