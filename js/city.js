// The map of our city. Change things here and the whole game follows.
// x and z are positions on the ground. height is how tall the building is.

export const BUILDINGS = [
  { id: "gateway",  name: "Gateway",  x: 0,  z: 6,  height: 2,   color: [90, 140, 255] },
  { id: "login",    name: "Login",    x: -5, z: 2,  height: 3,   color: [150, 110, 240] },
  { id: "shop",     name: "Shop",     x: 0,  z: 1,  height: 4,   color: [60, 190, 150] },
  { id: "cart",     name: "Cart",     x: 5,  z: 2,  height: 2.5, color: [230, 130, 180] },
  { id: "payments", name: "Payments", x: 5,  z: -4, height: 3.5, color: [240, 190, 70] },
  { id: "database", name: "Database", x: -1, z: -5, height: 1.5, color: [130, 150, 180] },
];

// A route is the trip one request makes, building by building.
export const ROUTES = [
  ["gateway", "login", "database"],
  ["gateway", "shop", "database"],
  ["gateway", "shop", "cart", "payments"],
  ["gateway", "cart", "payments", "database"],
];

export function findBuilding(id) {
  return BUILDINGS.find((building) => building.id === id);
}
