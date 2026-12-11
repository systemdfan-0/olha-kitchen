import * as THREE from './vendor/three.module.min.js';

const stage = document.querySelector('.stage3d');
const frame = stage?.querySelector('.stage3d__frame');
const canvas = stage?.querySelector('canvas');
const pauseBtn = document.getElementById('pause');
if (!stage || !frame || !canvas) throw new Error('scene: stage not found');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (error) {
  stage.classList.add('is-fallback');
  throw error;
}

frame.style.background = "url('img/kitchen-still.jpg') center / cover no-repeat";
let fallenBack = false;
renderer.debug.onShaderError = () => {
  if (fallenBack) return;
  fallenBack = true;
  stage.classList.add('is-fallback');
};
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#efe7d9');
scene.fog = new THREE.Fog('#efe7d9', 11, 21);

const camera = new THREE.PerspectiveCamera(32, 2, 0.1, 60);
const target = new THREE.Vector3(0, 1.05, -0.25);

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduced = REDUCED.matches;

/* ---------------------------------------------------------------- textures */
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function woodTexture() {
  const [c, x] = makeCanvas(1024, 1024);
  const base = ['#bb946d', '#c49b75', '#b58c64', '#c09a73', '#b8916c', '#c7a17b'];
  const plank = 1024 / 6;
  for (let i = 0; i < 6; i++) {
    x.fillStyle = base[i];
    x.fillRect(i * plank, 0, plank + 1, 1024);
    for (let g = 0; g < 30; g++) {
      const gx = i * plank + 8 + Math.random() * (plank - 16);
      x.strokeStyle = `rgba(88,54,28,${0.03 + Math.random() * 0.055})`;
      x.lineWidth = 0.6 + Math.random() * 1.7;
      x.beginPath();
      x.moveTo(gx, 0);
      for (let y = 0; y <= 1024; y += 56) x.lineTo(gx + Math.sin(y / 80 + g) * 4.5, y);
      x.stroke();
    }
    x.fillStyle = 'rgba(60,38,20,.16)';
    x.fillRect(i * plank, 0, 1.5, 1024);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function stoneTexture() {
  const [c, x] = makeCanvas(1024, 1024);
  x.fillStyle = '#f3eee4';
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = `rgba(${158 + Math.random() * 32},${147 + Math.random() * 26},${128 + Math.random() * 26},${0.16 + Math.random() * 0.24})`;
    x.lineWidth = 1 + Math.random() * 5.5;
    x.beginPath();
    let px = Math.random() * 1024, py = -20;
    x.moveTo(px, py);
    while (py < 1044) {
      px += (Math.random() - 0.5) * 95;
      py += 55 + Math.random() * 90;
      x.quadraticCurveTo(px + (Math.random() - 0.5) * 70, py - 45, px, py);
    }
    x.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const r = 50 + Math.random() * 160;
    const g = x.createRadialGradient(Math.random() * 1024, Math.random() * 1024, 0, Math.random() * 1024, Math.random() * 1024, r);
    g.addColorStop(0, 'rgba(198,184,160,.10)');
    g.addColorStop(1, 'rgba(198,184,160,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function viewTexture() {
  const [c, x] = makeCanvas(640, 800);
  const sky = x.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#b7cdd0');
  sky.addColorStop(0.48, '#e9ddc7');
  sky.addColorStop(1, '#7f8f64');
  x.fillStyle = sky;
  x.fillRect(0, 0, 640, 800);
  const sun = x.createRadialGradient(410, 180, 0, 410, 180, 190);
  sun.addColorStop(0, 'rgba(255,246,222,.38)');
  sun.addColorStop(1, 'rgba(255,246,222,0)');
  x.fillStyle = sun;
  x.fillRect(0, 0, 640, 800);
  for (let i = 0; i < 26; i++) {
    const cx = Math.random() * 640, cy = 330 + Math.random() * 430, r = 60 + Math.random() * 140;
    x.fillStyle = `rgba(${45 + Math.random() * 28},${62 + Math.random() * 28},${34 + Math.random() * 20},${0.34 + Math.random() * 0.3})`;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wallTexture() {
  const [c, x] = makeCanvas(512, 512);
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#eee2d1');
  g.addColorStop(0.55, '#e7dac7');
  g.addColorStop(1, '#dcccb6');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    x.fillStyle = `rgba(${120 + Math.random() * 60},${105 + Math.random() * 50},${85 + Math.random() * 40},${0.02 + Math.random() * 0.03})`;
    x.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function rugTexture() {
  const [c, x] = makeCanvas(1024, 1024);
  x.fillStyle = '#bfb49c';
  x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6000; i++) {
    x.fillStyle = `rgba(${150 + Math.random() * 70},${135 + Math.random() * 60},${110 + Math.random() * 50},${0.04 + Math.random() * 0.05})`;
    x.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }
  x.strokeStyle = 'rgba(86,76,62,.42)';
  x.lineWidth = 5;
  x.strokeRect(34, 34, 956, 956);
  x.lineWidth = 1.5;
  x.strokeRect(58, 58, 908, 908);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function shadowTexture() {
  const [c, x] = makeCanvas(256, 256);
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(20,14,8,.55)');
  g.addColorStop(0.55, 'rgba(20,14,8,.24)');
  g.addColorStop(1, 'rgba(20,14,8,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function glowTexture() {
  const [c, x] = makeCanvas(256, 256);
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,232,190,.9)');
  g.addColorStop(0.35, 'rgba(255,214,158,.35)');
  g.addColorStop(1, 'rgba(255,214,158,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

const woodTex = woodTexture();
const stoneTex = stoneTexture();
const viewTex = viewTexture();
const rugTex = rugTexture();
const shadowTex = shadowTexture();
const wallTex = wallTexture();
const glowTex = glowTexture();

/* ---------------------------------------------------------------- materials */
const M = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...options });

const matWall = M('#f4ecdf', { map: wallTex, roughness: 0.97 });
const matWallSide = M('#dccdba', { roughness: 0.97 });
const matFloor = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.012, color: '#dcc4a9', roughness: 0.74 });
const matCarcass = M('#5b4a39', { roughness: 0.8 });
const matFacade = M('#b5814e', { roughness: 0.6 });
const matTop = new THREE.MeshStandardMaterial({ map: stoneTex, bumpMap: stoneTex, bumpScale: 0.008, color: '#e7dcc9', roughness: 0.3, metalness: 0.02 });
const matBrass = M('#b1834a', { roughness: 0.26, metalness: 0.92 });
const matBlack = M('#23211d', { roughness: 0.3, metalness: 0.25 });
const matCeramic = M('#d9c9b2', { roughness: 0.7 });
const matCeramicDark = M('#a8754e', { roughness: 0.66 });
const matLinen = M('#ddd1bd', { roughness: 1 });
const matLeaf = M('#5a6a49', { roughness: 0.82 });
const matBranch = M('#6b5438', { roughness: 0.9 });
const matShade = M('#383027', { roughness: 0.58, side: THREE.DoubleSide });
const matGlow = new THREE.MeshBasicMaterial({ color: '#ffd9a2' });
const matDarkGlass = M('#171512', { roughness: 0.18, metalness: 0.35 });
const matRug = new THREE.MeshStandardMaterial({ map: rugTex, bumpMap: rugTex, bumpScale: 0.01, roughness: 1 });

const FACADES = { oak: '#b5814e', walnut: '#6d4a33', sage: '#8b9a7d', clay: '#bd7a5b', linen: '#d8cdbb' };
const TOPS = { marble: '#e7dcc9', travertine: '#d8c3a3', terrazzo: '#cfc7b7', oak: '#b98756' };

/* ---------------------------------------------------------------- helpers */
const cast = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };

function box(w, h, d, material, x, y, z, { shadow = true, parent = scene } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  if (shadow) cast(mesh); else mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cyl(rt, rb, h, material, x, y, z, { shadow = true, parent = scene, segments = 28 } = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
  mesh.position.set(x, y, z);
  if (shadow) cast(mesh); else mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function plane(w, h, material, x, y, z, rx = -Math.PI / 2, parent = scene) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.rotation.x = rx;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function contact(w, d, x, z, opacity = 0.32, y = 0.004) {
  const material = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

/* a shaker front: four rails over a recessed centre panel */
function doorFront(x, y, z, w, h, { rail = 0.055 } = {}) {
  const d = 0.02;
  box(w - 0.11, h - 0.11, 0.012, matFacade, x, y, z - 0.007, { shadow: false });
  box(rail, h, d, matFacade, x - w / 2 + rail / 2, y, z);
  box(rail, h, d, matFacade, x + w / 2 - rail / 2, y, z);
  box(w - rail * 2, rail, d, matFacade, x, y + h / 2 - rail / 2, z);
  box(w - rail * 2, rail, d, matFacade, x, y - h / 2 + rail / 2, z);
}

/* ---------------------------------------------------------------- environment */
{
  const env = new THREE.Scene();
  env.background = new THREE.Color('#efe7d9');
  const addPanel = (w, h, color, x, y, z, rx, ry) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    env.add(mesh);
  };
  addPanel(7, 4.5, '#fff2d8', -4.6, 2.2, 0, 0, Math.PI / 2);
  addPanel(9, 9, '#f7eedd', 0, 4.6, 0, Math.PI / 2, 0);
  addPanel(9, 9, '#9c7148', 0, -1.8, 0, -Math.PI / 2, 0);
  addPanel(7, 4.5, '#e6d1b1', 4.8, 1.6, 0, 0, -Math.PI / 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.04).texture;
  scene.environmentIntensity = 0.32;
  pmrem.dispose();
}

/* ---------------------------------------------------------------- room */
box(11, 0.12, 11, matFloor, 0, -0.06, 0.6, { shadow: false });
box(10.6, 3.5, 0.14, matWall, 0, 1.74, -2.56, { shadow: false });
box(0.14, 3.5, 7.4, matWallSide, -4.9, 1.74, 0.6, { shadow: false });
box(10.6, 0.12, 0.04, M('#d6c6b0'), 0, 0.06, -2.48, { shadow: false });
box(0.04, 0.12, 7.4, M('#d6c6b0'), -4.82, 0.06, 0.6, { shadow: false });

/* the window: a view, a frame, a sheer curtain */
const winX = -3.35, winY = 1.72, winZ = -2.5;
const winW = 1.72, winH = 1.92;
const matFrame = M('#3d372f', { roughness: 0.48, metalness: 0.15 });
const view = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: viewTex, toneMapped: false }));
view.position.set(winX, winY, winZ - 0.015);
scene.add(view);
box(winW + 0.16, 0.11, 0.14, matFrame, winX, winY + winH / 2 + 0.05, winZ + 0.03, { shadow: false });
box(winW + 0.16, 0.11, 0.14, matFrame, winX, winY - winH / 2 - 0.05, winZ + 0.03, { shadow: false });
box(0.09, winH + 0.22, 0.14, matFrame, winX - winW / 2 - 0.045, winY, winZ + 0.03, { shadow: false });
box(0.09, winH + 0.22, 0.14, matFrame, winX + winW / 2 + 0.045, winY, winZ + 0.03, { shadow: false });
box(0.04, winH, 0.05, matFrame, winX, winY, winZ + 0.06, { shadow: false });
box(winW, 0.04, 0.05, matFrame, winX, winY - 0.16, winZ + 0.06, { shadow: false });
box(winW + 0.24, 0.08, 0.26, matTop, winX, winY - winH / 2 - 0.14, winZ + 0.08, { shadow: false });

const curtain = new THREE.Mesh(
  new THREE.PlaneGeometry(winW + 0.34, winH + 0.24),
  new THREE.MeshStandardMaterial({ color: '#f8f0e1', roughness: 1, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
);
curtain.position.set(winX, winY - 0.03, winZ + 0.17);
scene.add(curtain);

/* window bench */
{
  box(1.7, 0.1, 0.44, matFacade, -3.3, 0.4, -2.02);
  box(0.08, 0.38, 0.4, matCarcass, -4.05, 0.19, -2.02);
  box(0.08, 0.38, 0.4, matCarcass, -2.55, 0.19, -2.02);
  box(1.66, 0.09, 0.42, matLinen, -3.3, 0.5, -2.02);
  box(0.34, 0.04, 0.24, matCeramicDark, -3.72, 0.565, -2.02);
  box(0.3, 0.035, 0.22, matLinen, -3.72, 0.6, -2.02);
  const throwMat = M('#8b9a7d', { roughness: 1 });
  box(0.55, 0.05, 0.38, throwMat, -2.92, 0.575, -2.02);
  box(0.02, 0.3, 0.38, throwMat, -2.65, 0.42, -2.02);
  cyl(0.06, 0.07, 0.12, matCeramic, -3.05, 0.62, -2.02);
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 7, 5), matLeaf);
    leaf.scale.set(1.4, 0.32, 0.8);
    leaf.position.set(-3.05 + (Math.random() - 0.5) * 0.1, 0.72 + Math.random() * 0.08, -2.02 + (Math.random() - 0.5) * 0.1);
    leaf.castShadow = true;
    scene.add(leaf);
  }
  contact(2.0, 0.75, -3.3, -2.02, 0.32);
}

/* ---------------------------------------------------------------- base run */
const runZ = -2.2;
box(4.25, 0.1, 0.55, M('#3a3027'), 0.45, 0.05, runZ - 0.02, { shadow: false });
box(4.25, 0.86, 0.6, matCarcass, 0.45, 0.45, runZ);
box(4.42, 0.05, 0.7, matTop, 0.45, 0.928, runZ + 0.06);
box(4.42, 0.62, 0.02, matTop, 0.45, 1.25, -2.48);
contact(4.9, 1.0, 0.45, runZ + 0.02, 0.25);

const doorZ = runZ + 0.305;

/* base modules: doors, drawers, an oven */
doorFront(-1.14, 0.47, doorZ, 0.98, 0.8);
cyl(0.009, 0.009, 0.2, matBrass, -1.51, 0.5, doorZ + 0.02);

for (let d = 0; d < 3; d++) {
  const y = 0.16 + d * 0.26;
  doorFront(-0.14, y, doorZ, 0.98, 0.238, { rail: 0.045 });
  cyl(0.008, 0.008, 0.14, matBrass, -0.14, y + 0.015, doorZ + 0.02).rotation.z = Math.PI / 2;
}

doorFront(0.86, 0.47, doorZ, 0.98, 0.8);
cyl(0.009, 0.009, 0.2, matBrass, 0.49, 0.5, doorZ + 0.02);

/* built-in oven under the cooktop */
box(0.9, 0.6, 0.03, matBlack, 1.86, 0.52, doorZ + 0.005);
box(0.82, 0.5, 0.012, matDarkGlass, 1.86, 0.52, doorZ + 0.022, { shadow: false });
box(0.7, 0.025, 0.025, matBrass, 1.86, 0.77, doorZ + 0.045);
box(0.08, 0.012, 0.012, matBrass, 1.86, 0.2, doorZ + 0.04, { shadow: false });
box(0.86, 0.02, 0.46, matBlack, 1.86, 0.958, runZ + 0.08, { shadow: false });
for (const [x, z, r] of [[1.7, runZ + 0.02, 0.085], [2.02, runZ + 0.14, 0.07]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 32), new THREE.MeshStandardMaterial({ color: '#4a4640', roughness: 0.4, metalness: 0.4 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.97, z);
  scene.add(ring);
}

/* upper cabinets and slatted back */
box(1.36, 0.72, 0.34, matCarcass, -0.98, 2.1, -2.33);
doorFront(-1.31, 2.1, -2.15, 0.66, 0.7);
doorFront(-0.65, 2.1, -2.15, 0.66, 0.7);
cyl(0.008, 0.008, 0.17, matBrass, -0.99, 2.1, -2.13);

box(1.36, 0.72, 0.34, matCarcass, 1.98, 2.1, -2.33);
doorFront(1.65, 2.1, -2.15, 0.66, 0.7);
doorFront(2.31, 2.1, -2.15, 0.66, 0.7);
cyl(0.008, 0.008, 0.17, matBrass, 1.99, 2.1, -2.13);

box(1.58, 0.78, 0.02, M('#4a3c2d'), 0.47, 2.02, -2.5, { shadow: false });
for (let i = 0; i < 19; i++) {
  box(0.038, 0.7, 0.025, matFacade, -0.24 + i * 0.078, 2.02, -2.47, { shadow: false });
}

/* open shelf and its objects */
box(1.5, 0.04, 0.3, matFacade, 0.47, 1.98, -2.34);
box(0.02, 0.1, 0.26, matBrass, -0.24, 1.92, -2.35, { shadow: false });
box(0.02, 0.1, 0.26, matBrass, 1.18, 1.92, -2.35, { shadow: false });
cyl(0.05, 0.05, 0.16, matCeramic, 0.15, 2.08, -2.36);
cyl(0.04, 0.04, 0.12, matCeramicDark, 0.36, 2.06, -2.36);
box(0.16, 0.2, 0.1, matCeramic, 0.64, 2.1, -2.36);
box(0.13, 0.17, 0.09, matLinen, 0.82, 2.085, -2.36);
cyl(0.035, 0.045, 0.14, matCeramicDark, 1.02, 2.07, -2.36);

/* tall pantry */
box(0.66, 2.34, 0.6, matCarcass, 3.03, 1.17, runZ);
doorFront(2.87, 1.55, doorZ, 0.3, 1.5, { rail: 0.045 });
doorFront(3.19, 1.55, doorZ, 0.3, 1.5, { rail: 0.045 });
cyl(0.008, 0.008, 0.24, matBrass, 3.02, 1.38, doorZ + 0.02);

/* sink and tap */
box(0.56, 0.02, 0.4, matBlack, -0.62, 0.955, runZ + 0.1, { shadow: false });
cyl(0.022, 0.026, 0.34, matBrass, -0.62, 1.13, -2.38);
const spout = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.017, 12, 28, Math.PI), matBrass);
spout.position.set(-0.62, 1.3, -2.38);
spout.rotation.y = Math.PI / 2;
spout.rotation.z = Math.PI;
cast(spout);
scene.add(spout);
cyl(0.012, 0.012, 0.08, matBrass, -0.62, 1.3, -2.26).rotation.x = Math.PI / 2;

