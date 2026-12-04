/**
 * What the character can't walk through. Builders register their solid parts
 * here as they are built (circles for trunks and posts, rotated rectangles for
 * buildings, benches and walls); the walk loop pushes the character out of all
 * of them every frame.
 *
 * Sizes are footprints on the ground. The character's own radius is added
 * here, so a collider is just the object's outline.
 */

export const PLAYER_R = 0.35;

const circles = []; // [x, z, r]
const boxes = []; // { x, z, hw, hd, c, s } - centre, half extents, cos/sin of ry

/** Forget everything (call before building a fresh world). */
export function resetColliders() {
  circles.length = 0;
  boxes.length = 0;
}

export function addCircle(x, z, r) {
  circles.push([x, z, r]);
}

/**
 * A rectangle centred at (x, z), half extents along its own x and z, turned by
 * ry the way three.js turns a mesh about y.
 */
export function addBox(x, z, hw, hd, ry = 0) {
  boxes.push({ x, z, hw, hd, c: Math.cos(ry), s: Math.sin(ry) });
}

/**
 * Push a point (anything with x and z) out of every collider.
 * @returns {boolean} false if it is still inside something - wedged in a gap
 *   narrower than the character - so the caller can step back instead.
 */
export function resolve(p) {
  // a few passes, so being pushed out of one thing into another settles
  for (let pass = 0; pass < 4; pass++) {
    for (const [cx, cz, r] of circles) pushOutCircle(p, cx, cz, r + PLAYER_R);
    for (const b of boxes) pushOutBox(p, b);
  }
  return !overlaps(p);
}

/** Is the point inside any collider (with a hair of tolerance)? */
export function overlaps(p, eps = 0.01) {
  for (const [cx, cz, r] of circles) if (Math.hypot(p.x - cx, p.z - cz) < r + PLAYER_R - eps) return true;
  for (const b of boxes) {
    const dx = p.x - b.x;
    const dz = p.z - b.z;
    const lx = dx * b.c - dz * b.s;
    const lz = dx * b.s + dz * b.c;
    if (Math.abs(lx) < b.hw + PLAYER_R - eps && Math.abs(lz) < b.hd + PLAYER_R - eps) return true;
  }
  return false;
}

export function pushOutCircle(p, cx, cz, r) {
  const dx = p.x - cx;
  const dz = p.z - cz;
  const d = Math.hypot(dx, dz);
  if (d < r && d > 1e-4) {
    p.x = cx + (dx / d) * r;
    p.z = cz + (dz / d) * r;
  }
}

/** Box given as { x, z, hw, hd, c, s }; also used for the moving bus. */
export function pushOutBox(p, b) {
  const dx = p.x - b.x;
  const dz = p.z - b.z;
  // into the box's own frame (inverse of three.js's y rotation)
  let lx = dx * b.c - dz * b.s;
  let lz = dx * b.s + dz * b.c;
  const ex = b.hw + PLAYER_R;
  const ez = b.hd + PLAYER_R;
  if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) return;
  // out through the nearest side
  if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx || 1) * ex;
  else lz = Math.sign(lz || 1) * ez;
  // back to the world
  p.x = b.x + lx * b.c + lz * b.s;
  p.z = b.z - lx * b.s + lz * b.c;
}

/** For checks and debugging: copies of what is registered. */
export function listColliders() {
  return { circles: circles.map((c) => [...c]), boxes: boxes.map((b) => ({ ...b })) };
}
