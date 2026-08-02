# Cómo colaborar

Toda ayuda es bienvenida: correcciones, planes nuevos, traducciones de la interfaz, mejoras de accesibilidad.

## Antes de empezar

Para cambios grandes, abrí un issue primero y lo charlamos. Para arreglos chicos, mandá el PR directo.

## Reglas del proyecto

**Sobre los textos bíblicos.** No se agregan al repositorio traducciones con derechos de autor, ni completas ni parciales, ni como archivo ni como enlace a una copia no autorizada. Solo entran versiones de dominio público o con una licencia que permita la redistribución de forma explícita. Si querés proponer una, decí en el issue cuál es la licencia y dónde consta.

El importador local (la solapa «Biblias propias») es para texto que la persona armó ella misma: una traducción propia, una armonía de los Evangelios, una compilación devocional.

**Sobre los planes.** Los planes con calendario fijo van en `src/tablas.js`; los que se calculan solos, en `PLANTILLAS` dentro de `src/datos.js`. Un calendario de lectura no es el texto bíblico, pero varios planes modernos están registrados igual: proponé solo planes de dominio público o de elaboración propia, y decilo en el PR.

**Sobre el código.** Sin dependencias ni paso de compilación para el desarrollo. Módulos ES, HTML y CSS a mano. Si hace falta algo de fuera, que sea una sola cosa, chica y bien justificada.

**Sobre el idioma.** La interfaz, los comentarios y los mensajes de commit van en español. El proyecto existe para el mundo hispanohablante y da lo mismo si el español es rioplatense, mexicano o peninsular.

## Probar los cambios

```bash
python3 -m http.server 8000
```

Repasá al menos esto antes de mandar el PR:

- Las siete plantillas arman su plan y muestran los primeros días.
- Se genera un EPUB y se abre en un lector (Calibre sirve para revisar rápido).
- La importación de un `.xmm` funciona y la versión queda seleccionable.
- Anda con el teclado y en pantalla angosta.

Si tocaste `src/`, corré `node build.mjs` y sumá `dist/biblia-epub.html` al commit.
