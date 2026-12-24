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
        <pattern id="contact-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.25" cy="1.25" r="0.78" stroke="none" fill="currentColor" />
          <circle cx="3.75" cy="3.75" r="0.78" stroke="none" fill="currentColor" />
        </pattern>
      </defs>
      <path id="contact-arm" d={fibers} />
      <use href="#contact-arm" transform="scale(-1 1)" />
      <g transform="rotate(-8)" className={styles.letter}>
        <rect x="-86" y="-55" width="172" height="110" rx="10" fill="var(--background)" />
        <rect x="-86" y="-55" width="172" height="110" rx="10" fill="url(#contact-dots)" />
        <path d="M-82 51 -20 8 M82 51 20 8 M-83 -51 -9 16 Q0 24 9 16 L83 -51" />
        <path strokeWidth="1" d="M-73 -50 H73 Q77 -50 74 -47 L6 12 Q0 18 -6 12 L-74 -47 Q-77 -50 -73 -50 Z" />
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
