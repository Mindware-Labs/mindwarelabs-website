import type { Pose, Stipple } from "./stipple";
import type { Workshop } from "./solids";

/* Una escena construye sus cuerpos una vez y después solo los coloca. Se mide
   en unidades de dibujo, con el origen en el centro: unas 200 de ancho y 112
   de alto. */
export type Draw = (pen: Stipple, seconds: number) => void;
export type Scene = { pose: Pose; build: (make: Workshop) => Draw };
