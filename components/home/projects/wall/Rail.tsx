import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import impulse from "./impulse.module.css";
import leave from "./leave.module.css";
import styles from "./rail.module.css";

/* Una fibra con una parada por proyecto y el impulso que marca la actual. */
export function Rail({ names, initial }: { names: string[]; initial: number }) {
  return (
    <div className={`${styles.rail} ${leave.piece}`} data-project-rail="" style={{ "--stops": names.length } as CSSProperties}>
      {names.map((name, index) => (
        <Button
          key={name}
          aria-label={name}
          aria-pressed={index === initial}
          data-stop={index}
          data-active={index === initial ? "" : undefined}
        />
      ))}
      <span className={impulse.marker} aria-hidden="true" />
    </div>
  );
}
