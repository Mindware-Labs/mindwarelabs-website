/* La forma del copy la fija el propio diccionario: los componentes tipan sus
   props contra estos alias en vez de redeclarar la estructura, que es lo que
   se desincroniza en cuanto alguien añade un campo. */
export type Translations = typeof en;
export type ServiceCopy = Translations["services"];
export type Service = ServiceCopy["items"][number];

export const en = {
  nav: {
    /* Destinos previstos de la cabecera. Solo se muestran los que lista
       NAV_SECTIONS en lib/site.ts, es decir, las secciones que ya existen. */
    sections: {
      services: "Services",
      process: "How we work",
      about: "About",
      projects: "Projects",
    },
    cta: "Let's discuss your project",
    home: "Mindware Labs, home",
    /* Cabecera de portada. Las opciones salen de NAV_SECTIONS (lib/site.ts):
       solo secciones que ya existen. */
    label: "Main",
    menu: "Menu",
    language: "Language",
  },
  /* Nombre de cada idioma en su propia lengua: así lo reconoce quien lo
     busca, lea el idioma activo que lea. */
  languages: {
    es: "Español",
    en: "English",
  },
  /* Título y descripción del documento en cada idioma (app/layout.tsx y
     LangProvider, que lo actualiza al cambiar de idioma). */
  meta: {
    title: "Mindware Labs — Software Engineering Studio",
    description:
      "Mindware Labs is a software engineering studio based in Latin America. We engineer software end to end: web and mobile products, API and systems integrations, workflow automation, cloud platforms, and AI and data solutions. From the first call, you talk to a founder.",
  },
  hero: {
    /* Dos tiempos del titular: declaración principal en dos líneas balanceadas
       y continuación diferenciada en escala, peso y tono. */
    headline: ["Software", "engineering."],
    headlineRest: "End to end.",
    lead: "We design and build the software your business runs on: web\u00A0and\u00A0mobile products, integrations, automation, cloud, data and\u00A0AI.",
    cta: "Let's discuss your project",
    visualPlaceholder: "Hero visual goes here",
  },
  trust: {
    eyebrow: "Proven results across projects & industries",
    heading1: "Trusted by Clients.",
    heading2: "Driven by Results.",
    stats: [
      { value: "50+", label: "Projects Delivered" },
      { value: "8+", label: "Industries Served" },
      { value: "98%", label: "Client Satisfaction" },
      { value: "3×", label: "Faster to Market" },
    ],
    gaugeCaption: "Our clients love working with us",
    builtWith: "Built with",
  },
  services: {
    eyebrow: "Software engineering, end to end.",
    heading1: "Six capabilities.",
    heading2: "One connected brain.",
    sub: "One engineering practice, opened up. Six disciplines that share the same tissue — from the first idea to a platform ready to scale.",
    theProblem: "The Problem",
    ourApproach: "Our Approach",
    items: [
      {
        title: "Custom Software Development",
        kicker: "Built for your operation",
        problem: "Generic software forces your team into workflows that do not fit the business.",
        solution: "We engineer systems around your real operation, without templates or unnecessary compromises.",
      },
      {
        title: "Web & Mobile Products",
        kicker: "One product, every screen",
        problem: "A fragmented experience makes adoption difficult and slows down your product.",
        solution: "We create fast, intuitive digital products with a consistent experience across every device.",
      },
      {
        title: "API & Systems Integration",
        kicker: "Your stack, synchronized",
        problem: "Disconnected tools create data silos and broken handoffs across your stack.",
        solution: "We connect platforms and data through reliable APIs that keep every part of the business in sync.",
      },
      {
        title: "Workflow Automation",
        kicker: "Less friction, more capacity",
        problem: "Repetitive tasks drain hours your team could spend on work that actually matters.",
        solution: "We automate critical workflows end to end, reducing errors and returning time to your team.",
      },
      {
        title: "Cloud & Platform Engineering",
        kicker: "Infrastructure that scales",
        problem: "Fragile infrastructure turns every growth milestone into an operational risk.",
        solution: "We design secure, observable cloud foundations that grow with your users and your operation.",
      },
      {
        title: "AI & Data Solutions",
        kicker: "Intelligence with context",
        problem: "Scattered data and generic AI tools rarely translate into useful business decisions.",
        solution: "We turn your data into practical AI capabilities, decision tools, and measurable automation.",
      },
    ],
  },
  process: {
    eyebrow: "How We Work",
    heading1: "No Black Boxes.",
    heading2: "Just a Clear Process.",
    sub: "You'll always know what's happening, what comes next, and why.",
    steps: [
      {
        title: "Discovery",
        description: "We dive deep into your business, goals, and challenges to understand exactly what needs to be built—and why.",
      },
      {
        title: "Design",
        description: "We architect the solution, define the tech stack, and design the UX before writing a single line of code.",
      },
      {
        title: "Development",
        description: "We build with precision and transparency, with regular demos so you always know exactly where things stand.",
      },
      {
        title: "Delivery",
        description: "We deploy, monitor, and support your product—ensuring a smooth launch and long-term reliability.",
      },
    ],
  },
  projects: {
    eyebrow: "Case Studies",
    heading1: "Real Problems.",
    heading2: "Real Results.",
    sub: "We measure success by the business impact we create — not the lines of code we write.",
    problem: "Problem",
    solution: "Solution",
    items: [
      {
        category: "E-Commerce",
        title: "Platform Modernization",
        tag: "Web Development",
        problem: "A growing retailer's legacy platform caused 40% cart abandonment due to slow load times and a broken checkout flow.",
        solution: "We rebuilt the entire stack with React + Node.js, implementing real-time inventory and a streamlined, mobile-first checkout.",
        metrics: [
          { value: "+35%", label: "Revenue Growth" },
          { value: "−60%", label: "Cart Abandonment" },
        ],
      },
      {
        category: "Field Operations",
        title: "Workflow Automation System",
        tag: "Process Automation",
        problem: "A logistics company spent 20+ hours per week per team on paper-based data entry and manual reporting.",
        solution: "We built a mobile-first operations app with offline support, automated reporting, and live dashboards.",
        metrics: [
          { value: "85%", label: "Less Manual Work" },
          { value: "$180K", label: "Saved Annually" },
        ],
      },
      {
        category: "SaaS Infrastructure",
        title: "Multi-Platform API Hub",
        tag: "API Integration",
        problem: "Eight disconnected tools created data inconsistencies, duplicate records, and a frustrated support team.",
        solution: "We architected a unified API gateway with real-time sync, event-driven architecture, and a central admin dashboard.",
        metrics: [
          { value: "100%", label: "Data Accuracy" },
          { value: "−40%", label: "Support Tickets" },
        ],
      },
    ],
  },
  cta: {
    eyebrow: "Free 30-minute discovery call",
    heading1: "Speak Directly with Our Founder —",
    heading2: "Not a Sales Rep.",
    body: "In our discovery call, I'll personally walk you through exactly how we'd approach your project — no hand-offs, no fluff.",
    quote: "\u201cMost clients come in with a vague idea. We always leave the call with a clear, actionable plan.\u201d",
    cta: "Book a Free Discovery Call",
    fine: "30 minutes · Free · No commitment",
    name: "Sebastián López",
    role: "Co-Founder & Business Development Lead",
    available: "Available for new projects",
  },
  footer: {
    links: ["Services", "Process", "Projects"],
    hrefs: ["#services", "#process", "#projects"],
  },
  comingSoon: {
    badge: "Site under construction",
    line1: "We're building",
    line2: "something exceptional.",
    sub: "Our new site is in development. We'll be back shortly with everything we design and build at Mindware Labs.",
    contactLabel: "In the meantime, let's talk",
    emailCta: "Write to us",
    copy: "Copy",
    copied: "Copied",
    tagline: "Software Engineering Studio · Latin America",
    status: "Launching soon",
  },
};

