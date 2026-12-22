/* Medidas de la escena. Las comparten el render, el worker y los scripts de
   scripts/brain, que generan el modelo y los pósteres para esta misma pose.
   Sin dependencias, para poder importarlo también desde Node. */

export const SURFACE_URL = "/media/hero/brain-surface.bin";

export const CAMERA = { distance: 3.25, fov: 26.7, near: 0.1, far: 10 } as const;

/* Reposo de la pieza: posición en unidades de mundo y giro en radianes. */
export const POSE = { x: 0.05, y: 0.046, pitch: 0.245, yaw: -0.95, roll: 0.066 } as const;

/* Giro máximo que añade el puntero y vaivén en reposo, en radianes. Si
   aumentan, scripts/brain/build.mjs debe conservar más superficie. */
export const TILT = { pitch: 0.15, yaw: 0.22, roll: -0.035, sway: 0.048 } as const;

/* Luz principal: arriba a la izquierda, del lado del texto. `follow` es
   cuánto la desplaza el puntero. */
export const LIGHT = { x: -0.5, y: 0.68, z: 0.54, follow: { x: 0.34, y: -0.26 } } as const;

/* Sombra de contacto en unidades de mundo. */
export const SHADOW = { y: -0.596, width: 1.22, height: 0.2, strength: 0.21 } as const;

/* Granos por muestra. El primero puede convertirse en neurona. */
export const GRAINS = 10;

/* Canales de impulso: dos espontáneos y dos de pulsación. Cada uno ocupa un
   componente de la textura de llegada. */
export const CHANNELS = 4;
/* Segundos que tarda un impulso en apagarse por completo. */
export const PULSE_LIFE = 2.9;

/* Instante del ruido de fondo que muestra el póster. */
export const REST_TIME = 64;
