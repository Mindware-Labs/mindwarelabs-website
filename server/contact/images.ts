import { readFileSync } from "node:fs";

/* Van dentro del correo y no enlazadas: así se ven aunque el programa bloquee las
   imágenes de fuera o el sitio no esté publicado. Se piden con `cid:`. */
const attach = (id: string, filename: string, file: URL) => ({ content_id: id, filename, content: readFileSync(file).toString("base64") });

export const header = attach("cabecera", "mindware-labs.jpg", new URL("./images/header.jpg", import.meta.url));
export const logo = attach("logo", "mindware-labs.png", new URL("./images/logo.png", import.meta.url));

export type Attachment = typeof header;
