import type { Lang } from "./detect-lang";

/* Casos anónimos: ni nombre, ni logo, ni cifras del cliente hasta tener su
   aprobación. El texto describe solo lo que el sistema hace. */
export const PROJECT_SLUGS = ["quality-operations", "property-portal", "support-center", "corporate-site"] as const;
export type ProjectSlug = (typeof PROJECT_SLUGS)[number];

export function isProjectSlug(value: string): value is ProjectSlug {
  return (PROJECT_SLUGS as readonly string[]).includes(value);
}

export type Project = {
  client: string;
  title: string;
  summary: string;
  problem: string;
  built: readonly { title: string; text: string }[];
  outcome: string;
  stack: readonly string[];
  /* Texto alternativo de la pantalla principal y de la secundaria. */
  screens: readonly [string, string];
  /* Etiquetas del esquema, en el orden en que lo dibuja su componente. */
  diagram: { alt: string; labels: readonly string[] };
};

export type ProjectsMessages = {
  heading: string;
  intro: string;
  back: string;
  problem: string;
  built: string;
  outcome: string;
  stack: string;
  next: string;
  talk: string;
  cta: string;
  diagramNote: string;
  screensNote: string;
  mapNote: string;
  items: Record<ProjectSlug, Project>;
};

export const projects: Record<Lang, ProjectsMessages> = {
  es: {
    heading: "Proyectos",
    intro: "Cuatro sistemas que hemos construido. Contamos el problema y la solución; los nombres de los clientes quedan en reserva. Las pantallas usan datos de muestra.",
    back: "Todos los proyectos",
    problem: "El problema",
    built: "Qué construimos",
    outcome: "Qué permite",
    stack: "Tecnología",
    next: "Siguiente proyecto",
    talk: "¿Tienes un problema parecido?",
    cta: "Hablemos de tu proyecto",
    diagramNote: "Esquema del funcionamiento. No es una captura del sistema.",
    screensNote: "Interfaz del sistema con datos de muestra. El nombre y los colores se cambiaron para proteger al cliente.",
    mapNote: "El mapa es una recreación ficticia; el sistema usa Mapbox.",
    items: {
      "quality-operations": {
        screens: ["Tablero con casos vencidos, por vencer y abiertos, evolución de treinta días, cumplimiento de plazo y carga por responsable.", "Detalle de un caso con su clasificación, el mensaje del cliente y el plazo de resolución."],
        client: "Empresa de manufactura",
        title: "Reclamos y calidad en un solo panel",
        summary: "Las solicitudes entran, llegan al departamento correcto y su plazo de respuesta queda a la vista.",
        problem:
          "Los reclamos y las consultas se seguían por correo y en hojas de cálculo. Dos procesos de calidad, las acciones correctivas y las solicitudes de crédito, se llevaban en papel o en archivos sueltos. El objetivo era reunir ese trabajo y poder medir los compromisos de respuesta.",
        built: [
          { title: "Bandeja por departamento", text: "Cada solicitud entra en la cola de un departamento, con responsable, tareas e historial." },
          { title: "Plazos medidos", text: "Cada prioridad tiene su plazo de primera respuesta y de resolución. El cálculo puede seguir el horario laboral y omite los feriados." },
          { title: "Calidad con su propio ciclo", text: "Las acciones correctivas, los reclamos, las discrepancias y las notas de crédito son registros con estados y cierre, no adjuntos de un correo." },
          { title: "Permisos por departamento", text: "Una persona puede supervisar un área y ser agente en otra. El servidor comprueba los permisos." },
          { title: "Tablero de operación", text: "Muestra lo vencido, lo que está por vencer, lo que espera al cliente y la carga de cada responsable, con enlace a la lista de casos." },
          { title: "Correo y reportes", text: "El equipo responde correos con plantillas desde el mismo panel y exporta los reportes a CSV." },
        ],
        outcome:
          "El equipo consulta en un mismo lugar qué está pendiente, quién lo tiene y qué se atrasa. Los cambios importantes quedan registrados.",
        stack: ["React", "TypeScript", ".NET", "PostgreSQL", "SignalR"],
        diagram: {
          alt: "Una bandeja de entrada reparte solicitudes entre calidad, almacén y soporte. Una línea vertical marca el plazo.",
          labels: ["Solicitudes", "Calidad", "Almacén", "Soporte", "Plazo"],
        },
      },
      "property-portal": {
        screens: ["Mapa con inmuebles marcados, una parcela seleccionada y capas de infraestructura.", "Ficha de una parcela con vista aérea, precio y descripción."],
        client: "Entidad con cartera de inmuebles",
        title: "Un catálogo de inmuebles sobre el mapa",
        summary: "Cada propiedad se consulta junto a lo que la rodea, y el propio equipo mantiene el inventario.",
        problem:
          "Quien evalúa un terreno necesita más que una ficha: dónde está exactamente, qué infraestructura tiene cerca y qué documentos lo respaldan. Y el equipo que administra la cartera debe poder actualizarla sin pedir ayuda técnica.",
        built: [
          { title: "Catálogo con filtros", text: "Búsqueda por tipo, provincia y otros datos, con una ficha y una dirección web estable para cada inmueble." },
          { title: "Mapa con capas", text: "Las parcelas se ven junto a líneas de transmisión, concesiones mineras, ductos y áreas protegidas." },
          { title: "Títulos en línea", text: "Los documentos de cada propiedad se leen dentro de la página." },
          { title: "Contenido en manos del cliente", text: "El inventario, las imágenes y los formularios de interés se gestionan desde un panel de administración." },
        ],
        outcome:
          "Una persona interesada puede ubicar un inmueble, revisar su contexto y registrar su interés en la misma visita. Un inmueble nuevo se publica sin tocar el código.",
        stack: ["React", "Mapbox", "Directus", "PostgreSQL"],
        diagram: {
          alt: "Tres capas superpuestas de un mapa: inmuebles arriba, infraestructura en medio y áreas protegidas abajo.",
          labels: ["Inmuebles", "Infraestructura", "Áreas protegidas"],
        },
      },
      "support-center": {
        screens: ["Panel de operación con llamadas atendidas, tiempos de espera y actividad por agente.", "Ticket con la llamada de origen, los datos del cliente y el historial de seguimiento."],
        client: "Operación de atención telefónica",
        title: "La llamada, el cliente y el ticket, juntos",
        summary: "Al entrar una llamada, el agente la atiende y la documenta sin cambiar de herramienta.",
        problem:
          "Atender por teléfono implica saber quién llama, qué pasó antes y qué queda pendiente. Si la telefonía, los datos del cliente y los tickets viven separados, ese contexto se busca mientras la persona espera.",
        built: [
          { title: "Telefonía integrada", text: "El teléfono funciona dentro de la aplicación y las llamadas entrantes se muestran en tiempo real." },
          { title: "Historial del cliente", text: "Llamadas, tickets y registros manuales aparecen en una sola línea de tiempo, con notas y archivos." },
          { title: "Campañas y seguimiento", text: "Los agentes trabajan sobre campañas y dejan fechas para volver a contactar." },
          { title: "Informes exportables", text: "Los informes por campaña y por ubicación se descargan de forma individual o en lote." },
        ],
        outcome:
          "El agente ve el historial mientras habla y deja el caso documentado en el mismo sitio. Supervisión consulta la operación desde sus propios paneles.",
        stack: ["Next.js", "React", "TypeScript", "WebSockets", "API de telefonía"],
        diagram: {
          alt: "Una llamada entrante se conecta con la ficha del cliente, y de ella salen un ticket y un seguimiento.",
          labels: ["Llamada", "Cliente", "Ticket", "Seguimiento"],
        },
      },
      "corporate-site": {
        screens: ["Editor de artículos por bloques con título, párrafo, lista, imagen y columnas.", "Lista de artículos en español e inglés con su estado de publicación."],
        client: "Empresa de servicios empresariales",
        title: "Un sitio bilingüe que el equipo publica solo",
        summary: "Servicios, blog y cotización en dos idiomas, con un editor propio para el contenido.",
        problem:
          "La empresa vende servicios distintos a públicos en español y en inglés. Necesitaba explicarlos con claridad en ambos idiomas, publicar artículos sin depender de un desarrollador y recibir solicitudes con datos útiles.",
        built: [
          { title: "Sitio en dos idiomas", text: "Las páginas de servicios, equipo y ubicación existen en español y en inglés, cada una con su dirección." },
          { title: "Editor de contenido", text: "El equipo escribe por bloques, reutiliza plantillas y revisa una vista previa antes de publicar." },
          { title: "Cotización guiada", text: "Las preguntas cambian según el servicio elegido y la solicitud llega por correo al equipo comercial." },
          { title: "Acceso protegido", text: "El panel limita los intentos de entrada y permite recuperar la contraseña de forma segura." },
        ],
        outcome:
          "El equipo publica en cualquiera de los dos idiomas por su cuenta. Cada solicitud de cotización llega con el servicio y los detalles ya indicados.",
        stack: ["Next.js", "React", "Prisma", "PostgreSQL", "Three.js"],
        diagram: {
          alt: "Un editor de bloques publica en dos páginas, una en español y otra en inglés.",
          labels: ["Editor", "Español", "English"],
        },
      },
    },
  },
  en: {
    heading: "Projects",
    intro: "Four systems we have built. We share the problem and the solution, and keep our clients' names private. Screens use sample data.",
    back: "All projects",
    problem: "The problem",
    built: "What we built",
    outcome: "What it makes possible",
    stack: "Technology",
    next: "Next project",
    talk: "Facing a similar problem?",
    cta: "Let's discuss your project",
    diagramNote: "Diagram of how it works. Not a screenshot of the system.",
    screensNote: "The system interface with sample data. The name and colors were changed to protect the client.",
    mapNote: "The map is a fictional recreation; the system uses Mapbox.",
    items: {
      "quality-operations": {
        screens: ["Dashboard with overdue, due soon and open cases, a thirty-day trend, deadline compliance and workload per person.", "Case detail with its classification, the customer message and the resolution deadline."],
        client: "Manufacturing company",
        title: "Claims and quality in one panel",
        summary: "Requests come in, reach the right department, and show how much response time is left.",
        problem:
          "Claims and queries were tracked through email and spreadsheets. Two quality processes, corrective actions and credit requests, ran on paper or in loose files. The goal was to bring that work together and make response commitments measurable.",
        built: [
          { title: "An inbox per department", text: "Each request enters a department's queue with an owner, tasks and a history." },
          { title: "Measured deadlines", text: "Each priority has its own first-response and resolution times. The clock can follow working hours and skips holidays." },
          { title: "Quality with its own lifecycle", text: "Corrective actions, claims, discrepancies and credit notes are records with states and a closing step, not email attachments." },
          { title: "Permissions by department", text: "Someone can supervise one area and be an agent in another. The server checks permissions." },
          { title: "Operations dashboard", text: "It shows what is overdue, what is due soon, what is waiting on the client and each person's workload, with links to the matching cases." },
          { title: "Email and reports", text: "The team answers email with templates from the same panel and exports reports to CSV." },
        ],
        outcome:
          "The team can see in one place what is pending, who has it and what is running late. Important changes are kept on record.",
        stack: ["React", "TypeScript", ".NET", "PostgreSQL", "SignalR"],
        diagram: {
          alt: "An inbox distributes requests across quality, warehouse and support. A vertical line marks the deadline.",
          labels: ["Requests", "Quality", "Warehouse", "Support", "Deadline"],
        },
      },
      "property-portal": {
        screens: ["Map with marked properties, a selected parcel and infrastructure layers.", "Parcel page with an aerial view, price and description."],
        client: "Organization with a property portfolio",
        title: "A property catalog on the map",
        summary: "Every property is shown with what surrounds it, and the client's own team maintains the inventory.",
        problem:
          "Anyone assessing a piece of land needs more than a listing: its exact location, the infrastructure nearby and the documents behind it. And the team managing the portfolio has to update it without asking for technical help.",
        built: [
          { title: "Filterable catalog", text: "Search by type, province and other details, with a page and a stable web address for each property." },
          { title: "Layered map", text: "Parcels appear alongside transmission lines, mining concessions, pipelines and protected areas." },
          { title: "Titles online", text: "Each property's documents can be read inside the page." },
          { title: "Content in the client's hands", text: "Inventory, images and expressions of interest are managed from an admin panel." },
        ],
        outcome:
          "An interested buyer can locate a property, review its surroundings and register interest in a single visit. A new property goes live without touching the code.",
        stack: ["React", "Mapbox", "Directus", "PostgreSQL"],
        diagram: {
          alt: "Three stacked map layers: properties on top, infrastructure in the middle and protected areas below.",
          labels: ["Properties", "Infrastructure", "Protected areas"],
        },
      },
      "support-center": {
        screens: ["Operations panel with answered calls, waiting times and activity per agent.", "Ticket with its source call, customer details and follow-up history."],
        client: "Phone support operation",
        title: "The call, the customer and the ticket, together",
        summary: "When a call comes in, the agent answers and documents it without switching tools.",
        problem:
          "Phone support means knowing who is calling, what happened before and what is still pending. When telephony, customer data and tickets live apart, agents look for that context while the caller waits.",
        built: [
          { title: "Built-in telephony", text: "The phone works inside the application, and incoming calls appear in real time." },
          { title: "Customer history", text: "Calls, tickets and manual records share one timeline, with notes and files." },
          { title: "Campaigns and follow-up", text: "Agents work through campaigns and set dates to contact someone again." },
          { title: "Exportable reports", text: "Reports by campaign and by location can be downloaded one at a time or in bulk." },
        ],
        outcome:
          "Agents see the history while they talk and document the case in the same place. Supervisors follow the operation from their own dashboards.",
        stack: ["Next.js", "React", "TypeScript", "WebSockets", "Telephony API"],
        diagram: {
          alt: "An incoming call connects to the customer record, which leads to a ticket and a follow-up.",
          labels: ["Call", "Customer", "Ticket", "Follow-up"],
        },
      },
      "corporate-site": {
        screens: ["Block-based article editor with heading, paragraph, list, image and columns.", "List of articles in Spanish and English with their publishing status."],
        client: "Business services company",
        title: "A bilingual site the team publishes itself",
        summary: "Services, blog and quotes in two languages, with a custom editor for the content.",
        problem:
          "The company sells different services to Spanish-speaking and English-speaking audiences. It needed to explain them clearly in both languages, publish articles without relying on a developer and receive requests with useful detail.",
        built: [
          { title: "A site in two languages", text: "The services, team and location pages exist in Spanish and English, each at its own address." },
          { title: "Content editor", text: "The team writes in blocks, reuses templates and checks a preview before publishing." },
          { title: "Guided quotes", text: "Questions change with the chosen service, and the request reaches the sales team by email." },
          { title: "Protected access", text: "The admin panel limits sign-in attempts and offers secure password recovery." },
        ],
        outcome:
          "The team publishes in either language on its own. Every quote request arrives with the service and the details already stated.",
        stack: ["Next.js", "React", "Prisma", "PostgreSQL", "Three.js"],
        diagram: {
          alt: "A block editor publishes to two pages, one in Spanish and one in English.",
          labels: ["Editor", "Español", "English"],
        },
      },
    },
  },
};
