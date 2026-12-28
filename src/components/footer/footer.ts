import { bindPassage } from "../../scripts/passage/passage";
import { shoot } from "../projects/wall/turn";
import { mountName } from "./name/name";

export function mountFooter(footer: HTMLElement) {
  const top = footer.querySelector<HTMLAnchorElement>("[data-top]")!;
  /* La lámpara del nombre se retira antes de que la página se mueva. */
  mountName(footer, top);
  top.addEventListener("click", () => shoot(top));
  bindPassage(top);
}
