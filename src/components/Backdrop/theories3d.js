// Six design theories as 3D "app icon" tiles: a bevelled tile with the
// diagram built on its face out of extruded strokes, discs and blocks, so
// each reads at a glance. Every tile is ~1.1 units square, centred at 0.
import * as THREE from "three";

const PHI = (1 + Math.sqrt(5)) / 2;
const FACE = 0.07; // z of the tile's front face

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

let tileGeo = null;
const getTileGeo = () => {
  if (!tileGeo) {
    tileGeo = new THREE.ExtrudeGeometry(roundedRect(1.1, 1.1, 0.24), {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 8
    });
    tileGeo.center();
  }
  return tileGeo;
};

// A flat extruded stroke from a to b (2D points on the face).
function stroke(group, a, b, w, mat, z = FACE + 0.02, depth = 0.03) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len + w, w, depth), mat);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  m.rotation.z = Math.atan2(dy, dx);
  group.add(m);
  return m;
}

function rectOutline(group, x0, y0, x1, y1, w, mat, z) {
  stroke(group, [x0, y0], [x1, y0], w, mat, z);
  stroke(group, [x1, y0], [x1, y1], w, mat, z);
  stroke(group, [x1, y1], [x0, y1], w, mat, z);
  stroke(group, [x0, y1], [x0, y0], w, mat, z);
}

function dot(group, x, y, r, mat, z = FACE + 0.06) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
  m.position.set(x, y, z);
  group.add(m);
  return m;
}

function ring(group, x, y, r, mat) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 32), mat);
  m.position.set(x, y, FACE + 0.03);
  group.add(m);
  return m;
}

// Disc in the face plane with a wedge removed, wedge centred on angle phi.
function notchedDisc(group, x, y, r, phi, gap, mat) {
  const L = Math.PI * 2 - gap;
  const thetaStart = phi + Math.PI / 2 - L - gap / 2;
  const g = new THREE.CylinderGeometry(r, r, 0.05, 40, 1, false, thetaStart, L);
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, FACE + 0.03);
  group.add(m);
}

