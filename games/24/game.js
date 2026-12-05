/* Panda Panic — a tiny Minecraft-like with pineapple-throwing pandas.
   Uses global THREE (three.min.js). No modules, works from file:// */
(() => {
"use strict";

// ---------- world constants ----------
const SX = 64, SY = 48, SZ = 64;
const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, WOOD = 4, LEAF = 5, PLANK = 6;
// colors: [top, side, bottom]
const COLORS = {
  [GRASS]: [0x5cb450, 0x7d5a3a, 0x7d5a3a],
  [DIRT]:  [0x7d5a3a, 0x7d5a3a, 0x7d5a3a],
  [STONE]: [0x8a8a8a, 0x808080, 0x707070],
  [WOOD]:  [0x9a7b4f, 0x6e4f2d, 0x9a7b4f],
  [LEAF]:  [0x3e7d32, 0x3e7d32, 0x356b2b],
  [PLANK]: [0xb8945f, 0xb8945f, 0xb8945f],
};
const BREAK_TIME = { [GRASS]: .45, [DIRT]: .45, [STONE]: 1.6, [WOOD]: .9, [LEAF]: .12, [PLANK]: .7 };

const world = new Uint8Array(SX * SY * SZ);
const idx = (x, y, z) => x + SX * (z + SZ * y);
const inB = (x, y, z) => x >= 0 && x < SX && y >= 0 && y < SY && z >= 0 && z < SZ;
const getB = (x, y, z) => (inB(x, y, z) ? world[idx(x, y, z)] : (y < 0 || x < 0 || x >= SX || z < 0 || z >= SZ ? STONE : AIR));
const isSolid = (x, y, z) => getB(Math.floor(x), Math.floor(y), Math.floor(z)) !== AIR;

// ---------- generation ----------
function genWorld() {
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
    const h = Math.max(3, Math.min(SY - 12, Math.round(
      7 + 3 * Math.sin(x * 0.16) + 3 * Math.cos(z * 0.14) + 2.5 * Math.sin((x + z) * 0.07)
      + 1.5 * Math.sin(x * 0.41 + z * 0.31))));
    for (let y = 0; y <= h; y++) {
      let b = STONE;
      if (y === h) b = GRASS; else if (y >= h - 2) b = DIRT;
      world[idx(x, y, z)] = b;
    }
  }
  // trees
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 18; i++) {
    const x = 3 + Math.floor(rnd() * (SX - 6)), z = 3 + Math.floor(rnd() * (SZ - 6));
    let y = SY - 1; while (y > 0 && getB(x, y, z) === AIR) y--;
    if (getB(x, y, z) !== GRASS) continue;
    const th = 4 + Math.floor(rnd() * 2);
    for (let t = 1; t <= th; t++) world[idx(x, y + t, z)] = WOOD;
    const ty = y + th;
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 2; dy++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && dy > 0) continue;
      if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy) > 4) continue;
      const px = x + dx, py = ty + dy, pz = z + dz;
      if (inB(px, py, pz) && world[idx(px, py, pz)] === AIR) world[idx(px, py, pz)] = LEAF;
    }
  }
}
genWorld();

// ---------- three setup ----------
const canvas = document.getElementById("game");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 30, 90);
const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 300);
camera.rotation.order = "YXZ";
scene.add(camera);

scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const sun = new THREE.DirectionalLight(0xfff2d0, 0.9);
sun.position.set(40, 80, 25);
scene.add(sun);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