/* countertop objects: board, crock, bowl, pot */
box(0.42, 0.022, 0.28, matFacade, 0.05, 0.965, runZ + 0.08);
cyl(0.07, 0.075, 0.17, matCeramic, 0.45, 1.04, -2.34);
for (let i = 0; i < 3; i++) cyl(0.006, 0.006, 0.2, matBranch, 0.43 + i * 0.02, 1.21, -2.34, { shadow: false });
cyl(0.16, 0.16, 0.05, matCeramicDark, -1.3, 0.975, runZ + 0.08);
const pot = cyl(0.13, 0.14, 0.17, M('#3b3a36', { roughness: 0.5 }), 1.72, 1.06, runZ + 0.06);
cyl(0.135, 0.135, 0.02, matBlack, 1.72, 1.15, runZ + 0.06);
cyl(0.018, 0.018, 0.04, matBrass, 1.72, 1.18, runZ + 0.06);
box(0.02, 0.02, 0.09, matBrass, 1.57, 1.08, runZ + 0.06);
box(0.02, 0.02, 0.09, matBrass, 1.87, 1.08, runZ + 0.06);

/* ---------------------------------------------------------------- island */
const islandX = 0.1, islandZ = 0.55;
contact(3.6, 1.7, islandX, islandZ, 0.4, 0.018);
box(2.5, 0.86, 0.95, matCarcass, islandX, 0.45, islandZ);
box(2.72, 0.05, 1.17, matTop, islandX, 0.928, islandZ);
box(0.05, 0.9, 1.17, matTop, islandX - 1.31, 0.45, islandZ);
box(0.05, 0.9, 1.17, matTop, islandX + 1.31, 0.45, islandZ);

