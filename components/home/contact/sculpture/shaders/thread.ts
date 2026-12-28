import { optics } from "../../../faq/relief/figures/optics";

export const threadNames = ["view", "camera", "turn", "tie", "body", "edge", "drop", "pulses", "paperPose", "hinge", "phase"] as const;

/* El impulso cruza el papel a la misma velocidad que las fibras. */
export const paperSignal = `
uniform vec3 pulses[3];
float signalAt(float at) {
  float pulse = 0.0;
  for (int i = 0; i < 3; i++) {
    vec3 wave = pulses[i];
    float behind = wave.z == 0.0 ? wave.x - abs(at) : (at - wave.x) * -wave.z;
    float power = behind < 0.0 ? exp(-behind * behind / 90.0) : exp(-behind / 46.0);
    pulse = max(pulse, wave.y * power);
  }
  return min(1.0, pulse);
}`;

/* Coloca cada grano de la escultura. Es lo común a las dos pasadas.

   `tie`: lo que se acercan los brazos, lo que baja la solapa, el paso a la
   marca y la entrada. `body`: el largo de los brazos, la tensión, lo que avanza
   el hilo hacia el botón y el cuerpo del brazo de la persona. Todos van de 0 a
   1, menos el largo. `edge` es el margen de la columna.

   `pulses` son tres impulsos: dónde va la cabeza, su fuerza y su sentido. Con
   sentido 0 salen del centro hacia los dos lados. */
export const thread = `
layout(location = 0) in vec4 arm;
layout(location = 1) in vec4 mark;
layout(location = 2) in vec4 part;
layout(location = 3) in vec4 skin;
layout(location = 4) in vec4 bark;
uniform mat3 turn;
uniform vec4 tie;
uniform vec4 body;
uniform float edge;
uniform float drop;
uniform mat4x3 paperPose[2];
uniform float hinge;
uniform float phase;
${optics}
float size;
float pulse;
/* Lo que ha avanzado hacia la marca y lo que ha llegado en la entrada. */
float turned;
float landed;
/* Lo que se ve de él. */
float seen;

float after(float order, float length_, float at) {
  return smoothstep(order, order + length_, at * (1.0 + length_));
}

${paperSignal}

/* Los dos brazos se deshacen igual en el papel, dentro de su columna. El de la
   persona avanza hasta el botón cuando ya se puede enviar, y lo suelta al
   completarse. */
float reached(float way, float lit) {
  float front = mix(edge, body.x * 1.3, lit);
  return 1.0 - smoothstep(front - mix(edge * 0.3, body.x * 0.16, lit), front, way);
}

void weave() {
  float side = part.x;
  float way = part.y;
  bool paper = part.z > 0.0;
  float lit = side < 0.0 ? 0.0 : body.z * (1.0 - smoothstep(0.0, 0.2, tie.z));

  /* Los brazos se acercan sin mover sus extremos: la fibra se tensa. */
  vec3 here = arm.xyz;
  here.yz *= 1.0 - 0.16 * body.y * exp(-way * way / 9000.0);
  here.x -= side * tie.x * 33.0 * pow(max(0.0, 1.0 - way / body.x), 1.6);
  /* La unión con el botón se abre solo mientras lo toca. */
  here.yz *= 1.0 - 0.8 * (1.0 - lit) * smoothstep(body.x - 14.0, body.x, way);
  /* El sobre se endereza y baja la solapa al enviar. Los filamentos
     pasan detrás del papel incluso al girarlo con el puntero. */
  vec3 face = skin.xyz;
  if (paper) {
    mat4x3 pose = paperPose[arm.z > hinge ? 1 : 0];
    here = pose * vec4(arm.xyz, 1.0);
    face = pose * vec4(face, 0.0);
  } else {
    /* La onda derecha baja hasta el eje del botón y entra horizontal.
       No se mueve la unión cuando el puntero inclina el sobre. */
    here.y -= drop * lit * smoothstep(edge * 0.67, body.x - 18.0, way);
    here.z -= 66.0 * (1.0 - smoothstep(88.0, 160.0, way));
  }
  size = arm.w;

  /* La entrada: los granos bajan desde el paisaje de las preguntas, que queda
     arriba a la derecha, y se reúnen. */
  float other = fract(part.w * 57.31);
  landed = after(0.42 * min(1.0, way / body.x) + 0.3 * part.w, 0.62, tie.w);
  vec3 air = vec3((other - 0.2) * 150.0 - side * 30.0, 48.0 + 110.0 * part.w, (fract(part.w * 13.7) - 0.5) * 120.0);
  here += air * pow(1.0 - landed, 1.6);
  seen = smoothstep(0.0, 0.5, landed);

  /* Hacia la marca: primero a lo largo de la fibra, después a su trazo. */
  turned = after(0.4 * mark.w, 0.6, paper ? max(0.0, (tie.z - 0.08) / 0.92) : tie.z);
  vec3 bent = vec3(mix(here.x, mark.x, 0.66), mix(here.y, mark.y, 0.2), mix(here.z, mark.z, 0.3) + 26.0);
  point = mix(mix(here, bent, turned), mix(bent, mark.xyz, turned), turned);
  /* Al doblarse, la fibra suelta un poco de grano. */
  point += (vec3(part.w, other, fract(part.w * 91.7)) - 0.5) * 13.0 * pow(sin(3.14159 * turned), 2.0) * step(0.82, other);
  normal = normalize(mix(face, bark.xyz, turned) + vec3(0.0, 0.0, 1e-4));
  /* El papel se recoge primero. */
  size = mix(size, bark.w, paper ? smoothstep(0.06, 0.72, turned) : smoothstep(0.35, 0.9, turned));
  seen *= mix(reached(way, lit), 1.0, smoothstep(0.1, 0.6, turned));

  /* La mirada al puntero gira el centro y deja quietos los extremos. */
  float loose = paper ? 1.0 : mix(exp(-way * way / 60000.0), 1.0, turned);
  if (side > 0.0) loose *= 1.0 - lit * smoothstep(edge * 0.67, edge, way);
  point = mix(point, turn * point, loose);
  normal = normalize(mix(normal, turn * normal, loose));
  behold();

  pulse = signalAt(side * way);
}
`;