// ---------- terrain mesh (rebuilt on edits) ----------
let terrainMesh = null;
function buildTerrain() {
  const pos = [], col = [], ind = [];
  const c = new THREE.Color();
  const FACES = [
    // normal, corners (4), shade
    { n: [0, 1, 0], s: 1.0, v: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]] },
    { n: [0, -1, 0], s: 0.5, v: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]] },
    { n: [1, 0, 0], s: 0.8, v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { n: [-1, 0, 0], s: 0.8, v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { n: [0, 0, 1], s: 0.65, v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], s: 0.65, v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
  ];
  for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) {
    const b = world[idx(x, y, z)];
    if (b === AIR) continue;
    const vary = 0.9 + 0.18 * ((((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 1000) / 1000;
    for (const f of FACES) {
      const nx = x + f.n[0], ny = y + f.n[1], nz = z + f.n[2];
      if (inB(nx, ny, nz) && world[idx(nx, ny, nz)] !== AIR) continue;
      const ci = f.n[1] > 0 ? 0 : f.n[1] < 0 ? 2 : 1;
      c.setHex(COLORS[b][ci]);
      const s = f.s * vary;
      const base = pos.length / 3;
      for (const v of f.v) { pos.push(x + v[0], y + v[1], z + v[2]); col.push(c.r * s, c.g * s, c.b * s); }
      ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(ind);
  if (terrainMesh) { terrainMesh.geometry.dispose(); terrainMesh.geometry = g; }
  else {
    terrainMesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    scene.add(terrainMesh);
  }
}
buildTerrain();

// ---------- player ----------
const player = {
  pos: new THREE.Vector3(), vel: new THREE.Vector3(),
  yaw: 0, pitch: 0, onGround: false,
  hp: 100, lastHit: -99, dead: false,
  W: 0.3, H: 1.8, EYE: 1.62,
};
function surfaceY(x, z) { for (let y = SY - 1; y >= 0; y--) if (world[idx(Math.floor(x), y, Math.floor(z))] !== AIR) return y + 1; return 0; }
function spawnPlayer() {
  player.pos.set(SX / 2 + 0.5, surfaceY(SX / 2 + 0.5, SZ / 2 + 0.5) + 0.1, SZ / 2 + 0.5);
  player.vel.set(0, 0, 0); player.hp = 100; player.dead = false;
}
spawnPlayer();

function collide(px, py, pz) {
  // does AABB (feet at px,py,pz) overlap solid?
  const W = player.W;
  for (let x = Math.floor(px - W); x <= Math.floor(px + W); x++)
    for (let y = Math.floor(py); y <= Math.floor(py + player.H - 0.001); y++)
      for (let z = Math.floor(pz - W); z <= Math.floor(pz + W); z++)
        if (isSolid(x, y, z)) return true;
  return false;
}
function movePlayer(dt) {
  // horizontal from input
  const sp = 5.2;
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
  const fx = -sy, fz = -cy, rx = cy, rz = -sy;
  let wantX = 0, wantZ = 0;
  {
    const f = (input.f ? 1 : 0) - (input.b ? 1 : 0) - stick.y; // stick.y: down = forward
    const r = (input.r ? 1 : 0) - (input.l ? 1 : 0) + stick.x;
    const l2 = Math.hypot(f, r);
    const ff = l2 > 1 ? f / l2 : f, rr = l2 > 1 ? r / l2 : r;
    wantX = (fx * ff + rx * rr) * sp;
    wantZ = (fz * ff + rz * rr) * sp;
  }
  player.vel.x = wantX; player.vel.z = wantZ;
  player.vel.y -= 26 * dt;
  if (player.vel.y < -40) player.vel.y = -40;
  if (input.jump && player.onGround) { player.vel.y = 8.6; player.onGround = false; }

  // axis-separated collision
  let nx = player.pos.x + player.vel.x * dt;
  if (!collide(nx, player.pos.y, player.pos.z)) player.pos.x = nx; else player.vel.x = 0;
  let nz = player.pos.z + player.vel.z * dt;
  if (!collide(player.pos.x, player.pos.y, nz)) player.pos.z = nz; else player.vel.z = 0;
  let ny = player.pos.y + player.vel.y * dt;
  if (!collide(player.pos.x, ny, player.pos.z)) { player.pos.y = ny; player.onGround = false; }
  else {
    if (player.vel.y < 0) { player.onGround = true; player.pos.y = Math.floor(player.pos.y) + (collide(player.pos.x, Math.round(player.pos.y), player.pos.z) ? 1 : 0); }
    player.vel.y = 0;
  }
  if (player.pos.y < -10) hurtPlayer(100, "void");
  // clamp inside world
  player.pos.x = Math.min(SX - 0.31, Math.max(0.31, player.pos.x));
  player.pos.z = Math.min(SZ - 0.31, Math.max(0.31, player.pos.z));
}

// ---------- voxel raycast (Amanatides & Woo) ----------
function raycast(maxDist) {
  const o = new THREE.Vector3(player.pos.x, player.pos.y + player.EYE, player.pos.z);
  const d = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
  const stepX = Math.sign(d.x) || 1, stepY = Math.sign(d.y) || 1, stepZ = Math.sign(d.z) || 1;
  const tDX = Math.abs(1 / (d.x || 1e-9)), tDY = Math.abs(1 / (d.y || 1e-9)), tDZ = Math.abs(1 / (d.z || 1e-9));
  let tX = (d.x > 0 ? (x + 1 - o.x) : (o.x - x)) * tDX;
  let tY = (d.y > 0 ? (y + 1 - o.y) : (o.y - y)) * tDY;
  let tZ = (d.z > 0 ? (z + 1 - o.z) : (o.z - z)) * tDZ;
  let nx = 0, ny = 0, nz = 0, t = 0;
  while (t <= maxDist) {
    if (inB(x, y, z) && world[idx(x, y, z)] !== AIR) return { x, y, z, nx, ny, nz };
    if (tX < tY && tX < tZ) { x += stepX; t = tX; tX += tDX; nx = -stepX; ny = 0; nz = 0; }
    else if (tY < tZ) { y += stepY; t = tY; tY += tDY; nx = 0; ny = -stepY; nz = 0; }
    else { z += stepZ; t = tZ; tZ += tDZ; nx = 0; ny = 0; nz = -stepZ; }
  }
  return null;
}

// ---------- hand / tools ----------
const hand = new THREE.Group();
camera.add(hand);
function makeToolMesh(kind) {
  const g = new THREE.Group();
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  if (kind === "sword") {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.02), mat(0xcfd4da));
    blade.position.y = 0.32; g.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.02), mat(0xcfd4da));
    tip.position.y = 0.6; g.add(tip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.04), mat(0x8a6a3a));
    guard.position.y = 0.06; g.add(guard);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), mat(0x5c4023));
    grip.position.y = -0.04; g.add(grip);
  } else if (kind === "pick") {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), mat(0x7a5a30));
    g.add(grip);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.06), mat(0x9aa0a6));
    head.position.y = 0.24; g.add(head);
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.06), mat(0x9aa0a6));
    t1.position.set(0.16, 0.19, 0); g.add(t1);
    const t2 = t1.clone(); t2.position.x = -0.16; g.add(t2);
  } else {
    const c = { [GRASS]: 0x5cb450, [DIRT]: 0x7d5a3a, [STONE]: 0x8a8a8a, [PLANK]: 0xb8945f, [WOOD]: 0x6e4f2d }[kind];
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), mat(c || 0x7d5a3a));
    g.add(m);
  }
  g.rotation.set(0.4, -0.5, 0.3);
  return g;
}
let handItem = null;
function setHand(kind) {
  if (handItem) hand.remove(handItem);
  handItem = makeToolMesh(kind);
  handItem.scale.setScalar(0.62);
  hand.add(handItem);
}
let swingT = 0;
function swing() { swingT = 0.001; }
function updateHand(dt) {
  hand.position.set(0.42, -0.38, -0.65);
  if (swingT > 0) {
    swingT += dt * 4.5;
    const p = Math.min(swingT, 1);
    hand.rotation.x = -Math.sin(p * Math.PI) * 1.4;
    hand.rotation.z = 0.3 - Math.sin(p * Math.PI) * 0.5;
    if (swingT >= 1) { swingT = 0; hand.rotation.set(0, 0, 0); }
  }
}

