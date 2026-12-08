// LiberPay Salary Card in Three.js: rounded geometry with a bevel, satin black finish with
// the OFFICIAL card art as texture (public/img/card-front.png / card-back.png — never redrawn),
// a silver studio reflection that sweeps the surface and a thin thread of blue light on the edge.
// The canvas is transparent and sits on top of the DOM "LASTRO"; a shadow plane casts the
// card's shadow onto the letters.
//
//   const card = await createCard({ canvas, stage });
//   card.state = { cx, cy, len, rx, ry, rz, env, shadow, tilt }  // stage px and radians; read every frame
import { sitePath } from '../paths.js';
import * as THREE from 'three';

const W = 8.56; // 85.6 × 54 mm card (1 unit = 1 cm)
const H = 5.4;
const R = 0.34;
const DEPTH = 0.05;
const BEVEL = 0.022;

const TEX_W = 2048;
const TEX_H = Math.round((TEX_W * H) / W);

export async function createCard({ canvas, stage, reduced = false }) {
  const [frontImg, backImg] = await Promise.all([loadImage(FRONT_URL), loadImage(BACK_URL)]);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 100);
  camera.position.set(0, 0, 30);

  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = 1;

  // Hard light that draws the streak of shine on the metal and casts the shadow
  const key = new THREE.DirectionalLight(0xffffff, 0.6);
  key.position.set(-6, 9, 14);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 10;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
  scene.add(key);

  // Point light near the card: with the anisotropic brushing it becomes the streak of shine that runs across the metal
  const streak = new THREE.PointLight(0xffffff, 75, 0, 2);
  streak.position.set(-2, 3, 6);
  scene.add(streak);

  // The shadow falls on an invisible plane behind the card (on top of the DOM letters)
  const catcher = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.55 }),
  );
  catcher.position.z = -2.2;
  catcher.receiveShadow = true;
  scene.add(catcher);

  const card = new THREE.Group();
  const mesh = new THREE.Mesh(cardGeometry(), cardMaterials(renderer, frontImg, backImg));
  mesh.castShadow = true;
  card.add(mesh);
  scene.add(card);

  const api = {
    state: { cx: 0, cy: 0, len: 300, rx: 0, ry: 0, rz: 0, env: 0, shadow: 1, tilt: 1, light: 1 },
    size: { w: 1, h: 1 },
    render,
    resize,
    /** Snapshot of the card's front, for the no-motion mode */
    snapshot,
    streak,
  };

  // Tilt from the cursor, with inertia
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  if (!reduced && matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    api.size = { w, h };
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const unitsPerPx = () => (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / api.size.h;

  let last = performance.now();
  let t = 0;
  function render(now = performance.now()) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    const s = api.state;
    const k = 1 - Math.exp(-dt * 3.2);
    pointer.cx += (pointer.x - pointer.cx) * k;
    pointer.cy += (pointer.y - pointer.cy) * k;

    const upp = unitsPerPx();
    const idle = reduced ? 0 : s.tilt;
    card.position.set(
      (s.cx - api.size.w / 2) * upp,
      -(s.cy - api.size.h / 2) * upp + Math.sin(t * 0.9) * 0.08 * idle,
      0,
    );
    card.scale.setScalar((s.len * upp) / W);
    card.rotation.set(
      s.rx + pointer.cy * 0.28 * s.tilt + Math.sin(t * 0.7) * 0.025 * idle,
      s.ry + pointer.cx * 0.36 * s.tilt,
      s.rz,
      'ZYX',
    );
    scene.environmentRotation.set(0, s.env + pointer.cx * 0.25 * s.tilt, 0);
    catcher.material.opacity = 0.55 * s.shadow;
    streak.intensity = 75 * s.light;
    key.intensity = 0.6 * Math.min(1, s.light);
    renderer.render(scene, camera);
  }

  function snapshot() {
    const prev = { ...api.state };
    Object.assign(api.state, { cx: api.size.w / 2, cy: api.size.h / 2, len: api.size.w * 0.9, rx: 0, ry: 0, rz: 0, shadow: 0, tilt: 0 });
    render();
    const url = canvas.toDataURL('image/png');
    Object.assign(api.state, prev);
    return url;
  }

  resize();
  return api;
}

/* ---------- geometry ---------- */

