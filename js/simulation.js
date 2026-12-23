// The rules of the game. No drawing happens here, which makes it easy to test.

import { BUILDINGS, ROUTES, findBuilding } from "./city.js";

const CAR_SPEED = 3.5;        // ground units per second
const SECONDS_BETWEEN_CARS = 0.7;
const SECONDS_BETWEEN_FIRES = 9;
const SPREAD_AFTER = 8;       // a fire ignored this long jumps to a neighbour
export const SPRAYS_NEEDED = 3;

// Everything that can change lives in one "state" object.
export function newGame() {
  const fires = {};
  for (const building of BUILDINGS) {
    fires[building.id] = null;   // null means "not on fire"
  }
  return {
    fires: fires,
    cars: [],
    health: 100,
    delivered: 0,
    failed: 0,
    carTimer: 0,
    fireTimer: 0,
    news: "All quiet. For now.",
  };
}

function pickOne(list, random) {
  return list[Math.floor(random() * list.length)];
}

export function startFire(state, id) {
  if (state.fires[id]) return;   // already burning
  state.fires[id] = { water: 0, age: 0 };
  state.news = findBuilding(id).name + " is on fire!";
}

export function sprayWater(state, id) {
  const fire = state.fires[id];
  if (!fire || state.health <= 0) return;

  fire.water += 1;
  if (fire.water >= SPRAYS_NEEDED) {
    state.fires[id] = null;
    state.news = findBuilding(id).name + " is saved.";
  }
}

// Who else is next to this building on some route?
export function neighbours(id) {
  const found = new Set();
  for (const route of ROUTES) {
    const spot = route.indexOf(id);
    if (spot === -1) continue;
    if (spot > 0) found.add(route[spot - 1]);
    if (spot < route.length - 1) found.add(route[spot + 1]);
  }
  return [...found];
}

function updateFires(state, seconds, random) {
  state.fireTimer += seconds;
  if (state.fireTimer >= SECONDS_BETWEEN_FIRES) {
    state.fireTimer = 0;
    startFire(state, pickOne(BUILDINGS, random).id);
  }

  // Take the list first, so a brand new fire can't spread in the same moment.
  const burning = Object.keys(state.fires).filter((id) => state.fires[id]);
  for (const id of burning) {
    const fire = state.fires[id];
    fire.age += seconds;
    if (fire.age >= SPREAD_AFTER) {
      fire.age = 0;
      startFire(state, pickOne(neighbours(id), random));
    }
  }
}

function updateCars(state, seconds, random) {
  state.carTimer += seconds;
  if (state.carTimer >= SECONDS_BETWEEN_CARS) {
    state.carTimer = 0;
    // "leg" is which part of the route we're on, "done" is how far along it.
    state.cars.push({ route: pickOne(ROUTES, random), leg: 0, done: 0 });
  }

  const stillDriving = [];
  for (const car of state.cars) {
    const from = findBuilding(car.route[car.leg]);
    const to = findBuilding(car.route[car.leg + 1]);
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    car.done += (CAR_SPEED * seconds) / length;   // 0 is the start, 1 is arrived

    if (car.done < 1) {
      stillDriving.push(car);
    } else if (state.fires[to.id]) {
      state.failed += 1;                          // the request crashed
      state.health = Math.max(0, state.health - 2);
    } else if (car.leg + 2 === car.route.length) {
      state.delivered += 1;                       // made it to the end
      state.health = Math.min(100, state.health + 0.5);
    } else {
      car.leg += 1;
      car.done = 0;
      stillDriving.push(car);
    }
  }
  state.cars = stillDriving;
}

// Called many times a second. "seconds" is the time since the last call.
export function update(state, seconds, random = Math.random) {
  if (state.health <= 0) return;   // game over, freeze everything

  updateFires(state, seconds, random);
  updateCars(state, seconds, random);

  if (state.health <= 0) {
    state.news = "The city is down. Press Restart.";
  }
}