// ---------- hotbar / inventory ----------
const SLOTS = [
  { id: "sword", icon: "🗡️", name: "Sword" },
  { id: "pick", icon: "⛏️", name: "Pickaxe" },
  { id: GRASS, icon: "🟩", name: "Grass" },
  { id: DIRT, icon: "🟫", name: "Dirt" },
  { id: STONE, icon: "🪨", name: "Stone" },
  { id: PLANK, icon: "🟧", name: "Planks" },
  { id: WOOD, icon: "🪵", name: "Wood" },
];
let selSlot = 0;
const hotbarEl = document.getElementById("hotbar");
SLOTS.forEach((s, i) => {
  const d = document.createElement("div");
  d.className = "slot" + (i === 0 ? " sel" : "");
  d.innerHTML = `<span class="num">${i + 1}</span>${s.icon}`;
  d.addEventListener("pointerdown", (e) => { e.stopPropagation(); selectSlot(i); });
  hotbarEl.appendChild(d);
});
function selectSlot(i) {
  selSlot = i;
  [...hotbarEl.children].forEach((c, j) => c.classList.toggle("sel", j === i));
  setHand(SLOTS[i].id);
  toast(SLOTS[i].name);
}
setHand("sword");

// ---------- particles ----------
const particles = [];
function burst(x, y, z, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09),
      new THREE.MeshBasicMaterial({ color }));
    m.position.set(x + (Math.random() - .5) * .6, y + (Math.random() - .5) * .6, z + (Math.random() - .5) * .6);
    scene.add(m);
    particles.push({ m, v: new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 5, (Math.random() - .5) * 4), t: 0.7 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.t -= dt; p.v.y -= 14 * dt;
    p.m.position.addScaledVector(p.v, dt);
    p.m.rotation.x += dt * 6; p.m.rotation.y += dt * 5;
    if (p.t <= 0) { scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); particles.splice(i, 1); }
  }
}

