import assert from "node:assert/strict";
import { test } from "node:test";
import { nearestPosition, projectIndex } from "../components/home/projects/rotation.ts";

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
