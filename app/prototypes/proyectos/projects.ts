import type { ComponentType } from "react";
import { Approvals } from "./visuals/Approvals";
import { Assistant } from "./visuals/Assistant";
import { FieldApp } from "./visuals/FieldApp";
import { Integrations } from "./visuals/Integrations";
import { Store } from "./visuals/Store";

export type Project = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  scope: readonly string[];
  /* Qué muestra la imagen, para lectores de pantalla. */
  alt: string;
  Visual: ComponentType;
};

/* Contenido de muestra: cinco casos genéricos, uno por capacidad del hero.
   Sin clientes ni resultados, hasta tener los proyectos reales. */
export const projects: readonly Project[] = [
  {
    id: "tienda",
    title: "Tienda en línea",
    kind: "Web y móvil",
    summary: "Catálogo, carrito y pago en un mismo recorrido, igual de cómodo en el teléfono que en el escritorio.",
    scope: ["Diseño de producto", "Tienda web", "Panel de inventario"],
    alt: "Tienda de objetos para el hogar en un navegador, con el carrito abierto en un teléfono.",
    Visual: Store,
  },
  {
    id: "campo",
    title: "Operaciones de campo",
    kind: "Aplicación móvil",
    summary: "La ruta del día, las visitas y las firmas en el teléfono del equipo. Sigue funcionando sin conexión.",
    scope: ["App móvil", "Modo sin conexión", "Mapa de rutas"],
    alt: "Mapa con una ruta de cuatro paradas y un teléfono con la lista de visitas.",
    Visual: FieldApp,
  },
  {
    id: "integraciones",
    title: "Centro de integraciones",
    kind: "APIs y sistemas",
    summary: "Seis herramientas que no se hablaban comparten los mismos datos a través de un único punto.",
    scope: ["API central", "Sincronización", "Registro de eventos"],
    alt: "Seis sistemas conectados a un núcleo central.",
    Visual: Integrations,
  },
  {
    id: "aprobaciones",
    title: "Flujo de aprobaciones",
    kind: "Automatización",
    summary: "Cada factura llega, se valida y encuentra a quien debe aprobarla sin pasar por correos ni hojas de cálculo.",
    scope: ["Reglas de negocio", "Lectura de facturas", "Historial"],
    alt: "Una factura junto a los cuatro pasos de su aprobación.",
    Visual: Approvals,
  },
  {
    id: "asistente",
    title: "Asistente de documentos",
    kind: "Datos e IA",
    summary: "Preguntas en lenguaje natural sobre los documentos de la empresa. Cada respuesta señala de dónde sale.",
    scope: ["Búsqueda semántica", "Citas a la fuente", "Permisos por equipo"],
    alt: "Una respuesta del asistente enlazada al párrafo del contrato del que procede.",
    Visual: Assistant,
  },
];