// ---------- target block highlight & breaking ----------
const hiBox = new THREE.Mesh(
  new THREE.BoxGeometry(1.002, 1.002, 1.002),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })
);
hiBox.visible = false; scene.add(hiBox);
let breakTarget = null, breakProg = 0;
const breakbar = document.getElementById("breakbar"), breakfill = document.getElementById("breakfill");

function tryBreak(dt) {
  const hit = raycast(6);
  if (!hit) { breakTarget = null; breakProg = 0; return; }
  const key = hit.x + "," + hit.y + "," + hit.z;
  if (breakTarget !== key) { breakTarget = key; breakProg = 0; }
  breakProg += dt;
  const b = world[idx(hit.x, hit.y, hit.z)];
  let time = BREAK_TIME[b] || 0.6;
  const tool = SLOTS[selSlot].id;
  if (tool === "pick") time *= (b === STONE ? 0.22 : 0.55);
  else if (tool === "sword") time *= 1.15;
  breakfill.style.width = Math.min(100, (breakProg / time) * 100) + "%";
  hiBox.material.opacity = 0.15 + 0.25 * (breakProg / time);
  if (breakProg >= time) {
    world[idx(hit.x, hit.y, hit.z)] = AIR;
    buildTerrain();
    burst(hit.x + .5, hit.y + .5, hit.z + .5, COLORS[b][0], 8);
    breakTarget = null; breakProg = 0; swing();
  }
}
function placeBlock() {
  const hit = raycast(6);
  if (!hit) return;
  const s = SLOTS[selSlot];
  if (typeof s.id !== "number") return; // tool, not a block
  const px = hit.x + hit.nx, py = hit.y + hit.ny, pz = hit.z + hit.nz;
  if (!inB(px, py, pz) || world[idx(px, py, pz)] !== AIR) return;
  // don't place inside the player
  const W = player.W;
  if (px + 1 > player.pos.x - W && px < player.pos.x + W &&
      py + 1 > player.pos.y && py < player.pos.y + player.H &&
      pz + 1 > player.pos.z - W && pz < player.pos.z + W) return;
  world[idx(px, py, pz)] = s.id;
  buildTerrain();
  swing();
}

