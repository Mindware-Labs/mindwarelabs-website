/* En un teléfono el muro es una lista: los proyectos van uno debajo de otro y la
   página se desplaza sin detenerse. Es la misma condición que usan
   `list.module.css` y, negada, las hojas del muro. */
export const LIST = "(width < 48rem), (pointer: coarse) and (height < 34rem)";

/* Al volver de un artículo, el ancla lleva al principio de la sección. En la lista,
   el proyecto puede estar varias pantallas más abajo: con este margen, el propio
   navegador se detiene en él. Se escribe dentro del HTML, antes de la primera
   pintura, y `wall.ts` lo retira cuando la página ya está en su sitio. */
export const landOnProject = `
  if (matchMedia("${LIST}").matches) {
    const section = document.getElementById("projects");
    const panel = section.querySelector("[data-panel][data-active]");
    const note = section.querySelector("[data-note][data-active]");
    const height = note.offsetTop + note.offsetHeight - panel.offsetTop;
    const above = Math.max(16, (innerHeight - height) / 2);
    section.style.scrollMarginTop = section.offsetTop + above - panel.offsetTop + "px";
  }
`;
