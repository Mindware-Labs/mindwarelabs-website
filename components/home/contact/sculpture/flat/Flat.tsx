import styles from "./flat.module.css";

/* La onda de nueve hilos, trazada a ambos lados del papel. */
const fibers = Array.from({ length: 9 }, (_, i) => {
  const y = (i - 4) * 9;
  return `M60 ${y} C110 ${y} 122 ${-78 + y * 0.3} 160 ${-y * 0.6} C180 ${-y * 0.3 + 28} 195 0 222 0`;
}).join("");
/* La marca, en tres cabos. */
const strands = [-8, 0, 8].map((away) => `M-118 ${14 + away}L-40 ${94 + away} 118 ${away - 94}`);

/* Sin WebGL 2, la escultura es un dibujo de puntos: los haces mientras se
   escribe y la marca al terminar. */
export function FlatFibers() {
  return (
    <svg viewBox="-220 -110 440 220" className={`${styles.flat} ${styles.fibers}`}>
      <defs>
        <pattern id="contact-dots" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.85" stroke="none" fill="currentColor" />
        </pattern>
      </defs>
      <path id="contact-arm" d={fibers} />
      <use href="#contact-arm" transform="scale(-1 1)" />
      <g transform="rotate(-8)" className={styles.letter}>
        <rect x="-86" y="-55" width="172" height="110" rx="10" fill="var(--background)" />
        <rect x="-86" y="-55" width="172" height="110" rx="10" fill="url(#contact-dots)" />
        <path d="M-82 51 -20 8 M82 51 20 8 M-83 -51 -9 15 Q0 23 9 15 L83 -51" />
      </g>
    </svg>
  );
}

export function FlatMark() {
  return (
    <svg viewBox="-196 -130 392 260" className={`${styles.flat} ${styles.mark}`}>
      {strands.map((path) => <path key={path} d={path} />)}
    </svg>
  );
}
