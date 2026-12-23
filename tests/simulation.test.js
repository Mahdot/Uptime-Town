// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, update, startFire, sprayWater, neighbours } from "../js/simulation.js";

test("three sprays put out a fire", () => {
  const state = newGame();
  startFire(state, "shop");
  sprayWater(state, "shop");
  sprayWater(state, "shop");
  assert.ok(state.fires.shop);
  sprayWater(state, "shop");
  assert.equal(state.fires.shop, null);
});

test("a car heading into a fire fails", () => {
  const state = newGame();
  startFire(state, "login");
  state.cars.push({ route: ["gateway", "login"], leg: 0, done: 0.999 });
  update(state, 0.05);
  assert.equal(state.failed, 1);
  assert.equal(state.health, 98);
});

test("an ignored fire spreads to a neighbour", () => {
  const state = newGame();
  startFire(state, "payments");
  update(state, 8, () => 0);
  assert.ok(neighbours("payments").some((id) => state.fires[id]));
});

test("nothing moves after game over", () => {
  const state = newGame();
  state.health = 0;
  update(state, 100);
  assert.equal(state.cars.length, 0);
});
