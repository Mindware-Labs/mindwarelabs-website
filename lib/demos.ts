import type { Lang } from "./detect-lang";

/* Textos y datos de muestra de las demostraciones de «Servicios». */
export type DemoMessages = {
  sheet: { label: string; file: string; app: string; columns: readonly string[]; messy: readonly (readonly string[])[]; clean: readonly (readonly string[])[]; note: string };
  booking: { view: string; web: string; mobile: string; title: string; days: readonly string[]; dates: readonly string[]; hours: string; slots: readonly string[]; summary: string; booked: string; confirm: string; undo: string };
  sync: { order: string; customer: string; product: string; amount: string; less: string; more: string; link: string; linked: string; unlinked: string; fresh: string; stale: string; units: string; systems: { store: string; stock: string; books: string; shipping: string }; box: string; boxes: string };
  flow: { run: string; running: string; steps: readonly { title: string; done: string }[]; idle: string };
  cloud: { from: string; to: string; share: string; steps: readonly { at: number; text: string }[]; back: string };
  extract: { message: readonly { text: string; field?: number }[]; fields: readonly { name: string; value: string }[]; result: string; again: string };
};

export const demos: Record<Lang, DemoMessages> = {
  es: {
    sheet: {
      label: "Comparar la hoja de cálculo con el sistema", file: "pedidos_FINAL_v3 (2).xlsx", app: "Pedidos de hoy",
      columns: ["Pedido", "Cliente", "Cantidad", "Entrega", "Estado"],
      messy: [["1042", "cafe luna", "40?", "vier", "listo creo"], ["1043 bis", "Café Luna (2)", "12 cj", "17/12", "PREGUNTAR"], ["", "Taller Sur", "#REF!", "ayer", "??"], ["1044", "taller sur sa", "60", "", "pagado?"], ["1045", "Marta - nuevo", "ocho", "urgente", "ver correo"]],
      clean: [["1042", "Café Luna", "40", "Vie 18", "Listo"], ["1043", "Café Luna", "12", "Jue 17", "En preparación"], ["1044", "Taller Sur", "60", "Lun 21", "Pagado"], ["1045", "Marta Gil", "8", "Mié 16", "Urgente"], ["1046", "Nueva Era", "24", "Mar 22", "Recibido"]],
      note: "Arrastra para comparar",
    },
    booking: { view: "Tamaño de pantalla", web: "Web", mobile: "Móvil", title: "Reserva tu visita", days: ["Lun", "Mar", "Mié", "Jue", "Vie"], dates: ["14", "15", "16", "17", "18"], hours: "Horas libres", slots: ["9:00", "10:30", "12:00", "15:00", "16:30", "18:00"], summary: "Visita", booked: "Visita reservada", confirm: "Confirmar", undo: "Reservada" },
    sync: {
      order: "Pedido 1047", customer: "Café Luna", product: "Lámpara", amount: "Cantidad", less: "Quitar una", more: "Añadir una",
      link: "Sistemas conectados", linked: "Un cambio llega a todos.", unlinked: "Alguien tendrá que copiarlo a mano.", fresh: "Al día", stale: "Sin actualizar", units: "disponibles",
      systems: { store: "Tienda", stock: "Inventario", books: "Contabilidad", shipping: "Envíos" }, box: "caja", boxes: "cajas",
    },
    flow: {
      run: "Simular un pedido", running: "En curso…", idle: "En espera",
      steps: [{ title: "Llega el pedido", done: "Pedido 1047 recibido" }, { title: "Revisa el inventario", done: "24 unidades reservadas" }, { title: "Crea la factura", done: "Factura lista para enviar" }, { title: "Avisa al cliente", done: "Confirmación enviada" }],
    },
    cloud: {
      from: "Servidor de la oficina", to: "Nube", share: "Visitas que pasan a la nube", back: "En cada paso se puede volver al anterior.",
      steps: [{ at: 0, text: "Todo sigue en el servidor de la oficina." }, { at: 10, text: "Una parte pequeña prueba la nube." }, { at: 50, text: "La mitad ya usa la nube." }, { at: 100, text: "Todo corre en la nube y el servidor se puede apagar." }],
    },
    extract: {
      message: [{ text: "Hola, soy " }, { text: "Laura, de Café Luna", field: 0 }, { text: ". Necesitamos " }, { text: "40 cajas medianas", field: 1 }, { text: " para " }, { text: "el viernes", field: 2 }, { text: ". La última vez " }, { text: "llegaron dos rotas", field: 3 }, { text: ", ¿pueden revisarlo?" }],
      fields: [{ name: "Cliente", value: "Café Luna" }, { name: "Pedido", value: "40 × caja mediana" }, { name: "Entrega", value: "Viernes 18" }, { name: "Incidencia", value: "2 cajas dañadas" }],
      result: "Datos que extrae el sistema", again: "Leer otra vez",
    },
  },
  en: {
    sheet: {
      label: "Compare the spreadsheet with the system", file: "orders_FINAL_v3 (2).xlsx", app: "Today's orders",
      columns: ["Order", "Customer", "Quantity", "Delivery", "Status"],
      messy: [["1042", "cafe luna", "40?", "fri", "ready i think"], ["1043 bis", "Café Luna (2)", "12 bx", "12/17", "ASK SOMEONE"], ["", "South Works", "#REF!", "yesterday", "??"], ["1044", "south works inc", "60", "", "paid?"], ["1045", "Marta - new", "eight", "urgent", "see email"]],
      clean: [["1042", "Café Luna", "40", "Fri 18", "Ready"], ["1043", "Café Luna", "12", "Thu 17", "In progress"], ["1044", "South Works", "60", "Mon 21", "Paid"], ["1045", "Marta Gil", "8", "Wed 16", "Urgent"], ["1046", "New Era", "24", "Tue 22", "Received"]],
      note: "Drag to compare",
    },
    booking: { view: "Screen size", web: "Web", mobile: "Mobile", title: "Book your visit", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], dates: ["14", "15", "16", "17", "18"], hours: "Open times", slots: ["9:00", "10:30", "12:00", "15:00", "16:30", "18:00"], summary: "Visit", booked: "Visit booked", confirm: "Confirm", undo: "Booked" },
    sync: {
      order: "Order 1047", customer: "Café Luna", product: "Lamp", amount: "Quantity", less: "Remove one", more: "Add one",
      link: "Connected systems", linked: "One change reaches them all.", unlinked: "Someone will have to copy it by hand.", fresh: "Up to date", stale: "Out of date", units: "available",
      systems: { store: "Store", stock: "Inventory", books: "Accounting", shipping: "Shipping" }, box: "box", boxes: "boxes",
    },
    flow: {
      run: "Simulate an order", running: "Running…", idle: "Waiting",
      steps: [{ title: "Order arrives", done: "Order 1047 received" }, { title: "Checks inventory", done: "24 units reserved" }, { title: "Creates invoice", done: "Invoice ready to send" }, { title: "Notifies customer", done: "Confirmation sent" }],
    },
    cloud: {
      from: "Office server", to: "Cloud", share: "Visits moved to the cloud", back: "At every step you can return to the previous one.",
      steps: [{ at: 0, text: "Everything still runs on the office server." }, { at: 10, text: "A small share tries the cloud." }, { at: 50, text: "Half already use the cloud." }, { at: 100, text: "Everything runs in the cloud and the server can be turned off." }],
    },
    extract: {
      message: [{ text: "Hi, this is " }, { text: "Laura from Café Luna", field: 0 }, { text: ". We need " }, { text: "40 medium boxes", field: 1 }, { text: " by " }, { text: "Friday", field: 2 }, { text: ". Last time " }, { text: "two arrived broken", field: 3 }, { text: ", could you check?" }],
      fields: [{ name: "Customer", value: "Café Luna" }, { name: "Order", value: "40 × medium box" }, { name: "Delivery", value: "Friday 18" }, { name: "Issue", value: "2 damaged boxes" }],
      result: "What the system extracts", again: "Read again",
    },
  },
};
