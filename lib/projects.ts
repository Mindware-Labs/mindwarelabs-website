import type { Lang } from "./detect-lang";

export const projectRoutes = [
  { key: "centerQuest", slug: "center-quest", url: "https://www.cquest.do/" },
  { key: "manosQueAyudan", slug: "manos-que-ayudan", url: "https://fundacionmanosqueayudan.org/" },
  { key: "fdi", slug: "fdi", url: "https://www.fdi.com.do/" },
  { key: "operations", slug: "llamadas-y-tickets", url: undefined },
  { key: "requests", slug: "solicitudes-y-reclamos", url: undefined },
] as const;

export type ProjectKey = typeof projectRoutes[number]["key"];

export function projectHref(slug: string, lang: Lang) {
  return `/proyectos/${slug}?lang=${lang}`;
}

export type Project = {
  title: string;
  kind: string;
  summary: string;
  headline: string;
  introduction: string;
  chapters: readonly [name: string, text: string, limit?: string][];
  phoneCaption?: string;
  /* Descripción de la imagen para lectores de pantalla. */
  alt: string;
};

export type ProjectsMessages = {
  title: string;
  titleRest: string;
  /* Nombre del grupo de botones que elige el proyecto. */
  browse: string;
  details: string;
  previous: string;
  next: string;
  back: string;
  modules: string;
  role: string;
  limit: string;
  mobile: string;
  visit: string;
  newTab: string;
  /* Aviso de los sistemas internos, sin dirección pública. */
  internal: string;
  items: Record<ProjectKey, Project>;
};

/* Proyectos en producción. Cada función descrita está comprobada en su sitio
   o en su código. Sin cifras ni resultados que no se puedan verificar. */
