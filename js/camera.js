// The 3D magic, which is really just a bit of school maths.
// It turns a point in the city (x, y, z) into a dot on your flat screen.

const TILT = 0.65;     // how far we look down, in radians
const DISTANCE = 30;   // how far away the camera sits

export function project(x, y, z, angle, width, height) {
  // 1. Spin the city around its centre.
  const turnedX = x * Math.cos(angle) - z * Math.sin(angle);
  const turnedZ = x * Math.sin(angle) + z * Math.cos(angle);

  // 2. Tip it towards us, so we look down from above.
  const up = y * Math.cos(TILT) - turnedZ * Math.sin(TILT);
  const depth = DISTANCE - turnedZ * Math.cos(TILT) - y * Math.sin(TILT);

  // 3. Perspective: far things look smaller, so divide by depth.
  const zoom = (Math.min(width, height * 1.3) * 1.7) / depth;

  return {
    x: width / 2 + turnedX * zoom,
    y: height / 2 - up * zoom,
    depth: depth,
    zoom: zoom,
  };
}
