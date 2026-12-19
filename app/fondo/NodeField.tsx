import styles from "./fondo.module.css";

/* Los puntos son trazos de longitud cero con extremos redondos.
   Dos trazados bastan para dibujar la malla completa en el servidor. */
const STEP = 24;
const CLEAR = 268;
const OUTER = 720;
const ROWS = Math.ceil(OUTER / STEP);

function buildField() {
  let dots = "";
  let accents = "";
  for (let row = -ROWS; row <= ROWS; row++) {
    for (let col = -ROWS; col <= ROWS; col++) {
      const x = col * STEP;
      const y = row * STEP;
      const r = Math.hypot(x, y / 0.88);
      /* Cerca de la pieza las hileras se abren y giran ligeramente.
         En la periferia recuperan el paso y la dirección de la cuadrícula. */
      const bend = Math.exp(-Math.pow((r - 155) / 252, 2));
      const radius = r + 91 * bend;
      if (radius < CLEAR || radius > OUTER) continue;
      const angle = Math.atan2(y / 0.88, x) + 0.57 * bend;
      const px = radius * Math.cos(angle);
      const py = radius * Math.sin(angle) * 0.88 + 10;
      const dot = `M${px.toFixed(1)} ${py.toFixed(1)}h0`;
      /* Pocos acentos, separados incluso al curvarse la trama. */
      if ((col + row * 7) % 41 === 0) accents += dot;
      else dots += dot;
    }
  }
  return { dots, accents };
}

const field = buildField();

export function NodeField() {
  return (
    <div aria-hidden="true" className={styles.nodosScene}>
      <div className={styles.nodosField}>
        <svg className={styles.nodosMesh} viewBox="-800 -800 1600 1600">
          <defs>
            <mask id="nodos-grid" maskUnits="userSpaceOnUse" x="-800" y="-800" width="1600" height="1600">
              <g fill="none" stroke="white" strokeLinecap="round">
                <path d={field.dots} className={styles.nodosDots} />
                <path d={field.accents} className={styles.nodosAccents} />
              </g>
            </mask>
            <radialGradient id="nodos-wave">
              <stop offset="58%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="80%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="91%" stopColor="currentColor" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g mask="url(#nodos-grid)">
            <rect x="-800" y="-800" width="1600" height="1600" fill="currentColor" opacity="0.38" />
            <ellipse className={styles.nodosPulse} cy="10" rx="720" ry="633.6" fill="url(#nodos-wave)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
