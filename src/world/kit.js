/**
 * Low-poly building kit.
 *
 * Everything in this world is boxes, cylinders and cones. MeshBuilder collects
 * them with a colour each and bakes the lot into ONE BufferGeometry with vertex
 * colours, so a whole building - or every tree on the campus - is a single draw
 * call sharing a single material. No external models, no textures, no addons.
 */

import * as THREE from 'three';

/* Shared unit primitives. Everything is scaled from these, so the GPU only
   ever sees a handful of source geometries during baking. */
export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cyl6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  taper: new THREE.CylinderGeometry(0.34, 0.5, 1, 12),
  cone: new THREE.ConeGeometry(0.5, 1, 12),
  cone4: new THREE.ConeGeometry(0.5, 1, 4),
  sphere: new THREE.SphereGeometry(0.5, 14, 10),
  ico: new THREE.IcosahedronGeometry(0.5, 0),
  disc: new THREE.CircleGeometry(0.5, 40),
  wedge: makeWedge(),
};

/** Right-angled prism used for pediments, ramps and sloped glass roofs. */
function makeWedge() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, -0.5);
  shape.lineTo(0.5, -0.5);
  shape.lineTo(-0.5, 0.5);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  return g;
}

/** A flat ring lying in the XZ plane (roads, pads, fountain rims). */
export function ringGeo(inner, outer, segments = 64) {
  const g = new THREE.RingGeometry(inner, outer, segments);
  g.rotateX(-Math.PI / 2);
  return g;
}

/** A partial tube standing in the XY plane - the bowl of the G, arched details. */
export function arcGeo(radius, tube, arc, segments = 28) {
  return new THREE.TorusGeometry(radius, tube, 6, segments, arc);
}

/** One material for the whole world: cheap, matte, lit, vertex-coloured. */
export const worldMaterial = new THREE.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export class MeshBuilder {
  constructor() {
    this.items = [];
  }

  /**
   * @param {THREE.BufferGeometry} geo one of GEO, or a custom one
   * @param {object} o  x/y/z position (y is the centre, or use `by` for the base),
   *                    w/h/d size, rx/ry/rz rotation in radians, color hex
   */
  add(geo, o = {}) {
    const w = o.w ?? 1;
    const h = o.h ?? 1;
    const d = o.d ?? 1;
    const y = o.by !== undefined ? o.by + h / 2 : (o.y ?? 0);
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0);
    _q.setFromEuler(_e);
    _p.set(o.x || 0, y, o.z || 0);
    _s.set(w, h, d);
    const m = new THREE.Matrix4().compose(_p, _q, _s);
    this.items.push({ geo, m, color: o.color ?? 0xffffff });
    return this;
  }

  box(o) {
    return this.add(GEO.box, o);
  }

  cyl(o) {
    return this.add(o?.sides === 8 ? GEO.cyl8 : o?.sides === 6 ? GEO.cyl6 : GEO.cyl, o);
  }

  cone(o) {
    return this.add(o?.sides === 4 ? GEO.cone4 : GEO.cone, o);
  }

  sphere(o) {
    return this.add(o?.low ? GEO.ico : GEO.sphere, o);
  }

  wedge(o) {
    return this.add(GEO.wedge, o);
  }

  /**
   * A flat circle. GEO.disc lies in its own XY plane, so `w` and `d` have to
   * map onto local x and y - scaling local z would only squash its thickness,
   * which a circle does not have.
   */
  disc(o = {}) {
    const { w = 1, d = 1, ...rest } = o;
    return this.add(GEO.disc, { rx: -Math.PI / 2, ...rest, w, h: d, d: 1 });
  }

  /** Merge everything added so far into one mesh. */
  build({ name = '', castShadow = true, receiveShadow = true, material } = {}) {
    const parts = [];
    let total = 0;

    for (const { geo, m, color } of this.items) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.applyMatrix4(m);
      const count = g.attributes.position.count;
      total += count;
      parts.push({ g, count, color: new THREE.Color().setHex(color) });
    }

    const position = new Float32Array(total * 3);
    const normal = new Float32Array(total * 3);
    const colorAttr = new Float32Array(total * 3);

    let offset = 0;
    for (const { g, count, color } of parts) {
      position.set(g.attributes.position.array.subarray(0, count * 3), offset * 3);
      if (g.attributes.normal) {
        normal.set(g.attributes.normal.array.subarray(0, count * 3), offset * 3);
      }
      for (let i = 0; i < count; i++) {
        colorAttr[(offset + i) * 3] = color.r;
        colorAttr[(offset + i) * 3 + 1] = color.g;
        colorAttr[(offset + i) * 3 + 2] = color.b;
      }
      offset += count;
      g.dispose();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colorAttr, 3));
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();

    const mesh = new THREE.Mesh(geometry, material || worldMaterial);
    mesh.name = name;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.items.length = 0;
    return mesh;
  }
}

/** Deterministic pseudo-random, so the campus looks the same on every load. */
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
