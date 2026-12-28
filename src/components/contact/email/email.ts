/* Copia el correo y lo confirma. Cada copia repite el aviso. */
export function mountEmail(root: HTMLElement) {
  const link = root.querySelector("[data-address]")!;
  const button = root.querySelector("button")!;
  const status = root.querySelector<HTMLElement>("[role=status]")!;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link.textContent!);
    } catch {
      /* Sin permiso, el correo queda seleccionado para copiarlo a mano. */
      getSelection()?.selectAllChildren(link);
      return;
    }
    const notice = document.createElement("span");
    notice.textContent = status.dataset.copiedText!;
    notice.addEventListener("animationend", () => {
      notice.remove();
      delete button.dataset.copied;
    });
    status.replaceChildren(notice);
    button.dataset.copied = "";
  });
}
