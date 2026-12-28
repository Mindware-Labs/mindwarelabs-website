import type { Lang } from "../../src/lib/detect-lang.ts";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL, SOCIAL_PROFILES } from "../../src/lib/site.ts";

export const escape = (text: string) =>
  text.replace(/[&<>"']/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[sign]!);

const SANS = "Geist,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SERIF = "Newsreader,Georgia,'Times New Roman',serif";

/* El botón principal de la página. El relleno va en la celda: Outlook lo ignora en un enlace. */
export const button = (label: string, href: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr>
<td bgcolor="#7A3A8E" style="background:#7A3A8E;border-radius:999px;padding:15px 28px"><a href="${escape(href)}" style="color:#FFFFFF;font-family:${SANS};font-size:16px;font-weight:600;line-height:20px;text-decoration:none">${escape(label)}</a></td>
</tr></table>`;

type Parts = {
  lang: Lang; preview: string; title: string; rest: string; body: string; foot: string;
  /* La cabecera grande es para la persona. El equipo va directo a los datos. */
  wide: boolean;
};

const link = (label: string, href: string) => `<a href="${href}" style="color:#7A3A8E;text-decoration:none;white-space:nowrap">${label}</a>`;

/* La hoja de los dos correos: la marca, un título en dos voces como los de la portada y
   el texto. Tablas y estilos en línea, que es lo que entienden los programas de correo. */
export function layout({ lang, preview, title, rest, body, foot, wide }: Parts) {
  const brand = wide
    ? `<tr><td><a href="${SITE_URL}" style="color:#522566;font-size:22px;font-weight:600;text-decoration:none"><img src="cid:cabecera" width="600" alt="${SITE_NAME}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:24px 24px 0 0"></a></td></tr>`
    : `<tr><td class="side" style="padding:36px 44px 0"><img src="cid:logo" width="148" alt="${SITE_NAME}" style="display:block;width:148px;height:auto;border:0;color:#522566;font-size:20px;font-weight:600"></td></tr>`;
  const profiles = SOCIAL_PROFILES.filter(({ url }) => url).map(({ name, url }) => link(name, url));
  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${title} ${rest}</title>
<style>@media (max-width:480px){.side{padding-left:26px!important;padding-right:26px!important}.title{font-size:31px!important}.outer{padding:12px 10px 28px!important}}</style></head>
<body style="margin:0;padding:0;background:#F6F0F9;font-family:${SANS};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F6F0F9" style="background:#F6F0F9">
<tr><td class="outer" align="center" style="padding:36px 16px 44px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:24px;font-family:${SANS}">
${brand}
<tr><td class="side" style="padding:${wide ? 20 : 34}px 44px 0"><h1 class="title" style="margin:0;color:#302C35;font-size:38px;line-height:1.08;font-weight:600;letter-spacing:-0.04em">${title} <span style="color:#522566;font-family:${SERIF};font-style:italic;font-weight:400;letter-spacing:-0.02em">${rest}</span></h1></td></tr>
<tr><td class="side" style="padding:24px 44px 44px">${body}</td></tr>
</table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;font-family:${SANS}">
<tr><td class="side" style="padding:26px 44px 0;color:#5B5563;font-size:14px;line-height:1.6">${foot}</td></tr>
<tr><td class="side" style="padding:14px 44px 0;font-size:14px;line-height:1.9">${link(CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`)}<br>${profiles.join("&nbsp;&nbsp;&nbsp; ")}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