const islandFrontZ = islandZ + 0.485;
for (let i = 0; i < 3; i++) {
  doorFront(islandX - 0.82 + i * 0.82, 0.47, islandFrontZ, 0.78, 0.78, { rail: 0.05 });
  cyl(0.008, 0.008, 0.18, matBrass, islandX - 0.82 + i * 0.82, 0.5, islandFrontZ + 0.022);
}
box(2.36, 0.78, 0.02, matFacade, islandX, 0.47, islandZ - 0.485);

/* island objects */
cyl(0.18, 0.18, 0.055, matCeramicDark, -0.26, 0.982, islandZ + 0.12);
cyl(0.15, 0.15, 0.015, matBlack, -0.26, 1.008, islandZ + 0.12, { shadow: false });
for (const [dx, dz, r, color] of [[-0.06, -0.02, 0.045, '#d68a45'], [0.03, 0.04, 0.04, '#c9a94f'], [0.08, -0.03, 0.042, '#8a9a6a'], [-0.02, 0.06, 0.038, '#b86a3f'], [0.01, -0.06, 0.036, '#d8a35f']]) {
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), M(color, { roughness: 0.55 }));
  fruit.position.set(-0.26 + dx, 1.02 + r * 0.4, islandZ + 0.12 + dz);
  fruit.castShadow = true;
  scene.add(fruit);
}
box(0.5, 0.025, 0.32, matFacade, 0.42, 0.965, islandZ + 0.08);
box(0.86, 0.008, 0.32, matLinen, -0.22, 0.958, islandZ + 0.14, { shadow: false });

