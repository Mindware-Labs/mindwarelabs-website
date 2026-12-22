import type { Lang } from "./detect-lang";

/* Lo que se lee de cada proyecto en la tarjeta y en su ficha. */
type Project<Screen> = {
  title: string;
  kind: string;
  summary: string;
  scope: readonly string[];
  /* Descripción de la imagen para lectores de pantalla. */
  alt: string;
  /* Textos de la interfaz dibujada. */
  screen: Screen;
};

type Entry = readonly [title: string, detail: string];

export type ProjectsMessages = {
  title: string;
  titleRest: string;
  previous: string;
  next: string;
  close: string;
  items: {
    store: Project<{
      sections: readonly [string, string, string];
      lead: readonly [string, string];
      goods: { lamp: string; vase: string; stool: string };
      cart: string;
      total: string;
      pay: string;
    }>;
    field: Project<{ offline: string; route: string; stops: readonly [Entry, Entry, Entry, Entry]; start: string }>;
    hub: Project<{ sales: string; payments: string; support: string; stock: string; billing: string; shipping: string }>;
    approvals: Project<{
      invoice: string;
      supplier: string;
      order: readonly [string, string];
      lines: readonly (readonly [string, string])[];
      total: string;
      steps: readonly [Entry, Entry, Entry, Entry];
      approve: string;
      sendBack: string;
    }>;
    assistant: Project<{
      document: string;
      clause: string;
      quote: string;
      nextClause: string;
      question: string;
      answer: string;
      source: string;
      prompt: string;
    }>;
  };
};

/* Contenido de muestra: sin clientes ni resultados. Sustituirlo por los
   proyectos reales antes de publicar. */
