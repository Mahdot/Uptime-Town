// Paints one frame of the city.
// The trick: paint far things first, then near things on top of them.

import { BUILDINGS, ROUTES, findBuilding } from "./city.js";
import { project } from "./camera.js";

// Draws a filled shape through some screen points.
function shape(pen, points, color) {
  pen.beginPath();
  points.forEach((p, i) => (i === 0 ? pen.moveTo(p.x, p.y) : pen.lineTo(p.x, p.y)));
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
}

// Makes a colour darker or lighter, so the box sides look different.
function shade([r, g, b], amount) {
  return `rgb(${r * amount}, ${g * amount}, ${b * amount})`;
}

function buildingFaces(building, state, angle, width, height) {
  const { x, z } = building;
  const h = building.height;
  const color = state.fires[building.id] ? [200, 80, 40] : building.color;
  const at = (dx, y, dz) => project(x + dx, y, z + dz, angle, width, height);

  // the four corners, going around
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const bottom = corners.map(([dx, dz]) => at(dx, 0, dz));
  const top = corners.map(([dx, dz]) => at(dx, h, dz));

  const faces = [];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;   // after the last corner comes the first
    faces.push({
      points: [bottom[i], bottom[next], top[next], top[i]],
      color: shade(color, i % 2 === 0 ? 0.55 : 0.75),
    });
  }
  faces.push({ points: top, color: shade(color, 1) });

  // sort this building's own sides, farthest first
  const depthOf = (face) => face.points.reduce((sum, p) => sum + p.depth, 0) / 4;
  faces.sort((a, b) => depthOf(b) - depthOf(a));
  return faces;
}

function drawRoads(pen, angle, width, height) {
  pen.strokeStyle = "#414a7d";
  pen.lineWidth = 8;
  for (const route of ROUTES) {
    pen.beginPath();
    route.forEach((id, i) => {
      const b = findBuilding(id);
      const p = project(b.x, 0, b.z, angle, width, height);
      i === 0 ? pen.moveTo(p.x, p.y) : pen.lineTo(p.x, p.y);
    });
    pen.stroke();
  }
}

function drawFire(pen, building, fire, angle, width, height, time) {
  const roof = project(building.x, building.height, building.z, angle, width, height);
  const flicker = 1 + Math.sin(time * 12) * 0.2;
  const size = roof.zoom * 0.9 * flicker * (1 - fire.water * 0.25);  // water shrinks it

  shape(pen, [{ x: roof.x - size, y: roof.y }, { x: roof.x, y: roof.y - size * 2.2 },
              { x: roof.x + size, y: roof.y }], "#ff7a1a");
  shape(pen, [{ x: roof.x - size / 2, y: roof.y }, { x: roof.x, y: roof.y - size * 1.2 },
              { x: roof.x + size / 2, y: roof.y }], "#ffe066");
}

// Returns what it drew, so a click can be matched to a building.
export function draw(pen, state, angle, width, height, time) {
  pen.clearRect(0, 0, width, height);
  drawRoads(pen, angle, width, height);

  // Collect buildings and cars in one list, then sort by distance.
  const things = [];

  for (const building of BUILDINGS) {
    const centre = project(building.x, 0, building.z, angle, width, height);
    things.push({ depth: centre.depth, building: building });
  }

  for (const car of state.cars) {
    const from = findBuilding(car.route[car.leg]);
    const to = findBuilding(car.route[car.leg + 1]);
    // slide from one building towards the other
    const x = from.x + (to.x - from.x) * car.done;
    const z = from.z + (to.z - from.z) * car.done;
    const spot = project(x, 0.3, z, angle, width, height);
    const doomed = Boolean(state.fires[to.id]);
    things.push({ depth: spot.depth, car: spot, doomed: doomed });
  }

  things.sort((a, b) => b.depth - a.depth);

  const clickable = [];
  for (const thing of things) {
    if (thing.car) {
      pen.fillStyle = thing.doomed ? "#ff5a4f" : "#ffffff";
      pen.beginPath();
      pen.arc(thing.car.x, thing.car.y, thing.car.zoom * 0.25, 0, Math.PI * 2);
      pen.fill();
      continue;
    }
    for (const face of buildingFaces(thing.building, state, angle, width, height)) {
      shape(pen, face.points, face.color);
      clickable.push({ id: thing.building.id, points: face.points });
    }
  }

  // Names and flames go last so nothing hides them.
  pen.font = "bold 14px system-ui";
  pen.textAlign = "center";
  for (const building of BUILDINGS) {
    const fire = state.fires[building.id];
    if (fire) drawFire(pen, building, fire, angle, width, height, time);

    const label = project(building.x, building.height + 0.3, building.z, angle, width, height);
    pen.fillStyle = "white";
    pen.fillText(building.name, label.x, label.y);
  }

  return clickable;
}
