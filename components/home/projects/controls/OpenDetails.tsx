import { Pill } from "./Pill";
import styles from "./pill.module.css";

/* Cuatro esquinas alrededor del origen. Forman un marco apaisado, como las capturas. */
const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
  .map(([x, y]) => `M${x * 4.7} ${y * 5.7}h${x * 1.5}q${x * 2.1} 0 ${x * 2.1} ${y * -2.1}v${y * -1.3}`)
  .join("");

function Frame() {
  return (
    <span className={styles.chip} aria-hidden="true">
      <svg viewBox="-12 -12 24 24" className={styles.frame} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path className={styles.corners} d={corners} vectorEffect="non-scaling-stroke" />
        <path className={styles.next} d={corners} vectorEffect="non-scaling-stroke" />
        <path className={styles.node} d="M0 0h.01" strokeWidth="3.9" />
      </svg>
    </span>
  );
}

/* El muro lee `data-slug` para volver a este proyecto. */
export function OpenDetails({ index, slug, href, title, label }: { index: number; slug: string; href: string; title: string; label: string }) {
  return (
    <Pill href={href} className={styles.more} data-slug={slug} data-open={index} hint={title} chip={<Frame />}>
      {label}
    </Pill>
  );
}