// ---------- pandas & pineapples ----------
const pandas = [];
const MAXPANDAS = 6;
function makePandaMesh() {
  const g = new THREE.Group();
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const white = mat(0xf2f2f2), black = mat(0x1c1c1c);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.6), white);
  body.position.y = 0.65; g.add(body);
  const hip = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.3, 0.62), black);
  hip.position.y = 0.45; g.add(hip);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.55), white);
  head.position.set(0, 1.25, 0); g.add(head);
  const ear1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), black);
  ear1.position.set(-0.22, 1.55, 0); g.add(ear1);
  const ear2 = ear1.clone(); ear2.position.x = 0.22; g.add(ear2);
  const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.06), black);
  eye1.position.set(-0.15, 1.28, 0.28); g.add(eye1);
  const eye2 = eye1.clone(); eye2.position.x = 0.15; g.add(eye2);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), black);
  nose.position.set(0, 1.12, 0.29); g.add(nose);
  const legs = [];
  for (const [dx, dz] of [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.24), black);
    leg.position.set(dx, 0.2, dz);
    g.add(leg); legs.push(leg);
  }
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), black);
  arm1.position.set(-0.55, 0.75, 0.1); arm1.rotation.x = -0.8; g.add(arm1);
  const arm2 = arm1.clone(); arm2.position.x = 0.55; g.add(arm2);
  return { g, legs, arm1, arm2, head };
}
function makePineappleMesh() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshLambertMaterial({ color: 0xe8b83a }));
  body.scale.y = 1.25; g.add(body);
  const lm = new THREE.MeshLambertMaterial({ color: 0x3f8f2f });
  for (let i = 0; i < 3; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), lm);
    leaf.position.set((i - 1) * 0.05, 0.28, 0);
    leaf.rotation.z = (i - 1) * 0.4;
    g.add(leaf);
  }
  return g;
}
function spawnPanda(far) {
  const { g, legs, arm1, arm2, head } = makePandaMesh();
  let x, z, tries = 0;
  do {
    x = 4 + Math.random() * (SX - 8); z = 4 + Math.random() * (SZ - 8); tries++;
  } while (far && Math.hypot(x - player.pos.x, z - player.pos.z) < 14 && tries < 40);
  g.position.set(x, surfaceY(x, z), z);
  scene.add(g);
  pandas.push({
    g, legs, arm1, arm2, head, hp: 60, cool: 2 + Math.random() * 2,
    wanderT: 0, dir: Math.random() * Math.PI * 2, moving: false,
    vy: 0, dead: false, deadT: 0, hop: Math.random() * 10,
  });
}
for (let i = 0; i < MAXPANDAS; i++) spawnPanda(true);

const pineapples = [];
function throwPineapple(p) {
  const m = makePineappleMesh();
  const from = p.g.position.clone().add(new THREE.Vector3(0, 1.4, 0));
  const target = new THREE.Vector3(player.pos.x, player.pos.y + 0.9, player.pos.z);
  const dist = from.distanceTo(target);
  const speed = 10;
  const t = dist / speed;
  const v = target.clone().sub(from).divideScalar(t);
  v.y += 0.5 * 18 * t; // arc
  m.position.copy(from);
  scene.add(m);
  pineapples.push({ m, v, spin: Math.random() * 6 });
  p.arm1.rotation.x = -2.2; p.arm2.rotation.x = -2.2; // wind-up pose
}

function updatePandas(dt, time) {
  for (let i = pandas.length - 1; i >= 0; i--) {
    const p = pandas[i];
    if (p.dead) {
      p.deadT += dt;
      p.g.scale.multiplyScalar(0.92);
      p.g.position.y -= dt * 1.5;
      if (p.deadT > 0.7) { scene.remove(p.g); pandas.splice(i, 1); setTimeout(() => spawnPanda(true), 8000); }
      continue;
    }
    const pp = p.g.position;
    const dx = player.pos.x - pp.x, dz = player.pos.z - pp.z;
    const dist = Math.hypot(dx, dz);
    const dy = player.pos.y - pp.y;
    let wantMove = false, speed = 1.1;
    if (dist < 22 && dy > -6 && dy < 10 && !player.dead) {
      // aggro: close in, then lob pineapples
      if (dist > 6) { p.dir = Math.atan2(dx, dz); wantMove = true; speed = 2.6; }
      p.cool -= dt;
      if (dist < 16 && p.cool <= 0) {
        throwPineapple(p);
        p.cool = 1.6 + Math.random() * 1.2;
      }
      // face player
      p.g.rotation.y = p.dir;
    } else {
      p.wanderT -= dt;
      if (p.wanderT <= 0) {
        p.wanderT = 1.5 + Math.random() * 3;
        if (Math.random() < 0.5) { p.dir = Math.random() * Math.PI * 2; p.moving = Math.random() < 0.7; }
        else p.moving = false;
      }
      wantMove = p.moving;
      p.g.rotation.y = p.dir;
    }
    if (wantMove) {
      const nx = pp.x + Math.sin(p.dir) * speed * dt;
      const nz = pp.z + Math.cos(p.dir) * speed * dt;
      const ground = surfaceY(nx, nz);
      if (ground - pp.y <= 1.2) { // can step up
        pp.x = nx; pp.z = nz;
        pp.y += (ground - pp.y) * Math.min(1, dt * 10);
        p.hop += dt * speed * 4;
        for (const l of p.legs) l.rotation.x = Math.sin(p.hop) * 0.6;
        p.arm1.rotation.x = -0.8 + Math.sin(p.hop) * 0.3;
        p.arm2.rotation.x = -0.8 - Math.sin(p.hop) * 0.3;
      } else { p.dir += Math.PI * (0.5 + Math.random()); }
    }
    pp.x = Math.min(SX - 1, Math.max(1, pp.x));
    pp.z = Math.min(SZ - 1, Math.max(1, pp.z));
    // keep on surface when idle
    const gy = surfaceY(pp.x, pp.z);
    if (pp.y > gy + 0.05) pp.y -= dt * 6; else pp.y = gy;
  }
}

