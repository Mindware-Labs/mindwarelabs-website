import type { Lang } from "./detect-lang";

type Text = { title: string; text: string; home: string };

/* Lo que se lee cuando una página no existe o falla. Va aparte de los demás
   textos porque la de error se descarga en el navegador. */
export const failure: Record<Lang, { missing: Text; broken: Text & { retry: string } }> = {
  en: {
    missing: { title: "This page doesn’t exist.", text: "The address may have changed or have a typo.", home: "Go to the home page" },
    broken: { title: "Something went wrong.", text: "The page couldn’t load. You can try again.", retry: "Try again", home: "Go to the home page" },
  },
  es: {
    missing: { title: "Esta página no existe.", text: "Puede que la dirección haya cambiado o tenga un error.", home: "Ir al inicio" },
    broken: { title: "Algo salió mal.", text: "No pudimos cargar la página. Puedes intentarlo de nuevo.", retry: "Intentar de nuevo", home: "Ir al inicio" },
  },
};
