import { Channel } from "./channel";
import { mountEmail } from "./email/email";
import { mountForm } from "./form/form";
import { mountSculpture } from "./sculpture/sculpture";

/* El formulario y la escultura solo comparten el canal. */
export function mountContact(root: HTMLElement) {
  const channel = new Channel();
  mountSculpture(root, channel);
  mountEmail(root.querySelector<HTMLElement>("[data-direct]")!);
  mountForm(root, channel);
}
