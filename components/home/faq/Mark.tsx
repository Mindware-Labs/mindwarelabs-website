import styles from "./mark.module.css";

/* El signo de Geist, tal cual: el contorno del peso de la pregunta y, algo más
   lleno, el de la pregunta abierta. `INK` recorre su eje. */
const HOOK = "M227 516Q227 440 250 398Q272 355 325 325Q363 304 382 287Q402 270 409 251Q415 233 415 205Q415 159 385 130Q355 100 300 100Q235 100 200 134Q165 167 158 232L41 226Q47 160 79 109Q112 58 168 29Q223 0 300 0Q371 0 423 26Q475 53 503 99Q531 146 531 205Q531 248 518 279Q505 309 477 334Q450 360 406 387Q367 411 353 438Q338 465 338 516Z";
const FULL = "M225 513Q225 436 247 394Q270 351 323 322Q360 301 380 285Q399 268 406 250Q412 232 412 206Q412 162 383 134Q354 105 301 105Q240 105 206 138Q172 170 165 232L40 226Q46 160 79 109Q111 58 167 29Q224 0 301 0Q375 0 427 27Q480 53 508 100Q536 146 536 206Q536 249 523 279Q510 310 483 334Q455 359 411 386Q373 410 359 436Q344 462 344 513Z";
const INK = "M102 238C112 122 190 53 301 53C405 53 474 113 474 206C474 276 437 316 367 355C305 391 285 434 285 520";

/* El signo que cierra la pregunta. La tinta lo recorre hasta su punto y de ahí
   sale el hilo que va a buscar la respuesta. */
export function Mark({ id }: { id: string }) {
  const outline = `${id}-sign`;

  return (
    <span className={styles.mark}>
      ?
      <svg viewBox="0 0 572 726" fill="none" aria-hidden="true">
        <clipPath id={outline}><path d={FULL} /></clipPath>
        <path className={styles.hook} d={HOOK} />
        <g clipPath={`url(#${outline})`}>
          <path className={styles.ink} d={INK} pathLength="100" />
          <path className={styles.impulse} d={INK} pathLength="100" />
        </g>
        <rect className={styles.dot} x="214" y="597" width="133" height="129" />
      </svg>
      <span className={styles.line} data-line="" />
    </span>
  );
}
