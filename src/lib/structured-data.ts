import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "./site";

/* Organización y sitio en JSON-LD. El `<` se escapa para que ningún texto
   pueda cerrar la etiqueta que lo contiene. */
export function structuredData(description: string) {
  const organization = `${SITE_URL}/#organization`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: SITE_NAME,
        alternateName: "MindwareLabs",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logos/logo_white_background.jpg`,
        email: CONTACT_EMAIL,
        description,
        areaServed: "Worldwide",
        knowsAbout: [
          "Software engineering",
          "Web and mobile product development",
          "API and systems integration",
          "Workflow automation",
          "Cloud and platform engineering",
          "AI and data engineering",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": organization },
        inLanguage: ["en", "es"],
      },
    ],
  }).replace(/</g, "\\u003c");
}