/* vase with branches and leaves */
cyl(0.075, 0.09, 0.26, matCeramic, 0.98, 1.08, islandZ - 0.12);
for (let i = 0; i < 5; i++) {
  const bx = 0.98 + (Math.random() - 0.5) * 0.1;
  const branch = cyl(0.004, 0.006, 0.58, matBranch, bx, 1.47, islandZ - 0.12 + (Math.random() - 0.5) * 0.1, { shadow: false });
  branch.rotation.z = (Math.random() - 0.5) * 0.32;
  branch.rotation.x = (Math.random() - 0.5) * 0.22;
  for (let l = 0; l < 3; l++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), matLeaf);
    leaf.scale.set(1.5, 0.32, 0.85);
    leaf.position.set(bx + (Math.random() - 0.5) * 0.14, 1.26 + Math.random() * 0.46, islandZ - 0.12 + (Math.random() - 0.5) * 0.14);
    leaf.rotation.set(Math.random(), Math.random(), Math.random());
    leaf.castShadow = true;
    scene.add(leaf);
  }
}

/* books */
box(0.3, 0.035, 0.22, matLinen, -1.0, 0.972, islandZ + 0.24);
box(0.27, 0.03, 0.2, matCeramicDark, -1.0, 1.005, islandZ + 0.24);