export const projectsMessages: Record<Lang, ProjectsMessages> = {
  en: {
    title: "Projects,",
    titleRest: "up\u00A0close.",
    browse: "Choose a project",
    details: "View details",
    previous: "Previous project",
    next: "Next project",
    back: "Projects",
    modules: "System modules",
    role: "What it does",
    limit: "Where it ends",
    mobile: "On a phone",
    visit: "Visit the site",
    newTab: "opens in a new tab",
    internal: "Demo with mock data. The live system is private.",
    items: {
      centerQuest: {
        title: "Center Quest",
        kind: "Corporate website",
        summary: "The commercial site of a Dominican call center, operations and systems company. It explains each line of business and leads to a quote request.",
        alt: "Center Quest home page, with its robot on a dark background.",
        headline: "A quote that starts with listening.",
        introduction: "A company looking for help answering calls needs to explain how many it receives and when. A company replacing its software faces a different set of questions. The Center Quest website starts by telling those needs apart.",
        chapters: [
          ["Choosing a service", "The home page offers three paths. Call Center covers customer conversations. Operations describes the processes a company can hand over to an outside team. Systems Development introduces software built around how that company works."],
          ["Preparing a quote", "For a call center, the form asks about volume, languages, channels and hours. For software, it asks whether the client is starting from scratch, replacing a tool or connecting existing systems. The answers go to the sales team so they can prepare a quote."],
          ["Behind the site", "Job seekers can browse openings and apply. The team can review applications, maintain a talent pool and edit the blog in a dedicated workspace."],
        ],
      },
      manosQueAyudan: {
        title: "Fundación Manos que Ayudan",
        kind: "Nonprofit website",
        summary: "The foundation's health and community aid drives, told with their own photographs and a clear way to donate.",
        alt: "Fundación Manos que Ayudan home page, with its colorful logo on a light background.",
        phoneCaption: "The mobile home page introduces the foundation’s work and community events.",
        headline: "A day in Juan Santiago.",
        introduction: "In Juan Santiago, Elías Piña, the foundation brought families together at the town park and community center. The story follows the distribution of prenatal vitamins, medication, reading glasses and wheelchairs.",
        chapters: [
          ["A place and a time", "The home page introduces the foundation’s work. Each story places the photographs in context with a date, a location and an account of the day. Captions describe what was happening in each scene."],
          ["From reading to helping", "Visitors who want to contribute can find the available ways to donate and copy the details for a bank transfer. They complete the transfer through their bank."],
        ],
      },
      fdi: {
        title: "FDI",
        kind: "Property portal",
        summary: "The public property catalog of the Dominican Infrastructure Development Fund. Each lot can be found by filter or on a national map, and the team updates the inventory itself.",
        alt: "FDI portal home page, introducing the fund over an aerial view.",
        phoneCaption: "The mobile listing brings together the details of a plot in La Romana.",
        headline: "From a map to a plot of land.",
        introduction: "Someone looking for land may know the province without knowing a parcel number. On the Dominican Infrastructure Development Fund website, the national map and the catalog both lead to the same property listing.",
        chapters: [
          ["Two ways to search", "Visitors can search by keyword, filter by property type, province and status, or sort by area or price. The national map lets them explore the same inventory by location."],
          ["Reading a listing", "Each listing brings together the available property details and photographs. Where available, visitors can register their interest to receive a notification when the call for offers opens."],
          ["Preparing an offer", "The buying guide lists the documents people need to prepare and submit an offer in person. Registering interest and submitting an offer are separate steps."],
        ],
      },
      operations: {
        title: "Calls and tickets system",
        kind: "Internal system demo",
        summary: "Calls, tickets and campaigns for a support operation in one place. Built-in phone service keeps every call next to its case.",
        alt: "Operations dashboard with sample data: call volume, agent activity and follow-ups.",
        headline: "When the customer calls back.",
        introduction: "A customer calls for a second time. The agent can review earlier conversations, read the latest note and see whether anyone promised a callback. If there is more to do, the team can log the case and record the next step.",
        chapters: [
          ["Activity dashboard", "Review calls, agent activity and pending follow-ups.", "Open the individual record to see what happened in a conversation."],
          ["Calls and messages", "Review phone and messaging activity from Aircall.", "The team configures which phone lines generate tickets separately."],
          ["Contact center", "Review calls, tickets and manually logged interactions in a single view.", "A record can exist independently of a call."],
          ["Tickets", "Open a case, add updates and review attachments.", "A call can end while the case is still open."],
          ["Follow-ups", "Schedule a callback and review upcoming calls.", "A scheduled call stays pending until someone handles it."],
          ["Customers", "Review a customer’s history and leave notes for the next conversation.", "General customer notes are separate from updates on an individual case."],
          ["Campaigns", "Group initiatives by location and type, edit them and archive them.", "Use reports to evaluate a particular period."],
          ["Locations and owners", "Manage records for sites and owners and look up tickets by site.", "Owner records are separate from the activity history of the customer being helped."],
          ["Reports", "Review activity by campaign or site and export campaign reports as PDF or Excel files.", "Reports reflect the filters selected and leave the underlying records unchanged."],
          ["Team and settings", "Manage users, phone lines and categories for calls, tickets and campaigns.", "Only authorized team members can change these settings."],
        ],
      },
      requests: {
        title: "Requests and claims system",
        kind: "Internal system demo",
        summary: "Every request and complaint reaches the right department and is measured against its deadline. Email and quality processes live in the same system.",
        alt: "Requests dashboard with tickets by department and pending tasks. Sample data.",
        phoneCaption: "The team can check the ticket list on a phone. The data shown is fictional.",
        headline: "The path of a claim.",
        introduction: "A customer emails about a delivery that differs from what they expected. From the inbox, the team can open a ticket, assign the investigation and track the deadline. Depending on the findings, they can document a discrepancy, request a pickup or open an action plan.",
        chapters: [
          ["Activity dashboard", "Review workloads and spot outstanding or overdue items.", "The team works on each case in its own record."],
          ["Shared inbox", "Read conversations, reply with templates and create a ticket from an email.", "The team decides which conversations need a case."],
          ["Tickets", "Record the reason, department, deadline, follow-up and decision for each request.", "Routine requests can be resolved without a quality investigation."],
          ["Tasks and assignments", "Distribute work and see each person’s assignments in one place.", "Tasks can also exist on their own, without a ticket."],
          ["Claims", "Document a customer complaint within its case.", "Recording the complaint leaves the assessment to the team."],
          ["Shipment discrepancies", "Open an investigation into a difference in a shipment.", "Requesting a pickup takes a separate step."],
          ["Product pickups", "List the goods, quantities, packaging and value in a pickup request.", "The request documents what to collect. The team handles the physical pickup."],
          ["Quality", "Record the incident, investigate the cause and assign corrective actions with supporting evidence.", "If the team cancels an action, the record retains the reason."],
          ["Customers and contacts", "Keep company details and contacts together and review possible duplicates.", "The profile identifies the customer. The case records how the request was handled."],
          ["People and permissions", "Organize people by location, department and role.", "Permissions determine which cases each person can access."],
          ["Reports", "Review response times, decisions, quality and activity by customer.", "Reports describe recorded work. The team makes the decisions."],
          ["Settings", "Define deadlines, mailboxes, reasons, decisions, product lines, plants and teams.", "These rules guide the work. The assessment of each claim belongs in its case file."],
        ],
      },
    },
  },
  es: {
    title: "Proyectos,",
    titleRest: "de\u00A0cerca.",
    browse: "Elegir proyecto",
    details: "Ver detalles",
    previous: "Proyecto anterior",
    next: "Proyecto siguiente",
    back: "Proyectos",
    modules: "Módulos del sistema",
    role: "Qué permite",
    limit: "Hasta dónde llega",
    mobile: "En el teléfono",
    visit: "Visitar el sitio",
    newTab: "se abre en otra pestaña",
    internal: "Demostración con datos ficticios. El sistema real es de acceso privado.",
    items: {
      centerQuest: {
        title: "Center Quest",
        kind: "Sitio web corporativo",
        summary: "El sitio comercial de una empresa dominicana de call center, operaciones y sistemas. Explica cada línea de negocio y conduce a la solicitud de cotización.",
        alt: "Portada de Center Quest, con su robot sobre fondo oscuro.",
        headline: "Una cotización que empieza por escuchar.",
        introduction: "Una empresa que busca atender llamadas necesita explicar cuántas recibe y en qué horarios. Otra que quiere sustituir su sistema de trabajo tiene preguntas distintas. La web de Center Quest empieza por distinguir esas necesidades.",
        chapters: [
          ["Elegir un servicio", "La portada abre tres caminos. Atención al cliente muestra cómo se atienden las conversaciones. Operaciones explica qué procesos puede asumir un equipo externo. Desarrollo de sistemas presenta herramientas adaptadas al trabajo de la empresa."],
          ["Preparar la conversación", "El formulario cambia con el servicio elegido. Para llamadas pregunta por volumen, idiomas, canales y horarios. Para desarrollo pregunta si se parte de cero, se reemplaza una herramienta o se integra una existente. La persona deja sus datos para que el equipo comercial pueda responder. El envío es una solicitud de cotización, sin precio automático."],
          ["La vida del sitio", "Quien busca trabajo puede consultar vacantes y postularse. El equipo dispone de espacios para revisar candidaturas, organizar su banco de talento y editar el blog."],
        ],
      },
      manosQueAyudan: {
        title: "Fundación Manos que Ayudan",
        kind: "Sitio web institucional",
        summary: "Las jornadas de salud y ayuda comunitaria de la fundación, contadas con sus propias fotografías y una vía clara para donar.",
        alt: "Portada de la Fundación Manos que Ayudan, con su logo de colores sobre fondo claro.",
        phoneCaption: "La portada móvil presenta la labor de la fundación y sus jornadas comunitarias.",
        headline: "Lo que pasó en Juan Santiago.",
        introduction: "En Juan Santiago, Elías Piña, la fundación reunió a familias en el parque municipal y el centro comunitario. La crónica cuenta cómo se distribuyeron vitaminas prenatales, medicamentos, lentes de lectura y sillas de ruedas.",
        chapters: [
          ["Una jornada, un lugar", "La portada presenta el trabajo de la fundación. Al entrar en una jornada, la fecha, el lugar y el relato sitúan las fotografías. Los pies de imagen explican qué está pasando en cada escena."],
          ["De la historia a la colaboración", "Quien decide ayudar encuentra las vías de aporte y puede copiar los datos necesarios para una transferencia. La operación se realiza por el canal indicado. La página explica cómo colaborar."],
        ],
      },
      fdi: {
        title: "FDI",
        kind: "Portal de inmuebles",
        summary: "El catálogo público del Fondo de Desarrollo de Infraestructuras. Cada inmueble se encuentra por filtros o en el mapa nacional, y el propio equipo actualiza el inventario.",
        alt: "Portada del portal del FDI, con la presentación del fondo sobre una vista aérea.",
        phoneCaption: "La ficha móvil reúne la información de un terreno en La Romana.",
        headline: "Del mapa a la parcela.",
        introduction: "Quien busca un terreno puede conocer la provincia y desconocer el número de parcela. En el portal del Fondo de Desarrollo de Infraestructuras puede empezar por el mapa nacional o por el catálogo y llegar a una ficha concreta.",
        chapters: [
          ["Dos maneras de buscar", "El catálogo admite una búsqueda por texto y filtros por tipo, provincia y estado. Se puede ordenar por superficie o precio. El mapa ofrece una entrada geográfica al inventario."],
          ["Leer la ficha", "El detalle reúne los datos disponibles del inmueble y sus fotografías. Cuando corresponde, permite registrar interés para recibir un aviso al abrirse la convocatoria."],
          ["Preparar una oferta", "La guía de compra reúne los documentos para preparar y presentar una oferta física. Registrar interés y presentar una oferta son pasos distintos."],
        ],
      },
      operations: {
        title: "Sistema de llamadas y tickets",
        kind: "Demo de sistema interno",
        summary: "Llamadas, tickets y campañas de una operación de soporte en un mismo lugar. La telefonía integrada mantiene cada llamada junto a su caso.",
        alt: "Panel de operaciones con datos de muestra: volumen de llamadas, actividad de agentes y seguimientos.",
        headline: "Cuando el cliente vuelve a llamar.",
        introduction: "Un cliente llama por segunda vez. La persona que lo atiende puede revisar las conversaciones anteriores, leer la última nota y averiguar si alguien quedó en llamarlo. Si la consulta requiere otra gestión, el equipo registra el caso y deja constancia del próximo paso.",
        chapters: [
          ["Panel de actividad", "Consultar llamadas, actividad de agentes y seguimientos pendientes.", "El detalle de una conversación se consulta en su registro."],
          ["Telefonía y mensajes", "Consultar actividad de llamadas y mensajes de Aircall.", "Las líneas que generan casos se configuran por separado."],
          ["Centro de contacto", "Revisar llamadas, tickets y gestiones manuales en una vista común.", "Puede existir una gestión sin llamada asociada."],
          ["Tickets", "Abrir un caso, sumar actualizaciones y consultar adjuntos.", "Terminar una llamada no equivale a resolver el caso."],
          ["Seguimientos", "Agendar una próxima llamada y consultar las pendientes.", "Una llamada programada sigue pendiente hasta que se gestione."],
          ["Clientes", "Consultar la cronología de una persona y conservar notas para futuras conversaciones.", "Las notas generales del cliente y las de un caso tienen alcances distintos."],
          ["Campañas", "Agrupar iniciativas por ubicación y tipo, editar sus datos y archivarlas.", "La evaluación por periodo se hace en los informes."],
          ["Ubicaciones y propietarios", "Mantener las fichas de los recintos y sus propietarios y consultar casos por ubicación.", "El registro del propietario es distinto del historial del cliente atendido."],
          ["Informes", "Revisar actividad por campaña o recinto y exportar informes de campaña en PDF o Excel.", "El informe refleja los filtros elegidos. No modifica los registros de origen."],
          ["Equipo y configuración", "Administrar usuarios, líneas y opciones para clasificar llamadas, tickets y campañas.", "La administración está reservada a los perfiles autorizados."],
        ],
      },
      requests: {
        title: "Sistema de solicitudes y reclamos",
        kind: "Demo de sistema interno",
        summary: "Cada solicitud o reclamo llega al departamento correcto y se mide contra su plazo. El correo y los procesos de calidad viven en el mismo sistema.",
        alt: "Panel de solicitudes con tickets por departamento y tareas pendientes. Datos ficticios.",
        phoneCaption: "Desde el teléfono, el equipo puede consultar la lista de tickets. Los datos son ficticios.",
        headline: "El recorrido de una reclamación.",
        introduction: "Un cliente escribe porque la mercancía que recibió difiere de la esperada. Desde el correo, el equipo puede abrir un ticket, asignar la investigación y seguir el plazo. Según lo que encuentre, puede documentar una discrepancia, solicitar un retiro o abrir un plan de acción.",
        chapters: [
          ["Panel de actividad", "Consultar la carga de trabajo y detectar pendientes o vencimientos.", "El equipo actúa sobre el caso en su ficha."],
          ["Correo compartido", "Leer conversaciones, usar plantillas, responder y crear un ticket desde un mensaje.", "El equipo decide qué conversación necesita convertirse en caso."],
          ["Tickets", "Registrar el motivo, departamento, plazo, seguimiento y veredicto de una solicitud.", "Una solicitud ordinaria puede resolverse sin iniciar una investigación de calidad."],
          ["Tareas y asignaciones", "Repartir trabajo y reunir en una vista lo asignado a cada persona.", "También hay tareas independientes de un ticket."],
          ["Reclamaciones", "Documentar formalmente el reclamo del cliente dentro de su caso.", "Registrar el reclamo deja pendiente la evaluación correspondiente."],
          ["Discrepancias de carga", "Abrir una investigación sobre diferencias en la carga.", "Solicitar el retiro de mercancía requiere una gestión separada."],
          ["Retiros", "Detallar mercancía, cantidades, empaque e importe en la solicitud.", "La solicitud documenta lo que se pide retirar. La recogida física queda a cargo del equipo."],
          ["Calidad", "Registrar el hecho, investigar la causa y definir acciones con responsables y evidencias.", "Si una acción se anula, se conserva la justificación."],
          ["Clientes y contactos", "Reunir los datos de la empresa y las personas de contacto y revisar posibles duplicados.", "La ficha identifica al cliente. El expediente conserva la gestión del caso."],
          ["Personal y permisos", "Organizar colaboradores por sede, departamento y rol.", "Cada persona accede a los casos que le corresponden según sus permisos."],
          ["Reportes", "Revisar plazos de atención, veredictos, calidad y actividad por cliente.", "Las cifras describen el trabajo registrado. Las decisiones corresponden al equipo."],
          ["Configuración", "Definir plazos, buzones, motivos, veredictos, líneas de productos, plantas y equipos.", "Estas reglas orientan la atención. La evaluación de cada reclamo se registra en su expediente."],
        ],
      },
    },
  },
};