function updatePineapples(dt) {
  for (let i = pineapples.length - 1; i >= 0; i--) {
    const a = pineapples[i];
    a.v.y -= 18 * dt;
    a.m.position.addScaledVector(a.v, dt);
    a.m.rotation.x += a.spin * dt * 3;
    a.m.rotation.z += a.spin * dt * 2;
    const p = a.m.position;
    let hit = isSolid(p.x, p.y, p.z) || p.y < -5;
    // player hit?
    if (!player.dead &&
        Math.abs(p.x - player.pos.x) < 0.55 && Math.abs(p.z - player.pos.z) < 0.55 &&
        p.y > player.pos.y - 0.2 && p.y < player.pos.y + 1.9) {
      hurtPlayer(12, "pineapple");
      hit = true;
    }
    if (hit) {
      burst(p.x, p.y, p.z, 0xe8b83a, 7);
      scene.remove(a.m);
      pineapples.splice(i, 1);
    }
  }
}

// ---------- combat ----------
function pandaInSight(maxDist) {
  const o = new THREE.Vector3(player.pos.x, player.pos.y + player.EYE, player.pos.z);
  const d = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
  let best = null, bestT = maxDist;
  for (const p of pandas) {
    if (p.dead) continue;
    const c = p.g.position.clone().add(new THREE.Vector3(0, 0.8, 0));
    const to = c.clone().sub(o);
    const t = to.dot(d);
    if (t < 0 || t > bestT) continue;
    const perp = to.clone().addScaledVector(d, -t).length();
    if (perp < 0.9) { best = p; bestT = t; }
  }
  return best;
}
function attack() {
  swing();
  const p = pandaInSight(3.8);
  if (!p) return;
  p.hp -= 34;
  const kb = new THREE.Vector3(player.pos.x - p.g.position.x, 0, player.pos.z - p.g.position.z).normalize();
  p.g.position.addScaledVector(kb, 0.8);
  burst(p.g.position.x, p.g.position.y + 1, p.g.position.z, 0xffffff, 6);
  if (p.hp <= 0) {
    p.dead = true;
    score++;
    document.getElementById("score").textContent = "Pandas squashed: " + score;
    toast("Panda squashed! 🎉");
  }
}
let score = 0;

// ---------- HUD ----------
const heartsEl = document.getElementById("hearts");
function drawHearts() {
  const n = Math.ceil(player.hp / 10);
  heartsEl.textContent = "❤️".repeat(Math.max(0, n)) + "🖤".repeat(Math.max(0, 10 - n));
}
drawHearts();
const flashEl = document.getElementById("flash");
let flashT = 0;
function hurtPlayer(dmg, src) {
  if (player.dead) return;
  player.hp -= dmg;
  player.lastHit = perfNow();
  flashT = 0.35;
  drawHearts();
  if (player.hp <= 0) {
    player.hp = 0; player.dead = true;
    showOverlay(player.deadMsg = src === "pineapple"
      ? "A pineapple knocked you out! 🍍" : "You fell into the void!", "Respawn");
    document.exitPointerLock && document.exitPointerLock();
  }
}
const toastEl = document.getElementById("toast");
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.style.opacity = 0, 1400);
}

