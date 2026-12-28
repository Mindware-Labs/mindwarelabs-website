/* node scripts/emails/assets.mjs
   Las imágenes de los correos: la cabecera, de la tarjeta social, que se funde en el
   blanco de la hoja, y el logo. Van dentro del mensaje. */
import sharp from "sharp";

const out = "server/contact/images";
const fade = Buffer.from(`<svg width="1200" height="630"><defs><linearGradient id="f" x2="0" y2="1"><stop offset=".93" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="1200" height="630" fill="url(#f)"/></svg>`);
await sharp("public/media/hero/mindware-labs-social.jpg").extract({ left: 0, top: 0, width: 1200, height: 630 })
  .composite([{ input: fade }]).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}/header.jpg`);
await sharp("public/images/logos/logo_transparent_background.png").extract({ left: 200, top: 200, width: 3000, height: 771 })
  .resize(450).flatten({ background: "#fff" }).png({ palette: true, compressionLevel: 9 }).toFile(`${out}/logo.png`);