/* rug */
{
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.0), matRug);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(islandX, 0.014, islandZ + 0.12);
  rug.receiveShadow = true;
  scene.add(rug);
}

/* stools */
for (const sx of [-0.62, 0.82]) {
  const sz = islandZ + 0.94;
  contact(0.75, 0.75, sx, sz, 0.3, 0.016);
  const seat = cyl(0.2, 0.2, 0.06, matFacade, sx, 0.66, sz);
  seat.castShadow = true;
  cyl(0.19, 0.19, 0.02, matLinen, sx, 0.7, sz);
  for (const [dx, dz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) {
    const leg = cyl(0.014, 0.016, 0.64, matBrass, sx + dx, 0.32, sz + dz);
    leg.rotation.z = dx * 0.16;
    leg.rotation.x = -dz * 0.16;
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.011, 8, 28), matBrass);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(sx, 0.25, sz);
  scene.add(ring);
}

/* pendants */
for (const px of [-0.62, 0.82]) {
  cyl(0.004, 0.004, 1.1, matBlack, px, 2.78, islandZ, { shadow: false });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.2, 0.22, 32, 1, true), matShade);
  shade.position.set(px, 2.16, islandZ);
  shade.castShadow = true;
  scene.add(shade);
  cyl(0.05, 0.05, 0.02, matBlack, px, 2.27, islandZ, { shadow: false });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.175, 28), matGlow);
  glow.rotation.x = Math.PI / 2;
  glow.position.set(px, 2.05, islandZ);
  scene.add(glow);
  const lamp = new THREE.PointLight('#ffcf9a', 4.2, 4.0, 2);
  lamp.position.set(px, 2.05, islandZ);
  scene.add(lamp);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffcf9a', transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(px, 2.07, islandZ);
  halo.scale.set(1.5, 1.5, 1);
  scene.add(halo);
}