// ---------- overlay ----------
const overlay = document.getElementById("overlay");
const otext = document.getElementById("otext");
const obtn = document.getElementById("obtn");
let playing = false;
function showOverlay(msg, btnText) {
  if (msg) otext.innerHTML = msg;
  obtn.textContent = btnText;
  overlay.classList.remove("hidden");
}
obtn.addEventListener("click", () => {
  overlay.classList.add("hidden");
  if (player.dead) spawnPlayer();
  playing = true;
  if (!isTouch) canvas.requestPointerLock && canvas.requestPointerLock();
});

// ---------- input ----------
const input = { f: false, b: false, l: false, r: false, jump: false };
const stick = { x: 0, y: 0 };
const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
let mouseMine = false;

if (!isTouch) document.getElementById("touchui").style.display = "none";
else document.getElementById("touchui").style.display = "block";

document.addEventListener("keydown", (e) => {
  switch (e.code) {
    case "KeyW": case "ArrowUp": input.f = true; break;
    case "KeyS": case "ArrowDown": input.b = true; break;
    case "KeyA": case "ArrowLeft": input.l = true; break;
    case "KeyD": case "ArrowRight": input.r = true; break;
    case "Space": input.jump = true; e.preventDefault(); break;
    default:
      if (e.code.startsWith("Digit")) {
        const n = parseInt(e.code.slice(5)) - 1;
        if (n >= 0 && n < SLOTS.length) selectSlot(n);
      }
  }
});
document.addEventListener("keyup", (e) => {
  switch (e.code) {
    case "KeyW": case "ArrowUp": input.f = false; break;
    case "KeyS": case "ArrowDown": input.b = false; break;
    case "KeyA": case "ArrowLeft": input.l = false; break;
    case "KeyD": case "ArrowRight": input.r = false; break;
    case "Space": input.jump = false; break;
  }
});

document.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas || !playing) return;
  player.yaw -= e.movementX * 0.0024;
  player.pitch -= e.movementY * 0.0024;
  player.pitch = Math.max(-1.55, Math.min(1.55, player.pitch));
});
canvas.addEventListener("mousedown", (e) => {
  if (!playing) return;
  if (document.pointerLockElement !== canvas) { canvas.requestPointerLock && canvas.requestPointerLock(); return; }
  if (e.button === 0) {
    const p = pandaInSight(3.8);
    if (p) attack(); else mouseMine = true;
  } else if (e.button === 2) placeBlock();
});
document.addEventListener("mouseup", (e) => { if (e.button === 0) { mouseMine = false; breakProg = 0; breakTarget = null; } });
document.addEventListener("contextmenu", (e) => e.preventDefault());

