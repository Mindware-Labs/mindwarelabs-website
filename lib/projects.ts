import type { Lang } from "./detect-lang";

/* Lo que se lee de cada proyecto en la tarjeta y en su ficha. */
type Project = {
  title: string;
  kind: string;
  summary: string;
  scope: readonly string[];
  /* Descripción de la imagen para lectores de pantalla. */
  alt: string;
};

export type ProjectsMessages = {
  title: string;
  titleRest: string;
  previous: string;
  next: string;
  close: string;
  visit: string;
  newTab: string;
  /* Aviso de los sistemas internos, sin dirección pública. */
  internal: string;
  items: {
    centerQuest: Project;
    manosQueAyudan: Project;
    fdi: Project;
    operations: Project;
    requests: Project;
  };
};

/* Proyectos en producción. Cada función descrita está comprobada en su sitio
   o en su código. Sin cifras ni resultados que no se puedan verificar. */
export const projectsMessages: Record<Lang, ProjectsMessages> = {
  en: {
    title: "Projects,",
    titleRest: "up\u00A0close.",
    previous: "Previous project",
    next: "Next project",
    close: "Close",
    visit: "Visit the site",
    newTab: "opens in a new tab",
    internal: "Demo with mock data. The live system is private.",
    items: {
      centerQuest: {
        title: "Center Quest",
        kind: "Corporate website",
        summary: "The commercial site of a Dominican call center, operations and systems company. It explains each line of business and leads to a quote request.",
        scope: ["Service pages", "Quote requests", "Job openings and blog, with their own admin panel"],
        alt: "Center Quest home page, with its robot on a dark background.",
      },
      manosQueAyudan: {
        title: "Fundación Manos que Ayudan",
        kind: "Nonprofit website",
        summary: "The foundation's health and community aid drives, told with their own photographs and a clear way to donate.",
        scope: ["Aid drive stories", "Photo galleries", "Donation details"],
        alt: "The story of an aid drive in Juan Santiago on a desktop and the foundation's home page on a phone.",
      },
      fdi: {
        title: "FDI",
        kind: "Property portal",
        summary: "The public property catalog of the Dominican Infrastructure Development Fund. Each lot can be found by filter or on a national map, and the team updates the inventory itself.",
        scope: ["Catalog with filters", "National map", "Content management"],
        alt: "National map of FDI properties on a desktop and a lot in La Romana on a phone.",
      },
      operations: {
        title: "Calls and tickets system",
        kind: "Internal system demo",
        summary: "Calls, tickets and campaigns for a support operation in one place. Built-in phone service keeps every call next to its case.",
        scope: ["Aircall phone integration", "Tickets and follow-ups", "Campaign reports"],
        alt: "Operations dashboard with sample data: call volume, agent activity and follow-ups.",
      },
      requests: {
        title: "Requests and claims system",
        kind: "Internal system demo",
        summary: "Every request and complaint reaches the right department and is measured against its deadline. Email and quality processes live in the same system.",
        scope: ["Tickets with deadlines", "Shared inbox", "Claims and corrective actions"],
        alt: "Requests dashboard on a desktop and the ticket list on a phone, with sample data.",
      },
    },
  },
  es: {
    title: "Proyectos,",
    titleRest: "de\u00A0cerca.",
    previous: "Proyecto anterior",
    next: "Proyecto siguiente",
    close: "Cerrar",
    visit: "Visitar el sitio",
    newTab: "se abre en otra pestaña",
    internal: "Demostración con datos ficticios. El sistema real es de acceso privado.",
    items: {
      centerQuest: {
        title: "Center Quest",
        kind: "Sitio web corporativo",
        summary: "El sitio comercial de una empresa dominicana de call center, operaciones y sistemas. Explica cada línea de negocio y conduce a la solicitud de cotización.",
        scope: ["Páginas de servicio", "Solicitud de cotización", "Vacantes y blog, con panel propio"],
        alt: "Portada de Center Quest, con su robot sobre fondo oscuro.",
      },
      manosQueAyudan: {
        title: "Fundación Manos que Ayudan",
        kind: "Sitio web institucional",
        summary: "Las jornadas de salud y ayuda comunitaria de la fundación, contadas con sus propias fotografías y una vía clara para donar.",
        scope: ["Crónicas de jornadas", "Galerías de fotos", "Datos para donar"],
        alt: "Crónica de una jornada en Juan Santiago en escritorio y la portada de la fundación en un teléfono.",
      },
      fdi: {
        title: "FDI",
        kind: "Portal de inmuebles",
        summary: "El catálogo público del Fondo de Desarrollo de Infraestructuras. Cada inmueble se encuentra por filtros o en el mapa nacional, y el propio equipo actualiza el inventario.",
        scope: ["Catálogo con filtros", "Mapa nacional", "Gestión de contenido"],
        alt: "Mapa nacional de inmuebles del FDI en escritorio y la ficha de un terreno en La Romana en un teléfono.",
      },
      operations: {
        title: "Sistema de llamadas y tickets",
        kind: "Demo de sistema interno",
        summary: "Llamadas, tickets y campañas de una operación de soporte en un mismo lugar. La telefonía integrada mantiene cada llamada junto a su caso.",
        scope: ["Telefonía con Aircall", "Tickets y seguimientos", "Reportes por campaña"],
        alt: "Panel de operaciones con datos de muestra: volumen de llamadas, actividad de agentes y seguimientos.",
      },
      requests: {
        title: "Sistema de solicitudes y reclamos",
        kind: "Demo de sistema interno",
        summary: "Cada solicitud o reclamo llega al departamento correcto y se mide contra su plazo. El correo y los procesos de calidad viven en el mismo sistema.",
        scope: ["Tickets con plazos", "Bandeja de correo compartida", "Reclamaciones y acciones correctivas"],
        alt: "Panel de solicitudes en escritorio y lista de tickets en un teléfono, con datos de muestra.",
      },
    },
  },
};
