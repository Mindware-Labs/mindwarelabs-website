"use client";

import "./globals.css";
import { Broken } from "@/components/failure/Broken";
import { SITE_NAME } from "@/lib/site";

/* Sustituye al layout cuando es él quien falla: sin su tipografía ni el tema
   elegido, que sigue entonces al dispositivo. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <title>{SITE_NAME}</title>
        <Broken {...props} />
      </body>
    </html>
  );
}