// ---------- touch controls ----------
if (isTouch) {
  // look: touch drag on right 55% of screen
  let lookId = null, lx = 0, ly = 0;
  // joystick
  const stickEl = document.getElementById("stick");
  const knob = document.getElementById("stickknob");
  let stickId = null;
  const setKnob = (dx, dy) => {
    const r = 34;
    const l = Math.hypot(dx, dy) || 1;
    const cl = Math.min(l, r);
    knob.style.transform = `translate(calc(-50% + ${dx / l * cl}px), calc(-50% + ${dy / l * cl}px))`;
    stick.x = (dx / l) * (cl / r);
    stick.y = (dy / l) * (cl / r);
  };
  const resetKnob = () => { knob.style.transform = "translate(-50%,-50%)"; stick.x = 0; stick.y = 0; };

  window.addEventListener("touchstart", (e) => {
    if (!playing) return;
    for (const t of e.changedTouches) {
      const inStick = t.target === stickEl || stickEl.contains(t.target);
      const inBtn = t.target.closest && t.target.closest(".tbtn");
      if (inBtn) continue; // buttons handle themselves
      if (t.clientX < window.innerWidth * 0.45 || inStick) {
        if (stickId === null) { stickId = t.identifier; }
      } else if (lookId === null) {
        lookId = t.identifier; lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });
  window.addEventListener("touchmove", (e) => {
    if (!playing) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === lookId) {
        player.yaw -= (t.clientX - lx) * 0.006;
        player.pitch -= (t.clientY - ly) * 0.006;
        player.pitch = Math.max(-1.55, Math.min(1.55, player.pitch));
        lx = t.clientX; ly = t.clientY;
      } else if (t.identifier === stickId) {
        const rect = stickEl.getBoundingClientRect();
        setKnob(t.clientX - (rect.left + rect.width / 2), t.clientY - (rect.top + rect.height / 2));
      }
    }
  }, { passive: false });
  const endTouch = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === lookId) lookId = null;
      if (t.identifier === stickId) { stickId = null; resetKnob(); }
    }
  };
  window.addEventListener("touchend", endTouch);
  window.addEventListener("touchcancel", endTouch);

  const hold = (el, on, off) => {
    el.addEventListener("touchstart", (e) => { e.preventDefault(); e.stopPropagation(); on(); }, { passive: false });
    el.addEventListener("touchend", (e) => { e.preventDefault(); e.stopPropagation(); off && off(); }, { passive: false });
  };
  hold(document.getElementById("b-jump"), () => input.jump = true, () => input.jump = false);
  hold(document.getElementById("b-break"), () => mouseMine = true, () => { mouseMine = false; breakProg = 0; breakTarget = null; });
  hold(document.getElementById("b-place"), () => placeBlock());
  hold(document.getElementById("b-attack"), () => { if (playing) attack(); });
}

// ---------- main loop ----------
const perfNow = () => performance.now() / 1000;
let last = perfNow();
let regenAcc = 0;
function frame() {
  requestAnimationFrame(frame);
  const now = perfNow();
  let dt = now - last; last = now;
  if (dt > 0.05) dt = 0.05;

  if (playing && !player.dead) {
    movePlayer(dt);
    if (mouseMine) tryBreak(dt); else { breakProg = 0; breakTarget = null; }
    updatePandas(dt, now);
    updatePineapples(dt);
    // regen
    if (now - player.lastHit > 6 && player.hp < 100) {
      regenAcc += dt;
      if (regenAcc > 1.5) { regenAcc = 0; player.hp = Math.min(100, player.hp + 2); drawHearts(); }
    }
  }
  updateParticles(dt);
  updateHand(dt);

  // highlight target
  if (playing && !player.dead) {
    const hit = raycast(6);
    if (hit) { hiBox.visible = true; hiBox.position.set(hit.x + .5, hit.y + .5, hit.z + .5); }
    else hiBox.visible = false;
    breakbar.style.display = breakProg > 0 ? "block" : "none";
  } else hiBox.visible = false;

  // camera
  camera.position.set(player.pos.x, player.pos.y + player.EYE, player.pos.z);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // damage flash
  flashT = Math.max(0, flashT - dt);
  flashEl.style.opacity = flashT > 0 ? 1 : 0;

  renderer.render(scene, camera);
}
frame();

// test hooks
window.__game = {
  get state() {
    return {
      pandas: pandas.length, pandaPos: pandas.filter(p => !p.dead).map(p => [p.g.position.x, p.g.position.y, p.g.position.z]), pineapples: pineapples.length, playing,
      hp: player.hp, dead: player.dead, score,
      px: player.pos.x, py: player.pos.y, pz: player.pos.z,
      blocks: (() => { let n = 0; for (let i = 0; i < world.length; i++) if (world[i]) n++; return n; })(),
    };
  },
  forcePlay() { overlay.classList.add("hidden"); playing = true; },
  placeBlock, attack, selectSlot, spawnPanda,
  player, ray: (d) => raycast(d),
  mineOn() { mouseMine = true; }, mineOff() { mouseMine = false; breakProg = 0; breakTarget = null; }, sight: (d) => { const p = pandaInSight(d); return p ? { hp: p.hp, x: p.g.position.x, y: p.g.position.y, z: p.g.position.z } : null; },
  teleport(x, y, z) { player.pos.set(x, y, z); },
};
})();