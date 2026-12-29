import type { Lang } from "./detect-lang";
import type { ShapeName } from "@/components/matter/shapes";
import { projectsMessages } from "./projects";

export type ServiceId = "software" | "devices" | "integrations" | "automation" | "cloud" | "data";

type Item = { title: string; text: string };

/* `on` precede al nombre de la red. */
export type SocialMessages = { label: string; on: string; newTab: string };

export type LandingMessages = {
  services: { heading: string; headingRest: string; intro: string; symptom: string; items: readonly (Item & { id: ServiceId; symptom: string })[] };
  process: { heading: string; headingRest: string; intro: string; items: readonly (Item & { shape: ShapeName; result: string })[]; result: string };
  studio: { heading: string; statement: string; statementRest: string; principles: readonly Item[]; founders: string };
  footer: { label: string; top: string; privacy: string; social: SocialMessages };
  privacy: { title: string; description: string; back: string; updated: string; blocks: readonly Item[] };
};

/* Personas que se muestran en «Estudio», en este orden. Añadir solo nombres y
   cargos confirmados. Con la lista incompleta no se muestra ninguno. */
export const FOUNDERS: readonly { name: string; role: Record<Lang, string> }[] = [
  { name: "Sebastián López", role: { es: "Cofundador, desarrollo de negocio", en: "Co-Founder & Business Development Lead" } },
  { name: "Richard De Leon", role: { es: "Cofundador", en: "Co-Founder" } },
  { name: "Yordy Acosta", role: { es: "Cofundador", en: "Co-Founder" } },
];

