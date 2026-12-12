// "Paper Kingdom Sky": a low-poly storybook kingdom floating behind the UI,
// with the SL monogram sparkle + crescent as the signature detail.
// Framework-free so it can be lazy-loaded as its own chunk.
import * as THREE from "three";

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
    particle: "#e0182d"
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
    hemiI: 0.9,
    dirI: 1.1,
    particle: "#c8102a"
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

export function createScene(canvas, {theme = "dark", paused = false} = {}) {
  const isMobile = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: false,
    powerPreference: "low-power"
  });
  renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pal0 = PALETTE[theme];
  scene.background = new THREE.Color(pal0.bg);
  scene.fog = new THREE.Fog(pal0.bg, 8, 22);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.6, 9);
  const target = new THREE.Vector3();

  // Lights
  const hemi = new THREE.HemisphereLight(pal0.hemiSky, pal0.hemiGround, pal0.hemiI);
  const dir = new THREE.DirectionalLight("#fff4e6", pal0.dirI);
  dir.position.set(5, 6, 4);
  scene.add(hemi, dir);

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
    r.position.set(Math.cos(a) * rad, rand(-2, 2), Math.sin(a) * rad * 0.5 - 2);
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

  // --- Wireframe torus knot (UI/web nod) -----------------------------------
  let knot = null;
  if (!isMobile) {
    knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.9, 0.04, 64, 8),
      new THREE.MeshBasicMaterial({color: ACCENT, wireframe: true, transparent: true, opacity: 0.25})
    );
    knot.position.set(-3.5, 1.8, -4);
    root.add(knot);
    addFloat(knot, {amp: 0.15});
  }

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
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.03, 8, 48, 4.2),
    new THREE.MeshStandardMaterial({color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.6})
  );
  crescentPivot.add(crescent);
  const glow = new THREE.PointLight(ACCENT, 2, 6);
  sparkle.add(star, crescentPivot, glow);
  root.add(sparkle);

  // --- Layout per viewport ---------------------------------------------------
  const layout = () => {
    const w = window.innerWidth;
    const mobile = w < 768;
    if (mobile) {
      book.scale.setScalar(0.9);
      book.position.set(0, -2.2, -2);
      sparkle.position.set(0, -0.6, -2);
    } else if (w <= 1024) {
      book.scale.setScalar(0.9);
      book.position.set(2.6, -1.2, -1);
      sparkle.position.set(2.6, 0.4, -1);
    } else {
      // Anchor the kingdom in the open column under the sticky side nav
      // (shell max 1320px, 20px padding, 232px nav) so it isn't hidden
      // behind the blurred main panel.
      const halfH = 10 * Math.tan(THREE.MathUtils.degToRad(22.5));
      const halfW = halfH * (w / window.innerHeight);
      const navCenter = Math.max((w - 1320) / 2, 0) + 20 + 116;
      const x = (navCenter / w) * 2 - 1;
      const colW = ((232 / w) * 2) * halfW;
      book.scale.setScalar(Math.min(0.9, colW / 3.4));
      book.position.set(x * halfW, -halfH * 0.68, -1);
      sparkle.position.set(x * halfW, -halfH * 0.4, -1);
    }
    for (const f of floaters) {
      if (f.obj === book || f.obj === sparkle) f.baseY = f.obj.position.y;
    }
  };
  layout();
  addFloat(book, {amp: 0.12, period: 8});
  addFloat(sparkle, {amp: 0.1, period: 6});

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
    visible: true
  };

  const targetColors = () => PALETTE[state.theme];

  const lerpTheme = (k) => {
    const p = targetColors();
    let moving = false;
    for (const {mat, key} of themed) {
      const c = new THREE.Color(p[key]);
      if (!mat.color.equals(c)) {
        mat.color.lerp(c, k);
        moving = true;
      }
    }
    const bg = new THREE.Color(p.bg);
    scene.background.lerp(bg, k);
    scene.fog.color.copy(scene.background);
    hemi.color.lerp(new THREE.Color(p.hemiSky), k);
    hemi.groundColor.lerp(new THREE.Color(p.hemiGround), k);
    hemi.intensity += (p.hemiI - hemi.intensity) * k;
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
      crescentPivot.rotation.z += 0.4 * dt;
      particles.rotation.y += 0.01 * dt;

      state.eased.lerp(state.pointer, 0.05);
      if (t > state.nextTwinkle) {
        state.twinkleAt = t;
        state.nextTwinkle = t + 7;
      }
    }

    // twinkle (also allowed when paused, from a click)
    const since = t - state.twinkleAt;
    if (state.twinkleAt >= 0 && since < 0.6) {
      const k = since / 0.6;
      const s = k < 0.5 ? 1 + 0.35 * easeOutBack(k * 2) : 1.35 - 0.35 * ((k - 0.5) * 2);
      star.scale.setScalar(s);
      star.rotation.z = (Math.PI / 2) * easeOutBack(Math.min(1, k * 1.2));
      glow.intensity = 2 + 3 * Math.sin(k * Math.PI);
    } else {
      star.scale.setScalar(1);
      glow.intensity = 2;
    }

    camera.position.y = 0.6 - state.scroll * 1.0;
    root.rotation.y = state.scroll * 0.3;
    target.set(state.eased.x * 0.35, state.eased.y * 0.2, 0);
    camera.lookAt(target);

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
  const onPointer = (e) => {
    state.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
  };
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    state.scroll = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    if (state.paused) startSettle(2);
  };
  const raycaster = new THREE.Raycaster();
  const onClick = (e) => {
    if (e.target.closest && e.target.closest(".card, a, button, input, textarea, [role=dialog]")) return;
    const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObject(sparkle, true).length) twinkle();
  };
  let resizeT;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      layout();
      startSettle(2);
    }, 150);
  };
  const onVisibility = () => {
    state.visible = !document.hidden;
    if (state.visible && !state.paused) startLoop();
  };

  window.addEventListener("pointermove", onPointer, {passive: true});
  window.addEventListener("scroll", onScroll, {passive: true});
  window.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);

  function startLoop() {
    if (!state.raf) {
      state.clock.getDelta();
      state.raf = requestAnimationFrame(animate);
    }
  }

  if (paused) startSettle(2);
  else startLoop();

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
      cancelAnimationFrame(state.raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      renderer.dispose();
    }
  };
}