export const projectsMessages: Record<Lang, ProjectsMessages> = {
  en: {
    title: "Projects,",
    titleRest: "up\u00A0close.",
    previous: "Previous project",
    next: "Next project",
    close: "Close",
    items: {
      store: {
        title: "Online store",
        kind: "Web and mobile",
        summary: "Catalog, cart and payment in a single flow, as comfortable on a phone as on a desktop.",
        scope: ["Product design", "Web store", "Inventory dashboard"],
        alt: "A homeware store in a browser, with the cart open on a phone.",
        screen: {
          sections: ["Lighting", "Table", "Seating"],
          lead: ["Objects made", "to stay home"],
          goods: { lamp: "Alba lamp", vase: "Duna vase", stool: "Olmo stool" },
          cart: "Your cart",
          total: "Total",
          pay: "Pay",
        },
      },
      field: {
        title: "Field operations",
        kind: "Mobile app",
        summary: "The day's route, visits and signatures on the team's phones. It keeps working offline.",
        scope: ["Mobile app", "Offline mode", "Route map"],
        alt: "A map with a four-stop route and a phone showing the list of visits.",
        screen: {
          offline: "Offline, everything saved",
          route: "Today's route",
          stops: [
            ["North Workshop", "Equipment check"],
            ["Central Warehouse", "Delivery and signature"],
            ["Park Clinic", "Maintenance"],
            ["South Office", "Installation"],
          ],
          start: "Start visit",
        },
      },
      hub: {
        title: "Integration hub",
        kind: "APIs and systems",
        summary: "Six tools that never talked to each other now share the same data through a single point.",
        scope: ["Central API", "Data sync", "Event log"],
        alt: "Six systems connected to a central core.",
        screen: { sales: "Sales", payments: "Payments", support: "Support", stock: "Inventory", billing: "Billing", shipping: "Shipping" },
      },
      approvals: {
        title: "Approval workflow",
        kind: "Automation",
        summary: "Every invoice arrives, gets checked and reaches the right approver without emails or spreadsheets.",
        scope: ["Business rules", "Invoice reading", "Audit trail"],
        alt: "An invoice next to the four steps of its approval.",
        screen: {
          invoice: "Invoice",
          supplier: "Papelería Andina",
          order: ["Order", "PO-218"],
          lines: [["Paper reams", "$240"], ["Cartridges", "$310"], ["Shipping", "$20"]],
          total: "Total",
          steps: [
            ["Invoice received", "Read from email"],
            ["Details validated", "Matches the purchase order"],
            ["Finance approval", "Assigned to Elena R."],
            ["Accounting entry", "Once approved"],
          ],
          approve: "Approve",
          sendBack: "Send back",
        },
      },
      assistant: {
        title: "Document assistant",
        kind: "Data and AI",
        summary: "Plain-language questions about company documents. Every answer shows where it comes from.",
        scope: ["Semantic search", "Source citations", "Team permissions"],
        alt: "An answer from the assistant linked to the contract paragraph it comes from.",
        screen: {
          document: "Service agreement",
          clause: "8. Renewal",
          quote: "The agreement renews every twelve months unless notice is given in writing thirty days in advance.",
          nextClause: "9. Support",
          question: "When do we have to give notice if we don't want to renew?",
          answer: "Thirty days in advance and in writing. Without notice, it renews for twelve months.",
          source: "Service agreement, clause 8",
          prompt: "Ask about your documents",
        },
      },
    },
  },
  es: {
    title: "Proyectos,",
    titleRest: "de\u00A0cerca.",
    previous: "Proyecto anterior",
    next: "Proyecto siguiente",
    close: "Cerrar",
    items: {
      store: {
        title: "Tienda en línea",
        kind: "Web y móvil",
        summary: "Catálogo, carrito y pago en un mismo recorrido, igual de cómodo en el teléfono que en el escritorio.",
        scope: ["Diseño de producto", "Tienda web", "Panel de inventario"],
        alt: "Tienda de objetos para el hogar en un navegador, con el carrito abierto en un teléfono.",
        screen: {
          sections: ["Iluminación", "Mesa", "Asientos"],
          lead: ["Objetos para", "quedarse en casa"],
          goods: { lamp: "Lámpara Alba", vase: "Jarrón Duna", stool: "Banco Olmo" },
          cart: "Tu carrito",
          total: "Total",
          pay: "Pagar",
        },
      },
      field: {
        title: "Operaciones de campo",
        kind: "Aplicación móvil",
        summary: "La ruta del día, las visitas y las firmas en el teléfono del equipo. Sigue funcionando sin conexión.",
        scope: ["App móvil", "Modo sin conexión", "Mapa de rutas"],
        alt: "Mapa con una ruta de cuatro paradas y un teléfono con la lista de visitas.",
        screen: {
          offline: "Sin conexión, todo guardado",
          route: "Ruta de hoy",
          stops: [
            ["Taller Norte", "Revisión de equipo"],
            ["Bodega Central", "Entrega y firma"],
            ["Clínica del Parque", "Mantenimiento"],
            ["Oficina Sur", "Instalación"],
          ],
          start: "Iniciar visita",
        },
      },
      hub: {
        title: "Centro de integraciones",
        kind: "APIs y sistemas",
        summary: "Seis herramientas que no se hablaban comparten los mismos datos a través de un único punto.",
        scope: ["API central", "Sincronización", "Registro de eventos"],
        alt: "Seis sistemas conectados a un núcleo central.",
        screen: { sales: "Ventas", payments: "Pagos", support: "Soporte", stock: "Inventario", billing: "Facturación", shipping: "Envíos" },
      },
      approvals: {
        title: "Flujo de aprobaciones",
        kind: "Automatización",
        summary: "Cada factura llega, se valida y encuentra a quien debe aprobarla sin pasar por correos ni hojas de cálculo.",
        scope: ["Reglas de negocio", "Lectura de facturas", "Historial"],
        alt: "Una factura junto a los cuatro pasos de su aprobación.",
        screen: {
          invoice: "Factura",
          supplier: "Papelería Andina",
          order: ["Orden", "OC-218"],
          lines: [["Resmas de papel", "$240"], ["Cartuchos", "$310"], ["Envío", "$20"]],
          total: "Total",
          steps: [
            ["Factura recibida", "Leída desde el correo"],
            ["Datos validados", "Coincide con la orden de compra"],
            ["Aprobación de Finanzas", "Asignada a Elena R."],
            ["Registro contable", "Al aprobar"],
          ],
          approve: "Aprobar",
          sendBack: "Devolver",
        },
      },
      assistant: {
        title: "Asistente de documentos",
        kind: "Datos e IA",
        summary: "Preguntas en lenguaje natural sobre los documentos de la empresa. Cada respuesta señala de dónde sale.",
        scope: ["Búsqueda semántica", "Citas a la fuente", "Permisos por equipo"],
        alt: "Una respuesta del asistente enlazada al párrafo del contrato del que procede.",
        screen: {
          document: "Contrato de servicio",
          clause: "8. Renovación",
          quote: "El contrato se renueva cada doce meses, salvo aviso por escrito con treinta días de antelación.",
          nextClause: "9. Soporte",
          question: "¿Cuándo hay que avisar si no queremos renovar?",
          answer: "Con treinta días de antelación y por escrito. Si no hay aviso, se renueva por doce meses.",
          source: "Contrato de servicio, cláusula 8",
          prompt: "Pregunta sobre tus documentos",
        },
      },
    },
  },
};
