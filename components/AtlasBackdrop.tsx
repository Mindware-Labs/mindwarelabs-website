/* Lienzo de la sección: rampa de marca, trama de puntos con viñeta y un grano
   finísimo que rompe el bandeado de los degradados.

   Se dibuja siempre sobre una caja de UNA PANTALLA, nunca sobre la sección
   entera. En el recorrido la sección mide más de seis pantallas: estirar la
   viñeta a esa altura la convertiría en una mancha que no se ve, y la trama de
   puntos —de paso fijo— se leería como una textura de fondo en vez de como la
   retícula de una lámina. Va dentro del plano fijo, así que enmarca lo que se
   está mirando. */
export default function AtlasBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 44% 46% at 50% 46%, rgba(173,116,195,0.16), transparent 72%), radial-gradient(ellipse 30% 40% at 22% 62%, rgba(70,104,255,0.07), transparent 74%), radial-gradient(ellipse 30% 40% at 78% 38%, rgba(255,112,177,0.055), transparent 74%), linear-gradient(180deg, #190725 0%, #0d0214 100%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.038]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse 78% 72% at 50% 50%, black 24%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.7'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