const BUILDERS = {
  // Kanizsa triangle: three notched discs imply a triangle that isn't drawn.
  gestalt(g, {ink, soft}) {
    const R = 0.29;
    const cy = -0.03;
    const verts = [90, 210, 330].map((d) => {
      const a = THREE.MathUtils.degToRad(d);
      return [Math.cos(a) * R, cy + Math.sin(a) * R, a];
    });
    for (const [x, y, a] of verts) notchedDisc(g, x, y, 0.12, a + Math.PI, Math.PI / 3, ink);
    // faint inverted outline triangle (the classic second figure)
    const inv = [270, 30, 150].map((d) => {
      const a = THREE.MathUtils.degToRad(d);
      return [Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.95];
    });
    for (let i = 0; i < 3; i++) {
      const a = inv[i];
      const b = inv[(i + 1) % 3];
      // draw only the middle of each edge so it is "completed" by the eye
      const t0 = 0.3;
      const t1 = 0.7;
      stroke(g, [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], 0.018, soft, FACE + 0.015);
    }
  },

  // 3x3 grid in a frame with the subject on a power point.
  thirds(g, {ink, soft, accent}) {
    const s = 0.36;
    const t = s / 3 * 1; // third offset from centre = s*2/3 - s => ±s/3
    rectOutline(g, -s, -s, s, s, 0.03, ink);
    for (const v of [-t, t]) {
      stroke(g, [v, -s], [v, s], 0.016, soft, FACE + 0.015);
      stroke(g, [-s, v], [s, v], 0.016, soft, FACE + 0.015);
    }
    dot(g, t, t, 0.075, accent);
    ring(g, t, t, 0.12, accent);
    // horizon-ish subject line for a "photo" feel
    stroke(g, [-s, -t - 0.02], [t - 0.04, -t + 0.06], 0.02, soft, FACE + 0.012);
  },

  // Golden-ish rectangle, its diagonal, a nested similar rectangle and the
  // perpendicular regulating line with a right-angle mark.
  proportion(g, {ink, soft, accent}) {
    const w = 0.74;
    const h = 0.46;
    const x0 = -w / 2;
    const y0 = -h / 2;
    rectOutline(g, x0, y0, x0 + w, y0 + h, 0.028, ink);
    stroke(g, [x0, y0], [x0 + w, y0 + h], 0.022, accent, FACE + 0.035);
    const k = 0.62;
    rectOutline(g, x0, y0, x0 + w * k, y0 + h * k, 0.016, soft, FACE + 0.02);
    // perpendicular from top-left corner to the diagonal
    const d = new THREE.Vector2(w, h).normalize();
    const p = new THREE.Vector2(0, h); // top-left relative to x0,y0
    const foot = d.clone().multiplyScalar(p.dot(d));
    stroke(g, [x0, y0 + h], [x0 + foot.x, y0 + foot.y], 0.016, ink, FACE + 0.03);
    // right-angle marker
    const n = new THREE.Vector2(-d.y, d.x);
    const m = 0.05;
    const c = new THREE.Vector2(x0 + foot.x, y0 + foot.y);
    const a1 = c.clone().add(n.clone().multiplyScalar(m));
    const a2 = a1.clone().add(d.clone().multiplyScalar(-m));
    const a3 = c.clone().add(d.clone().multiplyScalar(-m));
    stroke(g, [a1.x, a1.y], [a2.x, a2.y], 0.012, ink, FACE + 0.04);
    stroke(g, [a2.x, a2.y], [a3.x, a3.y], 0.012, ink, FACE + 0.04);
    dot(g, x0 + w * k, y0 + h * k, 0.035, accent);
  },

  // Lines converging from the edges onto one glowing focal point.
  focal(g, {ink, soft, accent}) {
    const f = [0.12, 0.08];
    const starts = [
      [-0.4, -0.4],
      [-0.4, -0.12],
      [-0.4, 0.22],
      [-0.12, -0.4],
      [0.2, -0.4],
      [-0.22, 0.4]
    ];
    starts.forEach((s, i) => {
      // stop short of the focal point so the dot stays clean
      const t = 0.86;
      const e = [s[0] + (f[0] - s[0]) * t, s[1] + (f[1] - s[1]) * t];
      stroke(g, s, e, i % 2 ? 0.014 : 0.022, i % 2 ? soft : ink, FACE + 0.02);
    });
    dot(g, f[0], f[1], 0.085, accent, FACE + 0.08);
    ring(g, f[0], f[1], 0.14, accent);
    ring(g, f[0], f[1], 0.2, accent).material = accent.userData.faint;
  },

  // 60-30-10 colour block + a type-scale hierarchy.
  ratios(g, {ink, soft, accent, dominant, secondary}) {
    const W = 0.74;
    const x0 = -W / 2;
    const y = 0.16;
    const h = 0.2;
    const parts = [
      [0.6, dominant, 0.08],
      [0.3, secondary, 0.14],
      [0.1, accent, 0.22]
    ];
    let x = x0;
    for (const [frac, mat, depth] of parts) {
      const wPart = W * frac;
      const m = new THREE.Mesh(new THREE.BoxGeometry(wPart - 0.012, h, depth), mat);
      m.position.set(x + wPart / 2, y, FACE + depth / 2);
      g.add(m);
      x += wPart;
    }
    // hierarchy bars: H1, H2, body
    const bars = [
      [-0.1, 0.56, 0.07, ink],
      [-0.21, 0.4, 0.045, ink],
      [-0.3, 0.6, 0.022, soft],
      [-0.35, 0.48, 0.022, soft]
    ];
    for (const [by, bw, bh, mat] of bars) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.03), mat);
      m.position.set(x0 + bw / 2, by, FACE + 0.02);
      g.add(m);
    }
  },

  // Fibonacci squares in a golden rectangle with the spiral through them.
  golden(g, {ink, soft, accent}) {
    const W = 0.8;
    const H = W / PHI;
    const rect = {x: -W / 2, y: -H / 2, w: W, h: H};
    rectOutline(g, rect.x, rect.y, rect.x + W, rect.y + H, 0.026, ink);
    const pts = [];
    const arc = (cx, cy, r, a0, a1) => {
      for (let i = 0; i <= 16; i++) {
        const a = a0 + ((a1 - a0) * i) / 16;
        pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, FACE + 0.04));
      }
    };
    for (let i = 0; i < 7; i++) {
      const {x, y, w, h} = rect;
      const dir = i % 4;
      if (dir === 0) {
        const s = h;
        stroke(g, [x + s, y], [x + s, y + h], 0.014, soft, FACE + 0.015);
        arc(x + s, y, s, Math.PI, Math.PI / 2);
        Object.assign(rect, {x: x + s, w: w - s});
      } else if (dir === 1) {
        const s = w;
        stroke(g, [x, y + h - s], [x + w, y + h - s], 0.014, soft, FACE + 0.015);
        arc(x, y + h - s, s, Math.PI / 2, 0);
        Object.assign(rect, {h: h - s});
      } else if (dir === 2) {
        const s = h;
        stroke(g, [x + w - s, y], [x + w - s, y + h], 0.014, soft, FACE + 0.015);
        arc(x + w - s, y + h, s, 0, -Math.PI / 2);
        Object.assign(rect, {w: w - s});
      } else {
        const s = w;
        stroke(g, [x, y + s], [x + w, y + s], 0.014, soft, FACE + 0.015);
        arc(x + s, y + s, s, -Math.PI / 2, -Math.PI);
        Object.assign(rect, {y: y + s, h: h - s});
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.016, 6, false), accent));
  }
};

// mats: {tile, ink, soft, accent, dominant, secondary}
export function buildTheory(id, mats) {
  const group = new THREE.Group();
  const tile = new THREE.Mesh(getTileGeo(), mats.tile);
  tile.userData.theory = id;
  group.add(tile);
  const diagram = new THREE.Group();
  BUILDERS[id](diagram, mats);
  diagram.traverse((o) => (o.userData.theory = id));
  group.add(diagram);
  group.userData.theory = id;
  return group;
}
