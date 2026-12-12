// "Paper Kingdom Sky": a low-poly storybook kingdom floating behind the UI,
// with the SL monogram sparkle + crescent as the signature detail.
// Framework-free so it can be lazy-loaded as its own chunk.
import * as THREE from "three";
import {buildTheory} from "./theories3d.js";
import {theories} from "../../data/theories.js";

const PALETTE = {
  dark: {
    bg: "#0b0a0a",
    rock: "#2a2a33",
    page: "#e8e4dc",
    cover: "#1c2033",
    cloud: "#3a3a46",
    tree: "#3f6b45",
    grass: "#4f7d4a",
    wall: "#b9b3aa",
    hemiSky: "#8890b0",
    hemiGround: "#0b0a0a",
    hemiI: 0.6,
    dirI: 1.4,
    particle: "#e0182d",
    tile: "#252121",
    ink: "#f4f1ec",
    soft: "#7d766d",
    dominant: "#d9d3c7",
    secondary: "#5d6380"
  },
  light: {
    bg: "#f4f1ec",
    rock: "#d9d3ca",
    page: "#ffffff",
    cover: "#2b3150",
    cloud: "#ffffff",
    tree: "#5f9a5a",
    grass: "#8fc274",
    wall: "#efe9df",
    hemiSky: "#ffffff",
    hemiGround: "#cfc6b8",
    hemiI: 1.2,
    dirI: 1.1,
    particle: "#c8102a",
    tile: "#ffffff",
    ink: "#1a1616",
    soft: "#8c8478",
    dominant: "#d9d3c7",
    secondary: "#5d6380"
  }
};
const ACCENT = "#e0182d";

const rand = (a, b) => a + Math.random() * (b - a);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function starShape(outer = 0.35, inner = 0.08) {
  // Concave four-point star (quadratic curves through the centre-ish).
  const s = new THREE.Shape();
  const pts = [
    [0, outer],
    [outer, 0],
    [0, -outer],
    [-outer, 0]
  ];
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < 4; i++) {
    const [nx, ny] = pts[(i + 1) % 4];
    const [cx, cy] = pts[i];
    // control point pulled towards centre makes the concave sides
    const mx = (cx + nx) * (inner / outer) * 0.9;
    const my = (cy + ny) * (inner / outer) * 0.9;
    s.quadraticCurveTo(mx, my, nx, ny);
  }
  return s;
}

