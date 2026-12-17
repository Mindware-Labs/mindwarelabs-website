/* Lienzo en blanco del rediseño. El copy (lib/translations.ts), el idioma
   (LangProvider) y el SEO (layout.tsx) se conservan; el diseño se construye
   desde aquí con los tokens de DESIGN.md. El diseño anterior sigue en la rama
   `refactor`. */
export default function Home() {
  return (
    <main className="page-container grid min-h-dvh place-items-center">
      <h1 className="text-headline">Mindware Labs</h1>
    </main>
  );
}