/* dried branches in a floor vase, right of the pantry */
{
  contact(0.9, 0.9, 3.95, -1.86, 0.3, 0.016);
  cyl(0.2, 0.16, 0.5, matCeramic, 3.95, 0.25, -1.86);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const branch = cyl(0.006, 0.009, 1.15 + (i % 3) * 0.18, matBranch, 3.95, 1.0, -1.86);
    branch.rotation.z = Math.cos(a) * 0.16;
    branch.rotation.x = Math.sin(a) * 0.16;
    for (let l = 0; l < 3; l++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.035, 7, 5), matLeaf);
      leaf.scale.set(1.6, 0.28, 0.7);
      leaf.position.set(3.95 + Math.cos(a) * (0.12 + l * 0.06), 1.42 + l * 0.1, -1.86 + Math.sin(a) * (0.12 + l * 0.06));
      leaf.rotation.set(Math.random(), Math.random(), Math.random());
      leaf.castShadow = true;
      scene.add(leaf);
    }
  }
}

/* ---------------------------------------------------------------- light *//* ---------------------------------------------------------------- light */
scene.add(new THREE.HemisphereLight('#fff5e4', '#8a6a4a', 0.24));

const sun = new THREE.DirectionalLight('#ffe4c0', 2.8);
sun.position.set(-4.2, 4.8, 3.4);
sun.target.position.set(0.3, 0.8, -0.8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -6;
sun.shadow.camera.right = 6;
sun.shadow.camera.top = 5;
sun.shadow.camera.bottom = -3;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 16;
sun.shadow.bias = -0.00045;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 4;
scene.add(sun, sun.target);

const fill = new THREE.DirectionalLight('#fff1e2', 0.42);
fill.position.set(5, 2.8, 4.5);
scene.add(fill);

const windowLight = new THREE.PointLight('#ffd7a2', 5.5, 8, 2);
windowLight.position.set(-3.3, 2.15, -2.0);
scene.add(windowLight);

/* ---------------------------------------------------------------- camera + controls */
const ASPECT = () => {
  const rect = stage.getBoundingClientRect();
  return Math.max(0.2, rect.width / Math.max(1, rect.height));
};

let radius = 5.75;
let baseYaw = 0.17;
let yaw = baseYaw;
let pitch = 0.17;
let yawTarget = yaw;
let pitchTarget = pitch;
let dragging = false;
let paused = reduced;
let lastX = 0;
let lastY = 0;
let lastTouch = -10;
let visible = true;
let interaction = 0;
let elapsed = 0;
let intro = reduced ? 1 : 0;

function fit() {
  const aspect = ASPECT();
  const phone = aspect < 1.5;
  if (phone) {
    target.set(0.18, 1.0, 0.18);
    radius = 5.5 * Math.pow(1.5 / Math.max(0.8, aspect), 0.18);
    baseYaw = 0.44;
  } else {
    target.set(0, 1.0, -0.18);
    radius = 5.75 * (aspect < 1.9 ? Math.pow(1.9 / aspect, 0.2) : 1);
    baseYaw = 0.17;
  }
  if (interaction === 0) { yawTarget = baseYaw; pitchTarget = 0.17; }
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}

function resize() {
  const rect = stage.getBoundingClientRect();
  renderer.setSize(Math.max(1, Math.round(rect.width)), Math.max(1, Math.round(rect.height)), false);
  fit();
}

const ro = new ResizeObserver(resize);
ro.observe(stage);
resize();

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function pointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  dragging = true;
  interaction++;
  lastX = event.clientX;
  lastY = event.clientY;
  frame.setPointerCapture?.(event.pointerId);
  frame.style.cursor = 'grabbing';
}