export const es: typeof en = {
  nav: {
    sections: {
      services: "Servicios",
      process: "Cómo trabajamos",
      about: "Nosotros",
      projects: "Proyectos",
    },
    cta: "Hablemos de tu proyecto",
    home: "Mindware Labs, inicio",
    label: "Principal",
    menu: "Menú",
    language: "Idioma",
  },
  languages: {
    es: "Español",
    en: "English",
  },
  meta: {
    title: "Mindware Labs — Estudio de ingeniería de software",
    description:
      "Mindware Labs es un estudio de ingeniería de software con base en Latinoamérica. Hacemos ingeniería de software de principio a fin: productos web y móviles, integraciones de APIs y sistemas, automatización de procesos, plataformas en la nube y soluciones de IA y datos. Desde la primera llamada, hablas con un fundador.",
  },
  hero: {
    headline: ["Ingeniería", "de software."],
    headlineRest: "De principio a fin.",
    lead: "Diseñamos y construimos el software con el que opera tu empresa: productos web\u00A0y\u00A0móviles, integraciones, automatización, nube, datos e\u00A0IA.",
    cta: "Hablemos de tu proyecto",
    visualPlaceholder: "Aquí irá el elemento visual del hero",
  },
  trust: {
    eyebrow: "Resultados comprobados en proyectos e industrias",
    heading1: "Clientes que Confían.",
    heading2: "Resultados que Hablan.",
    stats: [
      { value: "50+", label: "Proyectos Entregados" },
      { value: "8+", label: "Industrias Atendidas" },
      { value: "98%", label: "Satisfacción del Cliente" },
      { value: "3×", label: "Más Rápido al Mercado" },
    ],
    gaugeCaption: "Nuestros clientes aman trabajar con nosotros",
    builtWith: "Construido con",
  },
  services: {
    eyebrow: "Ingeniería de software, de punta a punta.",
    heading1: "Seis capacidades.",
    heading2: "Un solo cerebro conectado.",
    sub: "Una sola práctica de ingeniería, abierta. Seis disciplinas que comparten el mismo tejido: desde la primera idea hasta una plataforma lista para escalar.",
    theProblem: "El Problema",
    ourApproach: "Nuestro Enfoque",
    items: [
      {
        title: "Desarrollo de Software a Medida",
        kicker: "Hecho para tu operación",
        problem: "El software genérico obliga a tu equipo a adaptarse a procesos que no encajan con el negocio.",
        solution: "Diseñamos sistemas alrededor de tu operación real, sin plantillas ni compromisos innecesarios.",
      },
      {
        title: "Productos Web y Móviles",
        kicker: "Un producto, cada pantalla",
        problem: "Una experiencia fragmentada dificulta la adopción y ralentiza el crecimiento del producto.",
        solution: "Creamos productos digitales rápidos e intuitivos, con una experiencia consistente en cada dispositivo.",
      },
      {
        title: "Integración de APIs y Sistemas",
        kicker: "Tu stack, sincronizado",
        problem: "Las herramientas desconectadas crean silos de datos y puntos de transferencia rotos.",
        solution: "Conectamos plataformas y datos mediante APIs confiables que mantienen todo el negocio sincronizado.",
      },
      {
        title: "Automatización de Procesos",
        kicker: "Menos fricción, más capacidad",
        problem: "Las tareas repetitivas consumen horas que tu equipo podría dedicar a trabajo de mayor impacto.",
        solution: "Automatizamos flujos críticos de punta a punta, reduciendo errores y devolviéndole tiempo a tu equipo.",
      },
      {
        title: "Ingeniería Cloud y Plataformas",
        kicker: "Infraestructura que escala",
        problem: "Una infraestructura frágil convierte cada etapa de crecimiento en un riesgo operativo.",
        solution: "Diseñamos bases cloud seguras y observables que crecen con tus usuarios y tu operación.",
      },
      {
        title: "Soluciones de IA y Datos",
        kicker: "Inteligencia con contexto",
        problem: "Los datos dispersos y las herramientas genéricas de IA rara vez producen decisiones útiles.",
        solution: "Convertimos tus datos en capacidades prácticas de IA, herramientas de decisión y automatización medible.",
      },
    ],
  },
  process: {
    eyebrow: "Cómo Trabajamos",
    heading1: "Sin Cajas Negras.",
    heading2: "Solo un Proceso Claro.",
    sub: "Siempre sabrás qué está pasando, qué viene después y por qué.",
    steps: [
      {
        title: "Descubrimiento",
        description: "Nos adentramos en tu negocio, objetivos y desafíos para entender exactamente qué hay que construir y por qué.",
      },
      {
        title: "Diseño",
        description: "Arquitectamos la solución, definimos el stack tecnológico y diseñamos la UX antes de escribir una sola línea de código.",
      },
      {
        title: "Desarrollo",
        description: "Construimos con precisión y transparencia, con demos regulares para que siempre sepas exactamente cómo van las cosas.",
      },
      {
        title: "Entrega",
        description: "Desplegamos, monitoreamos y damos soporte a tu producto, asegurando un lanzamiento fluido y confiabilidad a largo plazo.",
      },
    ],
  },
  projects: {
    eyebrow: "Casos de Estudio",
    heading1: "Problemas Reales.",
    heading2: "Resultados Reales.",
    sub: "Medimos el éxito por el impacto que generamos en el negocio, no por las líneas de código que escribimos.",
    problem: "Problema",
    solution: "Solución",
    items: [
      {
        category: "Comercio Electrónico",
        title: "Modernización de Plataforma",
        tag: "Desarrollo Web",
        problem: "La plataforma heredada de un retailer en crecimiento causaba un 40% de abandono de carrito por tiempos de carga lentos y un flujo de pago roto.",
        solution: "Reconstruimos toda la pila con React + Node.js, implementando inventario en tiempo real y un checkout optimizado para móviles.",
        metrics: [
          { value: "+35%", label: "Crecimiento de Ingresos" },
          { value: "−60%", label: "Abandono de Carrito" },
        ],
      },
      {
        category: "Operaciones de Campo",
        title: "Sistema de Automatización",
        tag: "Automatización de Procesos",
        problem: "Una empresa de logística gastaba más de 20 horas semanales por equipo en ingreso de datos manual y reportes en papel.",
        solution: "Construimos una app de operaciones mobile-first con soporte offline, reportes automatizados y dashboards en vivo.",
        metrics: [
          { value: "85%", label: "Menos Trabajo Manual" },
          { value: "$180K", label: "Ahorro Anual" },
        ],
      },
      {
        category: "Infraestructura SaaS",
        title: "Hub de API Multi-Plataforma",
        tag: "Integración de API",
        problem: "Ocho herramientas desconectadas generaban inconsistencias de datos, registros duplicados y un equipo de soporte frustrado.",
        solution: "Arquitectamos un gateway de API unificado con sincronización en tiempo real, arquitectura orientada a eventos y un dashboard de administración central.",
        metrics: [
          { value: "100%", label: "Precisión de Datos" },
          { value: "−40%", label: "Tickets de Soporte" },
        ],
      },
    ],
  },
  cta: {
    eyebrow: "Llamada de descubrimiento gratuita de 30 minutos",
    heading1: "Habla Directamente con Nuestro Fundador —",
    heading2: "No con un Vendedor.",
    body: "En nuestra llamada, te guiaré personalmente por cómo abordaríamos tu proyecto — sin intermediarios, sin rodeos.",
    quote: "\u201cLa mayoría de los clientes llegan con una idea vaga. Siempre salimos de la llamada con un plan claro y accionable.\u201d",
    cta: "Agendar llamada de descubrimiento",
    fine: "30 minutos · Gratis · Sin compromiso",
    name: "Sebastián López",
    role: "Co-Fundador y Líder de Desarrollo de Negocio",
    available: "Disponible para nuevos proyectos",
  },
  footer: {
    links: ["Servicios", "Proceso", "Proyectos"],
    hrefs: ["#services", "#process", "#projects"],
  },
  comingSoon: {
    badge: "Sitio en construcción",
    line1: "Estamos construyendo",
    line2: "algo excepcional.",
    sub: "Nuestro nuevo sitio está en desarrollo. Volvemos muy pronto con todo lo que diseñamos y construimos en Mindware Labs.",
    contactLabel: "Mientras tanto, hablemos",
    emailCta: "Escríbenos",
    copy: "Copiar",
    copied: "Copiado",
    tagline: "Estudio de Ingeniería de Software · Latinoamérica",
    status: "Muy pronto",
  },
};