export const landing: Record<Lang, LandingMessages> = {
  es: {
    services: {
      heading: "Qué", headingRest: "construimos",
      intro: "Seis formas de resolver un problema de negocio con software. Muchas veces, un proyecto combina varias. Prueba los ejemplos: usan datos de muestra.",
      symptom: "Hace falta cuando",
      items: [
        { id: "software", title: "Software a medida", text: "Sistemas internos y aplicaciones hechos para la forma en que trabaja tu empresa.", symptom: "todo vive en Excel y cada área tiene su propia versión." },
        { id: "devices", title: "Productos web y móviles", text: "Llevamos una idea de producto desde el primer boceto hasta las manos de sus usuarios.", symptom: "tienes una idea de app y no sabes por dónde empezar." },
        { id: "integrations", title: "Integración de APIs y sistemas", text: "Conectamos las herramientas que ya usas para que compartan los mismos datos.", symptom: "alguien copia información a mano de un sistema a otro." },
        { id: "automation", title: "Automatización de procesos", text: "Las tareas repetitivas pasan a un flujo que se ejecuta, avisa y deja registro.", symptom: "los pedidos se pierden entre mensajes de WhatsApp." },
        { id: "cloud", title: "Nube y plataformas", text: "Preparamos la base donde corre tu software: despliegues, bases de datos y monitoreo.", symptom: "hay un sistema viejo que nadie quiere tocar." },
        { id: "data", title: "Inteligencia artificial y datos", text: "Ordenamos tus datos y aplicamos IA donde ayuda a decidir o ahorra trabajo.", symptom: "quieres usar IA, pero no está claro para qué." },
      ],
    },
    process: {
      heading: "De la idea suelta", headingRest: "al sistema en marcha",
      intro: "Cuatro etapas. En cada una sabes qué se está haciendo y qué recibes.",
      result: "Recibes",
      items: [
        { shape: "discovery", title: "Descubrimiento", text: "Hablamos de tu negocio, de lo que hoy no funciona y de lo que quieres lograr.", result: "Una propuesta escrita con alcance, fases e inversión." },
        { shape: "design", title: "Diseño", text: "Definimos cómo se usará el sistema y cómo se construirá, antes de programarlo.", result: "Pantallas y arquitectura para revisar." },
        { shape: "development", title: "Desarrollo", text: "Construimos por partes. Cada una se puede probar cuando está lista.", result: "Avances que funcionan, no solo informes." },
        { shape: "delivery", title: "Entrega", text: "Revisamos seguridad y calidad, publicamos y explicamos cómo operar el sistema.", result: "El sistema en producción y su documentación." },
      ],
    },
    studio: {
      heading: "El estudio",
      statement: "Mindware Labs es un estudio de ingeniería de software con base en Latinoamérica. Lo dirigimos tres fundadores, y desde la primera llamada",
      statementRest: "hablas con uno de nosotros.",
      founders: "Fundadores",
      principles: [
        { title: "Hablas con un fundador", text: "Nos cuentas el problema directamente." },
        { title: "Primero el problema", text: "No vendemos paquetes. La solución depende de lo que necesitas." },
        { title: "De principio a fin", text: "Diseño, desarrollo, integraciones y nube en un mismo equipo." },
      ],
    },
    footer: {
      label: "Pie de página", top: "Volver al principio", privacy: "Privacidad",
      social: { label: "Redes sociales", on: "Mindware Labs en", newTab: projectsMessages.es.newTab },
    },
    privacy: {
      title: "Privacidad", description: "Qué datos recibe Mindware Labs a través de esta web y para qué se usan.", back: "Volver al inicio", updated: "Última actualización: 28 de diciembre de 2026",
      blocks: [
        { title: "Qué datos recibimos", text: "Los que escribes en el formulario de contacto: si escribes como empresa, emprendimiento o independiente, tu nombre, tu correo, la empresa si la indicas y tu mensaje. Para evitar abusos, el servidor guarda además tu dirección IP en memoria durante unos minutos al enviarlo." },
        { title: "Para qué los usamos", text: "Para responderte y conversar sobre tu proyecto. No los vendemos." },
        { title: "Quién los procesa", text: "El mensaje se envía a nuestro correo mediante Resend, un servicio de envío de correo electrónico." },
        { title: "Cookies y analítica", text: "Esta web no usa cookies de publicidad ni herramientas de analítica." },
        { title: "Tus datos", text: "Puedes pedirnos que te digamos qué datos tuyos tenemos, que los corrijamos o que los borremos. Escríbenos a labsmindware@gmail.com." },
      ],
    },
  },
  en: {
    services: {
      heading: "What", headingRest: "we build",
      intro: "Six ways to solve a business problem with software. A project often combines several. Try the examples: they use sample data.",
      symptom: "You need it when",
      items: [
        { id: "software", title: "Custom software", text: "Internal systems and applications made for the way your company works.", symptom: "everything lives in Excel, and each team has its own version." },
        { id: "devices", title: "Web and mobile products", text: "We take a product idea from the first sketch into the hands of its users.", symptom: "you have an app idea and don't know where to start." },
        { id: "integrations", title: "API and systems integration", text: "We connect the tools you already use so they share the same data.", symptom: "someone copies information by hand between systems." },
        { id: "automation", title: "Process automation", text: "Repetitive tasks move to a workflow that runs, notifies and keeps a record.", symptom: "orders get lost in WhatsApp messages." },
        { id: "cloud", title: "Cloud and platforms", text: "We set up the foundation your software runs on: deployments, databases and monitoring.", symptom: "there is an old system nobody wants to touch." },
        { id: "data", title: "Artificial intelligence and data", text: "We organize your data and apply AI where it helps you decide or saves work.", symptom: "you want to use AI, but it isn't clear what for." },
      ],
    },
    process: {
      heading: "From loose idea", headingRest: "to running system",
      intro: "Four stages. In each one, you know what is happening and what you receive.",
      result: "You receive",
      items: [
        { shape: "discovery", title: "Discovery", text: "We talk about your business, what isn't working today and what you want to achieve.", result: "A written proposal with scope, phases and investment." },
        { shape: "design", title: "Design", text: "We define how the system will be used and how it will be built, before coding it.", result: "Screens and architecture to review." },
        { shape: "development", title: "Development", text: "We build in parts. You can try each one when it is ready.", result: "Progress that works, not just reports." },
        { shape: "delivery", title: "Delivery", text: "We review security and quality, launch, and explain how to operate the system.", result: "The system in production, with its documentation." },
      ],
    },
    studio: {
      heading: "The studio",
      statement: "Mindware Labs is a software engineering studio based in Latin America. Three founders run it, and from the first call",
      statementRest: "you talk to one of us.",
      founders: "Founders",
      principles: [
        { title: "You talk to a founder", text: "You explain the problem directly." },
        { title: "The problem comes first", text: "We don't sell packages. The solution depends on what you need." },
        { title: "End to end", text: "Design, development, integrations and cloud in a single team." },
      ],
    },
    footer: {
      label: "Footer", top: "Back to top", privacy: "Privacy",
      social: { label: "Social media", on: "Mindware Labs on", newTab: projectsMessages.en.newTab },
    },
    privacy: {
      title: "Privacy", description: "What information Mindware Labs receives through this website and how it is used.", back: "Back to home", updated: "Last updated: December 28, 2026",
      blocks: [
        { title: "What we receive", text: "What you enter in the contact form: whether you write as a company, a startup or an independent, your name, your email, your company if you include it, and your message. To prevent abuse, the server also keeps your IP address in memory for a few minutes when you send it." },
        { title: "How we use it", text: "To reply to you and discuss your project. We do not sell it." },
        { title: "Who processes it", text: "The message is sent to our inbox through Resend, an email delivery service." },
        { title: "Cookies and analytics", text: "This website does not use advertising cookies or analytics tools." },
        { title: "Your information", text: "You can ask us what information we hold about you, or ask us to correct or delete it. Write to labsmindware@gmail.com." },
      ],
    },
  },
};