export function createScene(canvas, {theme = "dark", paused = false, labelsEl = null, onSelect = () => {}} = {}) {
  // Size from the canvas itself (viewport minus any scrollbar), not the window.
  const vw = () => canvas.clientWidth || window.innerWidth;
  const vh = () => canvas.clientHeight || window.innerHeight;
  const isMobile = vw() < 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: false,
    powerPreference: "low-power"
  });
  renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(vw(), vh(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pal0 = PALETTE[theme];
  scene.background = new THREE.Color(pal0.bg);
  scene.fog = new THREE.Fog(pal0.bg, 8, 22);

  const camera = new THREE.PerspectiveCamera(45, vw() / vh(), 0.1, 60);
  camera.position.set(0, 0.6, 9);
  const target = new THREE.Vector3();
  const labelVec = new THREE.Vector3();

  // Lights
  const hemi = new THREE.HemisphereLight(pal0.hemiSky, pal0.hemiGround, pal0.hemiI);
  const dir = new THREE.DirectionalLight("#fff4e6", pal0.dirI);
  dir.position.set(5, 6, 4);
  // Soft front fill so the faces of the theory tiles read clearly.
  const fill = new THREE.DirectionalLight("#ffffff", 0.6);
  fill.position.set(0, 0.5, 6);
  scene.add(hemi, dir, fill);

  const root = new THREE.Group();
  scene.add(root);

  // Materials that follow the theme: {mat, key}
  const themed = [];
  const std = (key, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({
      color: pal0[key],
      roughness: 0.85,
      metalness: 0,
      flatShading: true,
      ...extra
    });
    themed.push({mat: m, key});
    return m;
  };

  const floaters = []; // {obj, baseY, amp, period, phase, spin}
  const addFloat = (obj, opts = {}) => {
    floaters.push({
      obj,
      baseY: obj.position.y,
      amp: opts.amp ?? 0.12,
      period: opts.period ?? rand(6, 9),
      phase: Math.random() * Math.PI * 2,
      spin: opts.spin ?? 0
    });
  };

  // --- Book + kingdom -----------------------------------------------------
  const book = new THREE.Group();
  const pageGeo = new THREE.BoxGeometry(1.6, 0.06, 2.2);
  const pageMat = std("page");
  const left = new THREE.Mesh(pageGeo, pageMat);
  left.position.set(-0.82, 0, 0);
  left.rotation.z = THREE.MathUtils.degToRad(8);
  const right = new THREE.Mesh(pageGeo, pageMat);
  right.position.set(0.82, 0, 0);
  right.rotation.z = THREE.MathUtils.degToRad(-8);
  const coverGeo = new THREE.BoxGeometry(1.7, 0.05, 2.3);
  const coverMat = std("cover");
  const lc = new THREE.Mesh(coverGeo, coverMat);
  lc.position.set(-0.84, -0.06, 0);
  lc.rotation.z = left.rotation.z;
  const rc = new THREE.Mesh(coverGeo, coverMat);
  rc.position.set(0.84, -0.06, 0);
  rc.rotation.z = right.rotation.z;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.3, 8), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.y = -0.08;
  book.add(left, right, lc, rc, spine);

  // tiny kingdom on the pages
  const grass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 1.8), std("grass"));
  grass.position.set(0.8, 0.14, 0);
  grass.rotation.z = right.rotation.z;
  book.add(grass);
  const treeGeo = new THREE.ConeGeometry(0.09, 0.28, 6);
  const treeMat = std("tree");
  const treeSpots = [
    [-1.1, 0.35], [-0.6, -0.6], [-1.2, -0.5], [0.4, 0.7], [1.3, -0.7], [0.5, -0.75], [-0.4, 0.8]
  ];
  for (const [x, z] of treeSpots) {
    const t = new THREE.Mesh(treeGeo, treeMat);
    const onRight = x > 0;
    t.position.set(x, (onRight ? 0.3 : 0.2) + Math.abs(x) * 0.12, z);
    book.add(t);
  }
  const wallMat = std("wall");
  const roofMat = new THREE.MeshStandardMaterial({color: ACCENT, roughness: 0.7, flatShading: true});
  const towerGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.42, 8);
  const roofGeo = new THREE.ConeGeometry(0.13, 0.22, 8);
  [[0.75, 0.1], [1.05, -0.15], [0.7, -0.3]].forEach(([x, z], i) => {
    const h = i === 0 ? 1.3 : 1;
    const tower = new THREE.Mesh(towerGeo, wallMat);
    tower.scale.y = h;
    tower.position.set(x, 0.38 + 0.1 * h, z);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(x, 0.38 + 0.21 * h * 2 + 0.05, z);
    book.add(tower, roof);
  });
  const keep = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.3), wallMat);
  keep.position.set(0.88, 0.36, -0.08);
  book.add(keep);

  book.rotation.x = 0.35;
  book.rotation.y = -0.5;
  root.add(book);

  // --- Rocks ---------------------------------------------------------------
  const rockMat = std("rock");
  const rocks = [];
  const rockCount = isMobile ? 4 : 6;
  for (let i = 0; i < rockCount; i++) {
    const r = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.15, 0.45), 0), rockMat);
    const a = (i / rockCount) * Math.PI * 2 + rand(-0.3, 0.3);
    const rad = rand(4, 6);
    r.position.set(Math.cos(a) * rad, rand(-2, 2), Math.sin(a) * rad * 0.5 - 4.5);
    r.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    root.add(r);
    rocks.push(r);
    addFloat(r, {spin: 0.05});
  }

  // --- Clouds --------------------------------------------------------------
  const cloudMat = std("cloud", {transparent: true, opacity: 0.85});
  const cloudSpots = isMobile
    ? [[-2.2, 2.4, -3], [2.4, -3.2, -4]]
    : [[-4.6, 2.6, -3], [4.8, 2.4, -4], [-3.6, -2.6, -2], [1.2, 3.2, -5]];
  const sphereGeo = new THREE.SphereGeometry(1, 8, 6);
  for (const [x, y, z] of cloudSpots) {
    const g = new THREE.Group();
    [[0, 0, 0.5], [0.45, -0.05, 0.38], [-0.42, -0.08, 0.32]].forEach(([dx, dy, s]) => {
      const m = new THREE.Mesh(sphereGeo, cloudMat);
      m.position.set(dx, dy, 0);
      m.scale.setScalar(s);
      g.add(m);
    });
    g.position.set(x, y, z);
    root.add(g);
    addFloat(g, {amp: 0.1});
  }

  const knot = null;

  // --- Particles -----------------------------------------------------------
  const pCount = isMobile ? 90 : 220;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = rand(-12, 12);
    pPos[i * 3 + 1] = rand(-7, 7);
    pPos[i * 3 + 2] = rand(-12, 2);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: pal0.particle,
    size: 0.035,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  themed.push({mat: pMat, key: "particle"});
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // --- Signature: monogram sparkle + crescent --------------------------------
  const sparkle = new THREE.Group();
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape(0.35, 0.08), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
      curveSegments: 10
    }),
    new THREE.MeshStandardMaterial({
      color: ACCENT,
      emissive: ACCENT,
      emissiveIntensity: 1.2,
      roughness: 0.4
    })
  );
  star.geometry.center();
  const crescentPivot = new THREE.Group();
  // A true crescent (two offset circles), like the one in her logo.
  // Outer circle r=0.62 at (0,0), inner r=0.56 at (-0.2,0); they meet at
  // (-0.277, +-0.555), i.e. 116.5 deg on the outer and 97.9 deg on the inner circle.
  const d2r = THREE.MathUtils.degToRad;
  const crescentShape = new THREE.Shape();
  crescentShape.absarc(0, 0, 0.62, d2r(116.5), d2r(-116.5), true);
  crescentShape.absarc(-0.2, 0, 0.56, d2r(-97.9), d2r(97.9), false);
  const crescent = new THREE.Mesh(
    new THREE.ExtrudeGeometry(crescentShape, {depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 48}),
    new THREE.MeshStandardMaterial({color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.6})
  );
  crescentPivot.add(crescent);
  const glow = new THREE.PointLight(ACCENT, 2, 6);
  sparkle.add(star, crescentPivot, glow);
  root.add(sparkle);

  // --- Design-theory icons -----------------------------------------------------
  const tMats = {
    tile: std("tile", {roughness: 0.45, metalness: 0.08, flatShading: false}),
    ink: std("ink", {roughness: 0.6, flatShading: false}),
    soft: std("soft", {roughness: 0.7, flatShading: false}),
    dominant: std("dominant", {roughness: 0.7, flatShading: false}),
    secondary: std("secondary", {roughness: 0.6, flatShading: false}),
    accent: new THREE.MeshStandardMaterial({color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.55, roughness: 0.4})
  };
  // Tiles sit close to the camera: no fog tint; ink and soft strokes glow a
  // little so they read as ink, not grey, whatever the key light does.
  for (const m of Object.values(tMats)) m.fog = false;
  for (const k of ["ink", "soft"]) tMats[k].emissiveIntensity = 0.35;
  tMats.accent.userData.faint = new THREE.MeshBasicMaterial({color: ACCENT, transparent: true, opacity: 0.35});
  const theoryGroup = new THREE.Group();
  scene.add(theoryGroup);
  const theoryItems = theories.map((th, i) => {
    const g = buildTheory(th.id, tMats);
    theoryGroup.add(g);
    let label = null;
    if (labelsEl) {
      label = document.createElement("div");
      label.className = "theory-label";
      label.innerHTML = `<span class="theory-label__name">${th.short}</span><span class="theory-label__go">${th.projectTitle} ↗</span>`;
      labelsEl.appendChild(label);
    }
    return {th, g, label, phase: i * 1.3, hover: 0, base: 1};
  });

  // Anchored objects ease toward a target position derived from the DOM.
  const anchors = new Map(); // obj -> {target, amp, period, phase}
  const anchor = (obj, amp, period, phase = Math.random() * 6) =>
    anchors.set(obj, {target: obj.position.clone(), amp, period, phase});
  anchor(book, 0.12, 8);
  anchor(sparkle, 0.1, 6);
  theoryItems.forEach((it) => anchor(it.g, 0.05, 7, it.phase));

  // Unproject a screen pixel onto the plane z = zPlane using the rest camera.
  const restCam = camera.clone();
  const toWorld = (px, py, zPlane = -1) => {
    restCam.aspect = vw() / vh();
    restCam.position.set(0, 0.6, 9);
    restCam.lookAt(0, 0, 0);
    restCam.updateProjectionMatrix();
    restCam.updateMatrixWorld();
    const v = new THREE.Vector3((px / vw()) * 2 - 1, -(py / vh()) * 2 + 1, 0.5).unproject(restCam);
    const dirV = v.sub(restCam.position).normalize();
    const t = (zPlane - restCam.position.z) / dirV.z;
    return restCam.position.clone().add(dirV.multiplyScalar(t));
  };
  const unitsPerPx = () => (2 * 10 * Math.tan(THREE.MathUtils.degToRad(22.5))) / vh();

  // Header and side-nav heights, read only on resize (not on every scroll
  // frame, which would force a layout each time).
  let chrome = null;
  let remeasure = false;
  const measureChrome = () => {
    const header = document.querySelector(".header");
    const nav = document.querySelector(".sidenav");
    chrome = {headerH: header ? header.offsetHeight : 190, navH: nav ? nav.offsetHeight : 240};
    remeasure = false;
  };
  let theoriesOn = false;
  let tilesPossible = false;
  // --- Layout per viewport (re-run on resize and scroll) -----------------------
  const layout = () => {
    const w = vw();
    const h = vh();
    const set = (obj, p) => anchors.get(obj).target.copy(p);
    book.visible = sparkle.visible = true;
    root.visible = true;
    theoriesOn = false;
    tilesPossible = false;
    const bp = window.innerWidth; // matches the CSS media queries
    if (bp < 768) {
      root.visible = false; // no free space beside the content: show nothing
      book.scale.setScalar(0.9);
      set(book, new THREE.Vector3(0, -2.2, -2));
      set(sparkle, new THREE.Vector3(0, -0.6, -2));
    } else if (bp <= 1024) {
      root.visible = false;
      book.scale.setScalar(0.9);
      set(book, new THREE.Vector3(2.6, -1.2, -1));
      set(sparkle, new THREE.Vector3(2.6, 0.4, -1));
    } else {
      // Free space = the column under the sticky side nav (plus the left
      // gutter), and the right gutter on very wide screens.
      const gx = Math.max((w - 1320) / 2, 0);
      if (!chrome || remeasure) measureChrome();
      const {headerH, navH} = chrome;
      const navBottom = Math.max(20 + navH, 20 + headerH + 16 + navH - window.scrollY);
      const colL = Math.max(8, gx - 40);
      const colR = gx + 20 + 232;
      const colW = colR - colL;
      const colC = (colL + colR) / 2;
      const top = navBottom + 18;
      const bottom = h - 10;
      // Keep the scene off the footer line once it scrolls into view.
      const foot = document.querySelector(".footer");
      const footTop = foot ? foot.getBoundingClientRect().top : Infinity;
      const floor = Math.min(bottom, footTop - 14);
      const upp = unitsPerPx();
      const wideRight = gx >= 170;

      // theories: try arrangements in order of preference and keep the first
      // that leaves tiles big enough to read. Theories win over the kingdom.
      const sizeOf = (r) => Math.min((r.x1 - r.x0) / r.cols - 16, (r.y1 - r.y0) / r.rows - 30, 110);
      const regionFor = (t) => {
        const avail = bottom - t;
        const options = wideRight
          ? [{cols: 1, rows: 6, x0: w - gx + 10, x1: w - 10, y0: 30, y1: Math.min(h - 20, floor), kingdom: true, min: 46}]
          : [
              {cols: 2, rows: 3, x0: colL, x1: colR, y0: t, y1: t + avail * 0.62, kingdom: true, min: 60},
              {cols: 3, rows: 2, x0: colL, x1: colR, y0: t, y1: t + avail * 0.58, kingdom: true, min: 56},
              {cols: 3, rows: 2, x0: colL, x1: colR, y0: t, y1: floor, kingdom: false, min: 46}
            ];
        return options.find((r) => sizeOf(r) >= r.min) || null;
      };
      const tileRegion = regionFor(top);
      // Can the tiles appear at all on this screen (once the nav is stuck)?
      // Drives the "spot them in the background" hint on the About page.
      tilesPossible = !!(tileRegion || regionFor(20 + navH + 18));
      document.documentElement.classList.toggle("theory-tiles", tilesPossible);
      const cellW = tileRegion ? (tileRegion.x1 - tileRegion.x0) / tileRegion.cols : 0;
      const cellH = tileRegion ? (tileRegion.y1 - tileRegion.y0) / tileRegion.rows : 0;
      const tilePx = tileRegion ? sizeOf(tileRegion) : 0;
      if (labelsEl && tileRegion) labelsEl.style.setProperty("--cell", `${Math.max(64, cellW - 6)}px`);
      if (tileRegion) {
        theoriesOn = true;
        const s = (tilePx * upp) / 1.16;
        theoryItems.forEach((it, i) => {
          const c = i % tileRegion.cols;
          const r = Math.floor(i / tileRegion.cols);
          const px = tileRegion.x0 + cellW * (c + 0.5);
          const py = tileRegion.y0 + cellH * r + (cellH - 22) / 2;
          it.base = s;
          set(it.g, toWorld(px, py, -1));
        });
      }

      // kingdom + sparkle at the bottom of the left column, or tucked behind
      // the panel when the theory tiles need the whole column.
      if (theoriesOn && !tileRegion.kingdom) {
        book.scale.setScalar(0.9);
        // Never park the kingdom behind the glass panel (it smears): hide it.
        book.visible = sparkle.visible = false;
        theoryGroup.visible = true;
        if (labelsEl) labelsEl.hidden = false;
        return;
      }
      const kTop = theoriesOn && !wideRight ? tileRegion.y1 : top;
      // the model hangs below its anchor: keep a size-relative gap over the
      // footer, and shrink the kingdom into what is left (never into tiles)
      const kFloor = Math.min(bottom, footTop - 14 - colW * 0.2);
      const kH = Math.max(kFloor - kTop, 90);
      const bookPx = Math.min(colW * 0.92, kH * 1.25);
      const bookScale = (bookPx * upp) / 3.6;
      book.scale.setScalar(Math.min(0.9, bookScale));
      set(book, toWorld(colC, kFloor - Math.min(kH * 0.38, bookPx * 0.32), -1));
      const sp = toWorld(colC + bookPx * 0.18, kFloor - Math.min(kH * 0.78, bookPx * 0.78), -1);
      // too cramped under the tiles for the floating crescent: let the book stand alone
      if (theoriesOn && kH < 170) sparkle.visible = false;
      set(sparkle, sp);
      sparkle.scale.setScalar(Math.min(1, bookScale / 0.75));
    }
    theoryGroup.visible = theoriesOn;
    if (labelsEl) labelsEl.hidden = !theoriesOn;
    if (bp <= 1024) document.documentElement.classList.remove("theory-tiles");
  };
  layout();
  for (const [obj, a] of anchors) obj.position.copy(a.target);

  // --- State -----------------------------------------------------------------
  const state = {
    theme,
    paused,
    pointer: new THREE.Vector2(),
    eased: new THREE.Vector2(),
    scroll: 0,
    twinkleAt: -1,
    nextTwinkle: 3,
    raf: 0,
    clock: new THREE.Clock(),
    settleFrames: 0,
    visible: true,
    hovered: null
  };

  const targetColors = () => PALETTE[state.theme];

  // Palette colours parsed once, so the per-frame theme fade allocates nothing.
  const COLORS = {};
  for (const [name, pal] of Object.entries(PALETTE)) {
    COLORS[name] = {};
    for (const [k, v] of Object.entries(pal)) if (typeof v === "string") COLORS[name][k] = new THREE.Color(v);
  }
  const lerpTheme = (k) => {
    const p = targetColors();
    const c = COLORS[state.theme];
    let moving = false;
    for (const {mat, key} of themed) {
      if (!mat.color.equals(c[key])) {
        mat.color.lerp(c[key], k);
        moving = true;
      }
    }
    scene.background.lerp(c.bg, k);
    scene.fog.color.copy(scene.background);
    hemi.color.lerp(c.hemiSky, k);
    hemi.groundColor.lerp(c.hemiGround, k);
    hemi.intensity += (p.hemiI - hemi.intensity) * k;
    for (const k of ["ink", "soft"]) tMats[k].emissive.copy(tMats[k].color);
    dir.intensity += (p.dirI - dir.intensity) * k;
    return moving;
  };

  const twinkle = () => {
    state.twinkleAt = state.clock.getElapsedTime();
    if (state.paused) startSettle(40);
  };

  const animate = () => {
    state.raf = requestAnimationFrame(animate);
    const dt = Math.min(state.clock.getDelta(), 0.05);
    const t = state.clock.getElapsedTime();
    const live = !state.paused && state.visible;

    lerpTheme(live ? 0.08 : 0.25);

    if (live) {
      for (const f of floaters) {
        f.obj.position.y = f.baseY + Math.sin((t / f.period) * Math.PI * 2 + f.phase) * f.amp;
        if (f.spin) {
          f.obj.rotation.x += f.spin * dt;
          f.obj.rotation.y += f.spin * dt;
        }
      }
      book.rotation.z = Math.sin((t / 10) * Math.PI * 2) * THREE.MathUtils.degToRad(2);
      if (knot) knot.rotation.y += 0.1 * dt;
      crescentPivot.rotation.z = Math.sin((t / 9) * Math.PI * 2) * THREE.MathUtils.degToRad(4);
      particles.rotation.y += 0.01 * dt;

      state.eased.lerp(state.pointer, 1 - Math.exp(-dt * 3));
      if (t > state.nextTwinkle) {
        state.twinkleAt = t;
        state.nextTwinkle = t + rand(6, 11);
      }
    }

    // twinkle (also allowed when paused, from a click)
    const since = t - state.twinkleAt;
    if (state.twinkleAt >= 0 && since < 0.6) {
      const k = since / 0.6;
      const s = k < 0.5 ? 1 + 0.35 * easeOutBack(k * 2) : 1.35 - 0.35 * ((k - 0.5) * 2);
      star.scale.setScalar(s);
      star.rotation.z = (Math.PI / 4) * easeOutBack(Math.min(1, k * 1.2));
      glow.intensity = 2 + 3 * Math.sin(k * Math.PI);
    } else {
      star.scale.setScalar(1);
      glow.intensity = 2;
    }

    // anchored objects (kingdom, sparkle, theory tiles) ease to their slots
    // Frame-rate independent easing (same feel at 60 and 120 Hz).
    const ease = live ? 1 - Math.exp(-dt * 6) : 1;
    for (const [obj, a] of anchors) {
      const bob = live ? Math.sin((t / a.period) * Math.PI * 2 + a.phase) * a.amp : 0;
      obj.position.x += (a.target.x - obj.position.x) * ease;
      obj.position.y += (a.target.y + bob - obj.position.y) * ease;
      obj.position.z += (a.target.z - obj.position.z) * ease;
    }

    // theory tiles: gentle 3D rock, pop + face the viewer on hover
    for (const it of theoryItems) {
      const on = state.hovered === it.th.id;
      it.hover += ((on ? 1 : 0) - it.hover) * (live ? 1 - Math.exp(-dt * 12) : 1);
      const idleY = live ? Math.sin(t * 0.55 + it.phase) * 0.1 : 0.08;
      const idleX = live ? Math.sin(t * 0.4 + it.phase) * 0.04 : -0.03;
      it.g.rotation.y = idleY * (1 - it.hover);
      it.g.rotation.x = idleX * (1 - it.hover);
      it.g.scale.setScalar(it.base * (1 + 0.1 * it.hover));
    }

    camera.position.y = 0.6;
    target.set(state.eased.x * 0.12, state.eased.y * 0.08, 0);
    camera.lookAt(target);

    // HTML labels under each tile
    if (labelsEl && theoriesOn) {
      const v = labelVec;
      for (const it of theoryItems) {
        v.set(it.g.position.x, it.g.position.y - 0.62 * it.g.scale.x, it.g.position.z).project(camera);
        const x = (v.x * 0.5 + 0.5) * vw();
        const y = (-v.y * 0.5 + 0.5) * vh();
        it.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
        it.label.classList.toggle("is-hover", state.hovered === it.th.id);
      }
    }

    renderer.render(scene, camera);

    if (!live) {
      state.settleFrames -= 1;
      if (state.settleFrames <= 0) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    }
  };

  function startSettle(frames = 30) {
    state.settleFrames = Math.max(state.settleFrames, frames);
    if (!state.raf) {
      state.clock.getDelta();
      state.raf = requestAnimationFrame(animate);
    }
  }

  // --- Events ----------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const overUi = (target) =>
    target && target.closest && target.closest(".card, a, button, input, textarea, label, [role=dialog], .palette, .lightbox, .sheet");
  const pick = (e) => {
    const ndc = new THREE.Vector2((e.clientX / vw()) * 2 - 1, -((e.clientY / vh()) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);
    return raycaster;
  };
  const theoryAt = (e) => {
    if (!theoriesOn || overUi(e.target)) return null;
    const hit = pick(e).intersectObject(theoryGroup, true)[0];
    return hit ? hit.object.userData.theory || null : null;
  };

  const onPointer = (e) => {
    state.pointer.set((e.clientX / vw()) * 2 - 1, -((e.clientY / vh()) * 2 - 1));
    const id = theoryAt(e);
    if (id !== state.hovered) {
      state.hovered = id;
      document.documentElement.classList.toggle("theory-hover", Boolean(id));
      if (state.paused) startSettle(20);
    }
  };
  let scrollRaf = 0;
  const onScroll = () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      layout();
      if (state.paused) {
        for (const [obj, a] of anchors) obj.position.copy(a.target);
        startSettle(2);
      }
    });
  };
  const onClick = (e) => {
    if (overUi(e.target)) return;
    const id = theoryAt(e);
    if (id) {
      const th = theories.find((x) => x.id === id);
      state.hovered = null;
      document.documentElement.classList.remove("theory-hover");
      onSelect(th.project);
      return;
    }
    if (pick(e).intersectObject(sparkle, true).length) twinkle();
  };
  let resizeT;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      camera.aspect = vw() / vh();
      camera.updateProjectionMatrix();
      renderer.setSize(vw(), vh(), false);
      remeasure = true;
      layout();
      startSettle(2);
    }, 80);
  };
  const onVisibility = () => {
    state.visible = !document.hidden;
    if (state.visible && !state.paused) startLoop();
  };

  window.addEventListener("pointermove", onPointer, {passive: true});
  window.addEventListener("scroll", onScroll, {passive: true});
  window.addEventListener("click", onClick);
  const ro = new ResizeObserver(onResize);
  ro.observe(canvas);
  for (const el of document.querySelectorAll(".header, .sidenav")) ro.observe(el);
  // If the GPU drops the context, stop and fall back to the CSS gradient.
  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    disposed = true;
    canvas.classList.remove("is-ready");
    if (labelsEl) labelsEl.hidden = true;
    document.documentElement.classList.remove("theory-tiles");
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", onVisibility);

  function startLoop() {
    if (!state.raf) {
      state.clock.getDelta();
      state.raf = requestAnimationFrame(animate);
    }
  }

  // Compile shaders off the critical path (parallel where the driver allows)
  // before the first frame, so start-up never blocks a click for ~100 ms.
  let disposed = false;
  const begin = () => {
    if (disposed) return;
    if (state.paused) startSettle(2);
    else startLoop();
  };
  (renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve()).then(begin, begin);

  return {
    setTheme(next) {
      state.theme = next;
      startSettle(40);
    },
    setPaused(next) {
      state.paused = next;
      if (next) startSettle(2);
      else startLoop();
    },
    dispose() {
      document.documentElement.classList.remove("theory-tiles");
      disposed = true;
      cancelAnimationFrame(state.raf);
      cancelAnimationFrame(scrollRaf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      ro.disconnect();
      clearTimeout(resizeT);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.classList.remove("theory-hover");
      theoryItems.forEach((it) => it.label?.remove());
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