function cardGeometry() {
  const shape = new THREE.Shape();
  const x = -W / 2 + BEVEL, y = -H / 2 + BEVEL, w = W - 2 * BEVEL, h = H - 2 * BEVEL, r = R - BEVEL;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 2, // slightly rounded bevel
    curveSegments: 14,
  });
  geo.translate(0, 0, -DEPTH / 2);

  // Splits the caps into front (z > 0) and back, and rebuilds their UV from the card outline.
  // Back with a mirrored U so it reads correctly when the card flips.
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const caps = geo.groups.find((g) => g.materialIndex === 0);
  const sides = geo.groups.find((g) => g.materialIndex === 1);
  let frontStart = -1;
  for (let i = caps.start; i < caps.start + caps.count; i++) {
    const z = pos.getZ(i);
    const nx = (pos.getX(i) + W / 2) / W;
    const ny = (pos.getY(i) + H / 2) / H;
    if (z > 0) {
      if (frontStart < 0) frontStart = i - ((i - caps.start) % 3);
      uv.setXY(i, nx, ny);
    } else {
      uv.setXY(i, 1 - nx, ny);
    }
  }
  geo.clearGroups();
  // ExtrudeGeometry writes the whole bottom and then the top: two contiguous blocks
  geo.addGroup(caps.start, frontStart - caps.start, 1); // back
  geo.addGroup(frontStart, caps.start + caps.count - frontStart, 0); // front
  geo.addGroup(sides.start, sides.count, 2); // edge
  return geo;
}

/* ---------- materials ---------- */

const FRONT_URL = sitePath('img/card-front.png?v=e1d6ff8a');
const BACK_URL = sitePath('img/card-back.png?v=a504e3b2');

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function cardMaterials(renderer, frontImg, backImg) {
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const satin = satinRoughness();
  satin.anisotropy = aniso;

  const make = (img) => {
    const map = new THREE.Texture(img);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = aniso;
    map.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map,
      // the art keeps its own colors (white logo, silver chip, Mastercard) under any light
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.32,
      metalness: 0.45,
      roughness: 1,
      roughnessMap: satin,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
    });
  };

  const front = make(frontImg);
  const back = make(backImg);
  // edge: dark metal with a thread of LiberPay blue light
  const edge = new THREE.MeshPhysicalMaterial({
    color: 0x1a1c24, metalness: 0.9, roughness: 0.28,
    emissive: 0x393ce1, emissiveIntensity: 0.55,
  });
  return [front, back, edge];
}

// Satin finish: roughness around 0.34 with a very fine horizontal grain
function satinRoughness() {
  const c = document.createElement('canvas');
  c.width = TEX_W; c.height = TEX_H;
  const g = c.getContext('2d');
  g.fillStyle = 'rgb(86,86,86)';
  g.fillRect(0, 0, TEX_W, TEX_H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 5000; i++) {
    const y = rnd() * TEX_H;
    const x = rnd() * TEX_W - 200;
    const len = 200 + rnd() * 1400;
    const v = 86 + (rnd() - 0.5) * 30;
    g.strokeStyle = `rgba(${v},${v},${v},${0.2 + rnd() * 0.4})`;
    g.lineWidth = 0.6 + rnd() * 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (rnd() - 0.5) * 2); g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

/* ---------- studio environment ---------- */

// Dark room with strips of light: their reflection is what makes the white streak on the metal.
function studioEnvironment(renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x0c0c0d);
  const panel = (w, h, intensity, pos, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    env.add(m);
  };
  // wall behind the camera: the titanium's base tone
  panel(40, 30, 0.22, [0, 0, 22]);
  // long, narrow diagonal strip at the front-top: the main streak
  panel(1.1, 40, 26, [3, 4, 9], [0.2, -0.3, 0.7]);
  // large, soft light box on the right
  panel(10, 14, 0.8, [12, 2, 2], [0, -Math.PI / 2.3, 0]);
  // faint cool cutout on the left
  panel(6, 16, 0.4, [-12, 0, 4], [0, Math.PI / 2.4, 0]);
  // ceiling
  panel(20, 6, 0.25, [0, 12, 0], [Math.PI / 2, 0, 0]);
  // very dark floor with a strip of bounce light
  panel(18, 1.2, 1.2, [0, -10, 6], [-Math.PI / 2.5, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.02).texture;
  pmrem.dispose();
  return tex;
}
