import type { Lang } from "./detect-lang";
import type { ShapeName } from "@/components/matter/shapes";

export type ServiceId = "software" | "devices" | "integrations" | "automation" | "cloud" | "data";

type Item = { title: string; text: string };

export type LandingMessages = {
  services: { heading: string; intro: string; symptom: string; items: readonly (Item & { id: ServiceId; symptom: string })[] };
  process: { heading: string; intro: string; items: readonly (Item & { shape: ShapeName; result: string })[]; result: string };
  studio: { heading: string; statement: string; principles: readonly Item[]; founders: string };
  faq: { heading: string; intro: string; items: readonly { question: string; answer: string }[] };
  contact: {
    heading: string; intro: string; emailLabel: string;
    name: string; email: string; company: string; optional: string; message: string; messageHint: string;
    submit: string; sending: string; privacy: string; privacyLink: string;
    sent: string; sentText: string;
    errors: { name: string; email: string; message: string; failed: string };
  };
  footer: { line: string; sections: string; contact: string; legal: string; privacy: string; place: string };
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
      heading: "Qué construimos",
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
      heading: "De la idea suelta al sistema en marcha",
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
      statement: "Mindware Labs es un estudio de ingeniería de software con base en Latinoamérica. Lo dirigimos tres fundadores, y desde la primera llamada hablas con uno de nosotros.",
      founders: "Fundadores",
      principles: [
        { title: "Hablas con un fundador", text: "Nos cuentas el problema directamente." },
        { title: "Primero el problema", text: "No vendemos paquetes. La solución depende de lo que necesitas." },
        { title: "De principio a fin", text: "Diseño, desarrollo, integraciones y nube en un mismo equipo." },
      ],
    },
    faq: {
      heading: "Preguntas frecuentes",
      intro: "¿Tienes otra? Escríbenos y te respondemos.",
      items: [
        { question: "¿Cómo funciona la primera llamada?", answer: "Hablas directamente con un fundador. Nos cuentas qué necesitas y qué has probado; nosotros preguntamos hasta entender el problema. No hace falta que llegues con un documento técnico." },
        { question: "¿En qué idiomas trabajan?", answer: "En español y en inglés, tanto en las reuniones como en la documentación." },
        { question: "¿Cuánto cuesta desarrollar un proyecto?", answer: "Depende del alcance. Después de entender el proyecto preparamos una propuesta escrita con entregables, fases e inversión, para que decidas con esa información antes de empezar." },
        { question: "¿Cuánto tiempo toma?", answer: "También depende del alcance. La propuesta incluye un cronograma por fases, así sabes qué estará listo en cada momento." },
        { question: "¿Quién es propietario del código?", answer: "Se define por contrato. La propiedad del código queda por escrito antes de comenzar el desarrollo." },
        { question: "¿Qué soporte ofrecen?", answer: "Lo acordamos en cada proyecto. La propuesta indica qué soporte se incluye después de la entrega." },
      ],
    },
    contact: {
      heading: "Cuéntanos qué necesitas",
      intro: "Unas líneas bastan. Te responderá uno de los fundadores.",
      emailLabel: "O escríbenos a",
      name: "Nombre", email: "Correo electrónico", company: "Empresa", optional: "opcional", message: "¿Qué quieres resolver?",
      messageHint: "Qué ocurre hoy y qué te gustaría que cambiara.",
      submit: "Enviar mensaje", sending: "Enviando…",
      privacy: "Usamos estos datos solo para responderte.", privacyLink: "Ver privacidad",
      sent: "Mensaje enviado", sentText: "Gracias. Lo hemos recibido y te responderemos por correo.",
      errors: {
        name: "Escribe tu nombre.",
        email: "Escribe un correo válido, como nombre@empresa.com.",
        message: "Cuéntanos un poco más: al menos 10 caracteres.",
        failed: "No pudimos enviar el mensaje. Tu texto sigue aquí; inténtalo de nuevo o escríbenos por correo.",
      },
    },
    footer: { line: "Ingeniería de software, de principio a fin.", sections: "Secciones", contact: "Contacto", legal: "Legal", privacy: "Privacidad", place: "Latinoamérica" },
    privacy: {
      title: "Privacidad", description: "Qué datos recibe Mindware Labs a través de esta web y para qué se usan.", back: "Volver al inicio", updated: "Última actualización: 21 de diciembre de 2026",
      blocks: [
        { title: "Qué datos recibimos", text: "Los que escribes en el formulario de contacto: nombre, correo, empresa si la indicas y tu mensaje." },
        { title: "Para qué los usamos", text: "Para responderte y conversar sobre tu proyecto. No los vendemos." },
        { title: "Quién los procesa", text: "El mensaje se envía a nuestro correo mediante Resend, un servicio de envío de correo electrónico." },
        { title: "Cookies y analítica", text: "Esta web no usa cookies de publicidad ni herramientas de analítica." },
        { title: "Tus datos", text: "Puedes pedirnos que te digamos qué datos tuyos tenemos, que los corrijamos o que los borremos. Escríbenos a labsmindware@gmail.com." },
      ],
    },
  },
  en: {
    services: {
      heading: "What we build",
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
      heading: "From loose idea to running system",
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
      statement: "Mindware Labs is a software engineering studio based in Latin America. Three founders run it, and from the first call you talk to one of us.",
      founders: "Founders",
      principles: [
        { title: "You talk to a founder", text: "You explain the problem directly." },
        { title: "The problem comes first", text: "We don't sell packages. The solution depends on what you need." },
        { title: "End to end", text: "Design, development, integrations and cloud in a single team." },
      ],
    },
    faq: {
      heading: "Frequently asked questions",
      intro: "Have another one? Write to us and we'll answer.",
      items: [
        { question: "How does the first call work?", answer: "You talk directly to a founder. You tell us what you need and what you have tried; we ask until we understand the problem. You don't need to bring a technical document." },
        { question: "Which languages do you work in?", answer: "Spanish and English, both in meetings and in documentation." },
        { question: "How much does a project cost?", answer: "It depends on the scope. Once we understand the project, we prepare a written proposal with deliverables, phases and investment, so you can decide with that information before starting." },
        { question: "How long does it take?", answer: "That also depends on the scope. The proposal includes a schedule by phase, so you know what will be ready and when." },
        { question: "Who owns the code?", answer: "It is defined by contract. Code ownership is put in writing before development begins." },
        { question: "What support do you offer?", answer: "We agree on it for each project. The proposal states what support is included after delivery." },
      ],
    },
    contact: {
      heading: "Tell us what you need",
      intro: "A few lines are enough. One of the founders will reply.",
      emailLabel: "Or write to",
      name: "Name", email: "Email", company: "Company", optional: "optional", message: "What do you want to solve?",
      messageHint: "What happens today and what you would like to change.",
      submit: "Send message", sending: "Sending…",
      privacy: "We only use this information to reply to you.", privacyLink: "See privacy",
      sent: "Message sent", sentText: "Thank you. We have received it and will reply by email.",
      errors: {
        name: "Enter your name.",
        email: "Enter a valid email, such as name@company.com.",
        message: "Tell us a little more: at least 10 characters.",
        failed: "We couldn't send the message. Your text is still here; try again or write to us by email.",
      },
    },
    footer: { line: "Software engineering, end to end.", sections: "Sections", contact: "Contact", legal: "Legal", privacy: "Privacy", place: "Latin America" },
    privacy: {
      title: "Privacy", description: "What information Mindware Labs receives through this website and how it is used.", back: "Back to home", updated: "Last updated: December 21, 2026",
      blocks: [
        { title: "What we receive", text: "What you enter in the contact form: name, email, company if you include it, and your message." },
        { title: "How we use it", text: "To reply to you and discuss your project. We do not sell it." },
        { title: "Who processes it", text: "The message is sent to our inbox through Resend, an email delivery service." },
        { title: "Cookies and analytics", text: "This website does not use advertising cookies or analytics tools." },
        { title: "Your information", text: "You can ask us what information we hold about you, or ask us to correct or delete it. Write to labsmindware@gmail.com." },
      ],
    },
  },
};
