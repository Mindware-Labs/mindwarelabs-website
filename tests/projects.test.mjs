import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve.mjs";
import { readFileSync } from "node:fs";
import { nearestPosition, projectIndex } from "../src/components/projects/rotation.ts";

test("el muro cruza los extremos en un solo paso, incluso tras varias vueltas", () => {
  for (let position = -15; position <= 15; position++) {
    for (const step of [-1, 1]) {
      const index = projectIndex(position + step, 5);
      assert.ok(index >= 0 && index < 5);
      assert.equal(nearestPosition(index, position, 5), position + step);
    }
  }
});

test("los puntos eligen el camino corto desde cualquier vuelta", () => {
  assert.equal(nearestPosition(3, 0, 5), -2);
  assert.equal(nearestPosition(1, -7, 5), -9);
  assert.equal(nearestPosition(0, 13, 5), 15);
});

test("el último proyecto termina su giro y descansa antes de que el muro se suelte", async (context) => {
  const { readTravel } = await import("../src/components/projects/wall/scroll-turn.ts");
  const css = readFileSync(new URL("../src/components/projects/wall/wall.module.css", import.meta.url), "utf8");
  const [, travel, rest] = css.match(/--travel: (\d+)svh; --pause: ([\d.]+)/).map(Number);
  const before = globalThis.getComputedStyle;
  context.after(() => { globalThis.getComputedStyle = before; });
  globalThis.getComputedStyle = () => ({ top: "0px", getPropertyValue: () => String(rest) });
  const step = travel * 10;
  const whole = (4 + rest) * step;
  const at = (offset) => readTravel({
    firstElementChild: { offsetHeight: 1000 }, offsetHeight: 1000 + whole,
    getBoundingClientRect: () => ({ top: -offset }), querySelectorAll: () => Array(5),
  });
  for (let i = 0; i < 5; i++) {
    assert.ok(Math.abs(at(0).stopAt(i) - i * step) < 1e-6);
    assert.equal(at(i * step).index, i);
  }
  assert.equal(at(3.4 * step).index, 3);
  assert.equal(at(3.6 * step).index, 4);
  assert.ok(at(whole).pinned && at(whole).index === 4, "en el descanso sigue fijo");
  assert.equal(at(whole + 5).pinned, false);
  assert.ok(whole - 3.5 * step >= 700, "queda más de media pantalla para el último giro");
});

test("el muro no vuelve a medir el DOM al desplazarse, incluso con la página ya bajada", async (context) => {
  const { measureTravel } = await import("../src/components/projects/wall/scroll-turn.ts");
  const { getComputedStyle, scrollY } = globalThis;
  context.after(() => Object.assign(globalThis, { getComputedStyle, scrollY }));
  let reads = 0;
  globalThis.scrollY = 1300;
  globalThis.getComputedStyle = () => {
    reads++;
    return { top: "-20px", getPropertyValue: () => "0.7" };
  };
  const locate = measureTravel({
    firstElementChild: { offsetHeight: 1000 }, offsetHeight: 3820,
    getBoundingClientRect: () => { reads++; return { top: -320 }; },
    querySelectorAll: () => { reads++; return Array(5); },
  });
  const initial = reads;
  assert.equal(locate(1000).offset, 0);
  assert.equal(locate(1300).index, 1);
  assert.equal(locate(3820).pinned, true);
  assert.equal(locate(4900).outside, true);
  for (let y = 4800; y >= 0; y -= 10) locate(y);
  assert.equal(reads, initial);
});

test("al soltarse, el muro parte de la quietud: el retraso crece al ritmo de la página", () => {
  const css = readFileSync(new URL("../src/components/projects/wall/leave.module.css", import.meta.url), "utf8");
  const [, range] = css.match(/exit 0% exit (\d+)%, exit 0%/).map(Number);
  const [, x, y] = css.match(/release 1s cubic-bezier\(([\d.]+), ([\d.]+)/).map(Number);
  for (const [, lag] of css.matchAll(/translate: 0 (\d+)svh/g)) assert.ok(Math.abs(lag * (y / x) / range - 1) < 0.01);
});

test("en un teléfono los proyectos son una lista y ninguna hoja del muro se aplica", async () => {
  const { LIST } = await import("../src/components/projects/wall/list.ts");
  const read = (name) => readFileSync(new URL(`../src/components/projects/wall/${name}.module.css`, import.meta.url), "utf8");
  assert.ok(read("list").includes(`@media ${LIST} {`));
  assert.doesNotMatch(read("list"), /sticky|overflow-x|scroll-snap/, "la página se desplaza sin detenerse");
  const wall = "@media (scripting: enabled) and (width >= 48rem) and ((height >= 34rem) or (not (pointer: coarse))) {";
  for (const name of ["wall", "panel", "note", "rail", "rest"]) assert.ok(read(name).includes(wall), name);
  assert.match(read("leave"), /\(width >= 48rem\)/);
});
