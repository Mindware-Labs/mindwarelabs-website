import { headers } from "next/headers";

/* Adelanta la descarga de una fuente a quien llega de fuera.

   Al pasar de una página a otra del sitio ya está descargada, y adelantarla
   traba el desplazamiento: 1,5 s después de abrir un documento con fuentes
   adelantadas, Chrome da por terminada su espera y, si se llegó con una
   transición, retiene la página 500 ms y descarta la rueda. Un gesto que empieza
   ahí se pierde entero, hasta soltar.

   Al señalar un enlace, el navegador pide la página por anticipado sin decir
   que viene del sitio: esa petición se reconoce por `Sec-Purpose`. Sin ninguna
   de las dos cabeceras se adelanta, como siempre. */
export async function EarlyFont({ href }: { href: string }) {
  const sent = await headers();
  if (sent.get("sec-fetch-site") === "same-origin" || sent.get("sec-purpose")?.startsWith("prefetch")) return null;
  return <link rel="preload" as="font" type="font/woff2" crossOrigin="" href={href} />;
}
