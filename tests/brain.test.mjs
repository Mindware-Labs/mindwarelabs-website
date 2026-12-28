import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PULSE_LIFE } from "../components/home/brain/scene/config.ts";
import { FramePacer } from "../components/home/brain/scene/frame-pacer.ts";
import { nextImpulse, OPENING } from "../components/home/brain/scene/impulses.ts";
import { StageMotion } from "../components/home/brain/scene/motion.ts";
import { connect, nearest, propagate } from "../components/home/brain/scene/pulse-graph.ts";
import { decodeSurface } from "../components/home/brain/scene/surface.ts";

// Lógica de la escena, sin navegador ni servidor.
const file = readFileSync(new URL("../public/media/hero/brain-surface.bin", import.meta.url));
const surface = decodeSurface(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));

test("la calidad baja solo con dos tramos lentos seguidos", () => {
  const drops = (deltas) => {
    const pacer = new FramePacer();
    return deltas.filter((delta) => pacer.measure(delta)).length;
  };
  const span = (delta) => Array(45).fill(delta);
  assert.equal(drops([...span(1 / 60), ...span(1 / 60)]), 0);
  assert.equal(drops([...span(1 / 30), ...span(1 / 60), ...span(1 / 30)]), 0);
  assert.equal(drops([...span(1 / 30), ...span(1 / 30)]), 1);
  assert.equal(drops(Array(200).fill(0.5)), 0, "las pausas no cuentan");
});

test("la inclinación llega al puntero sin rebote y a cualquier ritmo", () => {
  const settle = (fps) => {
    const motion = new StageMotion();
    for (let i = 0; i < fps; i++) {
      motion.advance({ x: 1, y: -1, inside: true, taps: 0, tapX: 0, tapY: 0 }, 1 / fps);
      assert.ok(motion.tiltX.value <= 1 && motion.tiltY.value >= -1);
    }
    return motion.tiltX.value;
  };
  assert.ok(settle(60) > 0.99);
  assert.ok(Math.abs(settle(30) - settle(120)) < 1e-6);
});

test("la entrada forma la pieza sin saltos y termina en la pose del póster", () => {
  const pointer = { x: 0, y: 0, inside: false, taps: 0, tapX: 0, tapY: 0 };
  assert.equal(new StageMotion().formation, 1, "sin entrada, la pieza está formada");
  const motion = new StageMotion();
  motion.gather();
  assert.equal(motion.formation, 0);
  assert.ok(motion.time < OPENING.start, "el impulso de apertura sale durante la entrada");
  let last = 0;
  for (let i = 0; i < 180; i++) {
    // Un parón largo a mitad no adelanta el grano de golpe.
    motion.advance(pointer, i === 60 ? 2 : 1 / 60);
    assert.ok(motion.formation >= last && motion.formation - last < 0.03);
    last = motion.formation;
  }
  assert.equal(last, 1);
});

test("un canal no se reutiliza antes de que se apague su impulso", () => {
  let previous = null;
  let current = OPENING;
  for (let i = 0; i < 2000; i++) {
    const next = nextImpulse(current, previous, PULSE_LIFE);
    assert.ok(next.start > current.start);
    if (previous) assert.ok(next.start >= previous.start + PULSE_LIFE);
    [previous, current] = [current, next];
  }
});

test("el impulso avanza por la corteza desde el punto más cercano", () => {
  const graph = connect(surface);
  // Proyección mínima: la vista mira hacia −z desde dos unidades.
  const matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 2];
  const source = nearest(surface, { matrix, x: 0, y: 0, radius: Infinity });
  assert.ok(source >= 0);
  assert.equal(nearest(surface, { matrix, x: 5, y: 5, radius: 0.1 }), -1);
  const delay = propagate(surface.count, graph, source, 0.4);
  assert.equal(delay.length, surface.count);
  assert.equal(delay[source], 0);
  const reached = delay.filter((value) => value < 255).length;
  assert.ok(reached > 200 && reached < surface.count, `${reached} muestras`);
});
