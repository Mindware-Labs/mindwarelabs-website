/* Lienzo en blanco del rediseño. El copy (lib/translations.ts), el idioma
   (LangProvider) y el SEO (layout.tsx) se conservan; el diseño se construye
   desde aquí. El diseño anterior sigue en la rama `refactor`. */
export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <h1 className="text-2xl font-semibold text-brand-700">Mindware Labs</h1>
    </main>
  );
}