function pointerMove(event) {
  if (!dragging) return;
  const dx = event.clientX - lastX;
  const dy = event.clientY - lastY;
  lastX = event.clientX;
  lastY = event.clientY;
  yawTarget = clamp(yawTarget - dx * 0.006, baseYaw - 0.66, baseYaw + 0.66);
  pitchTarget = clamp(pitchTarget + dy * 0.0035, -0.02, 0.46);
  lastTouch = elapsed;
}

function pointerUp(event) {
  dragging = false;
  frame.style.cursor = 'grab';
  frame.releasePointerCapture?.(event.pointerId);
}

frame.addEventListener('pointerdown', pointerDown);
frame.addEventListener('pointermove', pointerMove);
frame.addEventListener('pointerup', pointerUp);
frame.addEventListener('pointercancel', pointerUp);
frame.addEventListener('pointerleave', (event) => { if (dragging) pointerUp(event); });

frame.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 0.12 : 0.05;
  if (event.key === 'ArrowLeft') { yawTarget = clamp(yawTarget + step, baseYaw - 0.66, baseYaw + 0.66); event.preventDefault(); }
  if (event.key === 'ArrowRight') { yawTarget = clamp(yawTarget - step, baseYaw - 0.66, baseYaw + 0.66); event.preventDefault(); }
  if (event.key === 'ArrowUp') { pitchTarget = clamp(pitchTarget + step * 0.5, -0.02, 0.46); event.preventDefault(); }
  if (event.key === 'ArrowDown') { pitchTarget = clamp(pitchTarget - step * 0.5, -0.02, 0.46); event.preventDefault(); }
  lastTouch = elapsed;
});

/* ---------------------------------------------------------------- swatches */
const facadeName = document.getElementById('facade-name');
const topName = document.getElementById('top-name');
const FACADE_NAMES = { oak: 'Дуб, масло', walnut: 'Орех', sage: 'Шалфей', clay: 'Глина', linen: 'Лён' };
const TOP_NAMES = { marble: 'Мрамор', travertine: 'Травертин', terrazzo: 'Терраццо', oak: 'Дуб' };

