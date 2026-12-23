// Glues everything together: the game loop, the mouse and the buttons.

import { BUILDINGS } from "./city.js";
import { newGame, update, startFire, sprayWater } from "./simulation.js";
import { draw } from "./draw.js";

const canvas = document.getElementById("city");
const pen = canvas.getContext("2d");

let state = newGame();
let paused = false;
let angle = 0.3;       // which way the camera is facing
let clickable = [];
let lastTime = 0;

// Set the text only if it changed, so screen readers aren't spammed.
function write(id, value) {
  const element = document.getElementById(id);
  if (element.textContent !== String(value)) element.textContent = value;
}

const serviceButtons = BUILDINGS.map((building) => {
  const button = document.createElement("button");
  button.textContent = building.name;
  button.addEventListener("click", () => {
    if (!paused) sprayWater(state, building.id);
  });
  document.getElementById("services").append(button);
  return { id: building.id, element: button };
});

function updateScreen() {
  write("health", Math.round(state.health));
  write("delivered", state.delivered);
  write("failed", state.failed);
  write("news", state.news);
  for (const { id, element } of serviceButtons) {
    element.classList.toggle("burning", Boolean(state.fires[id]));
  }
}

// The game loop. The browser calls this before painting each frame.
function frame(now) {
  // Cap the time step, so switching tabs doesn't cause a huge jump.
  const seconds = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // Match the canvas to its size on screen (sharp on phones too).
  const sharpness = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * sharpness;
  canvas.height = height * sharpness;
  pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);

  if (!paused) update(state, seconds);
  clickable = draw(pen, state, angle, width, height, now / 1000);
  updateScreen();

  requestAnimationFrame(frame);   // and again, forever
}

// --- dragging turns the city, a simple click sprays water ---
let dragFrom = null;
let dragged = false;

canvas.addEventListener("pointerdown", (event) => {
  dragFrom = event.clientX;
  dragged = false;
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (dragFrom === null) return;
  const moved = event.clientX - dragFrom;
  if (Math.abs(moved) > 4) dragged = true;
  if (dragged) {
    angle += moved * 0.01;
    dragFrom = event.clientX;
  }
});

canvas.addEventListener("pointerup", (event) => {
  dragFrom = null;
  if (dragged || paused) return;

  const box = canvas.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;

  // Check the nearest shapes first (they were drawn last).
  for (let i = clickable.length - 1; i >= 0; i--) {
    const path = new Path2D();
    clickable[i].points.forEach((p) => path.lineTo(p.x, p.y));
    path.closePath();
    // isPointInPath counts in real pixels, so we reset the zoom first
    pen.setTransform(1, 0, 0, 1, 0, 0);
    if (pen.isPointInPath(path, x, y)) {
      sprayWater(state, clickable[i].id);
      return;
    }
  }
});

canvas.addEventListener("pointercancel", () => (dragFrom = null));

document.getElementById("pause").addEventListener("click", (event) => {
  paused = !paused;
  event.target.textContent = paused ? "Resume" : "Pause";
});

document.getElementById("chaos").addEventListener("click", () => {
  const calm = BUILDINGS.filter((b) => !state.fires[b.id]);
  if (!paused && state.health > 0 && calm.length > 0) {
    startFire(state, calm[Math.floor(Math.random() * calm.length)].id);
  }
});

document.getElementById("restart").addEventListener("click", () => {
  state = newGame();
});

requestAnimationFrame((now) => {
  lastTime = now;
  requestAnimationFrame(frame);
});