let facadeFrom = new THREE.Color(matFacade.color);
let facadeTo = facadeFrom.clone();
let facadeK = 1;
let topFrom = new THREE.Color(matTop.color);
let topTo = topFrom.clone();
let topK = 1;

function pick(button, group) {
  group.forEach((b) => {
    const on = b === button;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

document.querySelectorAll('[data-facade]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.facade;
    facadeFrom.copy(matFacade.color);
    facadeTo.set(FACADES[key]);
    facadeK = 0;
    facadeName.textContent = FACADE_NAMES[key];
    facadeName.classList.remove('is-swap'); void facadeName.offsetWidth; facadeName.classList.add('is-swap');
    pick(button, [...document.querySelectorAll('[data-facade]')]);
    lastTouch = elapsed;
    if (paused) renderFrame();
  });
});

document.querySelectorAll('[data-top]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.top;
    topFrom.copy(matTop.color);
    topTo.set(TOPS[key]);
    topK = 0;
    matTop.map = key === 'oak' ? woodTex : stoneTex;
    matTop.bumpMap = key === 'oak' ? woodTex : stoneTex;
    matTop.needsUpdate = true;
    topName.textContent = TOP_NAMES[key];
    topName.classList.remove('is-swap'); void topName.offsetWidth; topName.classList.add('is-swap');
    pick(button, [...document.querySelectorAll('[data-top]')]);
    lastTouch = elapsed;
    if (paused) renderFrame();
  });
});

/* ---------------------------------------------------------------- pause */
function syncPause() {
  if (!pauseBtn) return;
  pauseBtn.setAttribute('aria-pressed', String(paused));
  pauseBtn.setAttribute('aria-label', paused ? 'Запустить вращение камеры' : 'Остановить вращение камеры');
}
if (pauseBtn) {
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    syncPause();
    lastTouch = elapsed;
  });
}
syncPause();

REDUCED.addEventListener?.('change', (event) => {
  reduced = event.matches;
  if (reduced) { paused = true; intro = 1; }
  syncPause();
});

/* ---------------------------------------------------------------- render */
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const clock = new THREE.Clock();

function renderFrame() {
  if (fallenBack) return;
  const k = easeOut(Math.min(1, intro));
  const camRadius = radius * (1 + (1 - k) * 0.2);
  const camYaw = yaw + (1 - k) * 0.12;
  const camPitch = pitch + (1 - k) * 0.035;
  const cy = Math.cos(camPitch);
  camera.position.set(
    target.x + camRadius * Math.sin(camYaw) * cy,
    target.y + camRadius * Math.sin(camPitch),
    target.z + camRadius * Math.cos(camYaw) * cy
  );
  camera.lookAt(target);
  renderer.render(scene, camera);
}

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clock.getDelta());
  elapsed += dt;

  if (fallenBack || !visible || document.hidden) return;

  if (intro < 1) intro = Math.min(1, intro + dt / 1.8);

  if (!dragging) {
    if (!paused && elapsed - lastTouch > 2.6 && !reduced) {
      yawTarget = baseYaw + Math.sin(elapsed * 0.2) * 0.032;
      pitchTarget += (0.17 - pitchTarget) * Math.min(1, dt * 0.8);
    }
    yaw += (yawTarget - yaw) * Math.min(1, dt * 5.5);
    pitch += (pitchTarget - pitch) * Math.min(1, dt * 5.5);
  } else {
    yaw += (yawTarget - yaw) * Math.min(1, dt * 12);
    pitch += (pitchTarget - pitch) * Math.min(1, dt * 12);
  }

  if (facadeK < 1) {
    facadeK = Math.min(1, facadeK + dt / 0.34);
    matFacade.color.copy(facadeFrom).lerp(facadeTo, easeOut(facadeK));
  }
  if (topK < 1) {
    topK = Math.min(1, topK + dt / 0.34);
    matTop.color.copy(topFrom).lerp(topTo, easeOut(topK));
  }

  renderFrame();
  if (!stage.classList.contains('is-live')) stage.classList.add('is-live');
}

const io = new IntersectionObserver((entries) => {
  visible = entries.some((entry) => entry.isIntersecting);
}, { threshold: 0.01 });
io.observe(stage);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) paused = true; else if (!reduced) paused = false;
  syncPause();
});

renderFrame();
stage.classList.add('is-live');
loop();
