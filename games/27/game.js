(() => {
  // src/blocks.js
  var CHUNK = 16;
  var WORLD_CHUNKS = 12;
  var WORLD_SIZE = CHUNK * WORLD_CHUNKS;
  var WORLD_HEIGHT = 64;
  var SEA_LEVEL = 22;
  var T = {
    GRASS_TOP: 0,
    GRASS_SIDE: 1,
    DIRT: 2,
    STONE: 3,
    SAND: 4,
    LOG_SIDE: 5,
    LOG_TOP: 6,
    LEAVES: 7,
    PLANKS: 8,
    GLASS: 9,
    BAMBOO_SIDE: 10,
    BAMBOO_TOP: 11,
    WATER: 12,
    IRON_ORE: 13,
    BEDROCK: 14,
    TALL_GRASS: 15,
    FLOWER_RED: 16,
    FLOWER_YELLOW: 17,
    COBBLE: 18,
    PANDA_FACE: 19,
    PANDA_WHITE: 20,
    PANDA_BLACK: 21,
    PINE_SIDE: 22,
    PINE_TOP: 23,
    CRACK0: 24,
    CRACK1: 25,
    CRACK2: 26,
    CRACK3: 27,
    CRACK4: 28,
    SUN: 29,
    MOON: 30,
    WHITE: 31,
    SKIN: 32,
    SWORD_WOOD: 33,
    SWORD_STONE: 34,
    SWORD_IRON: 35,
    PICK_WOOD: 36,
    PICK_STONE: 37,
    PICK_IRON: 38,
    AXE_WOOD: 39,
    AXE_STONE: 40,
    AXE_IRON: 41,
    SHOVEL_WOOD: 42,
    SHOVEL_STONE: 43,
    SHIELD: 44,
    BOW: 45,
    ARROW: 46,
    PINEAPPLE: 47,
    INGOT: 48
  };
  var B = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    SAND: 4,
    LOG: 5,
    LEAVES: 6,
    PLANKS: 7,
    GLASS: 8,
    BAMBOO: 9,
    WATER: 10,
    IRON_ORE: 11,
    BEDROCK: 12,
    TALL_GRASS: 13,
    FLOWER_RED: 14,
    FLOWER_YELLOW: 15,
    COBBLE: 16
  };
  var RENDER = { NONE: 0, CUBE: 1, CUTOUT: 2, CROSS: 3, LIQUID: 4, GLASS: 5, BAMBOO: 6 };
  var BLOCKS = [];
  var OPAQUE = new Uint8Array(256);
  var SOLID = new Uint8Array(256);
  var LIGHT_BLOCK = new Uint8Array(256);
  var RENDER_OF = new Uint8Array(256);
  var REPLACEABLE = new Uint8Array(256);
  function def(id, o) {
    const d = Object.assign(
      {
        id,
        name: "?",
        solid: true,
        opaque: true,
        render: RENDER.CUBE,
        tex: [0, 0, 0],
        // top, bottom, side
        hardness: 1,
        tool: null,
        tier: 0,
        drop: id,
        dropCount: 1,
        sound: "stone",
        replaceable: false,
        color: [140, 140, 140]
      },
      o
    );
    BLOCKS[id] = d;
    OPAQUE[id] = d.opaque ? 1 : 0;
    SOLID[id] = d.solid ? 1 : 0;
    LIGHT_BLOCK[id] = d.opaque || id === B.LEAVES ? 1 : 0;
    RENDER_OF[id] = d.render;
    REPLACEABLE[id] = d.replaceable ? 1 : 0;
  }
  def(B.AIR, { name: "Air", solid: false, opaque: false, render: RENDER.NONE, replaceable: true });
  def(B.GRASS, { name: "Grass", tex: [T.GRASS_TOP, T.DIRT, T.GRASS_SIDE], hardness: 0.6, tool: "shovel", drop: B.DIRT, sound: "grass", color: [96, 160, 62] });
  def(B.DIRT, { name: "Dirt", tex: [T.DIRT, T.DIRT, T.DIRT], hardness: 0.5, tool: "shovel", sound: "dirt", color: [134, 96, 67] });
  def(B.STONE, { name: "Stone", tex: [T.STONE, T.STONE, T.STONE], hardness: 1.5, tool: "pickaxe", tier: 1, drop: B.COBBLE, color: [125, 128, 132] });
  def(B.SAND, { name: "Sand", tex: [T.SAND, T.SAND, T.SAND], hardness: 0.5, tool: "shovel", sound: "sand", color: [219, 205, 148] });
  def(B.LOG, { name: "Log", tex: [T.LOG_TOP, T.LOG_TOP, T.LOG_SIDE], hardness: 2, tool: "axe", sound: "wood", color: [107, 79, 47] });
  def(B.LEAVES, { name: "Leaves", tex: [T.LEAVES, T.LEAVES, T.LEAVES], opaque: false, render: RENDER.CUTOUT, hardness: 0.2, sound: "leaves", drop: 0, color: [63, 138, 44] });
  def(B.PLANKS, { name: "Planks", tex: [T.PLANKS, T.PLANKS, T.PLANKS], hardness: 2, tool: "axe", sound: "wood", color: [184, 148, 95] });
  def(B.GLASS, { name: "Glass", tex: [T.GLASS, T.GLASS, T.GLASS], opaque: false, render: RENDER.GLASS, hardness: 0.3, sound: "glass", color: [200, 230, 240] });
  def(B.BAMBOO, { name: "Bamboo", tex: [T.BAMBOO_TOP, T.BAMBOO_TOP, T.BAMBOO_SIDE], opaque: false, render: RENDER.BAMBOO, hardness: 0.6, tool: "axe", sound: "wood", color: [111, 174, 58] });
  def(B.WATER, { name: "Water", solid: false, opaque: false, render: RENDER.LIQUID, hardness: Infinity, replaceable: true, tex: [T.WATER, T.WATER, T.WATER], color: [59, 111, 212] });
  def(B.IRON_ORE, { name: "Iron Ore", tex: [T.IRON_ORE, T.IRON_ORE, T.IRON_ORE], hardness: 3, tool: "pickaxe", tier: 2, drop: "ingot", sound: "stone", color: [170, 140, 120] });
  def(B.BEDROCK, { name: "Bedrock", tex: [T.BEDROCK, T.BEDROCK, T.BEDROCK], hardness: Infinity, color: [60, 60, 60] });
  def(B.TALL_GRASS, { name: "Tall Grass", solid: false, opaque: false, render: RENDER.CROSS, tex: [T.TALL_GRASS, T.TALL_GRASS, T.TALL_GRASS], hardness: 0, replaceable: true, drop: 0, sound: "leaves", color: [90, 160, 60] });
  def(B.FLOWER_RED, { name: "Red Flower", solid: false, opaque: false, render: RENDER.CROSS, tex: [T.FLOWER_RED, T.FLOWER_RED, T.FLOWER_RED], hardness: 0, sound: "leaves", color: [210, 60, 50] });
  def(B.FLOWER_YELLOW, { name: "Yellow Flower", solid: false, opaque: false, render: RENDER.CROSS, tex: [T.FLOWER_YELLOW, T.FLOWER_YELLOW, T.FLOWER_YELLOW], hardness: 0, sound: "leaves", color: [235, 205, 60] });
  def(B.COBBLE, { name: "Cobblestone", tex: [T.COBBLE, T.COBBLE, T.COBBLE], hardness: 2, tool: "pickaxe", tier: 1, color: [110, 112, 116] });
  var I = {
    WOOD_SWORD: 100,
    STONE_SWORD: 101,
    IRON_SWORD: 102,
    WOOD_PICK: 103,
    STONE_PICK: 104,
    IRON_PICK: 105,
    WOOD_AXE: 106,
    STONE_AXE: 107,
    IRON_AXE: 108,
    WOOD_SHOVEL: 109,
    STONE_SHOVEL: 110,
    SHIELD: 111,
    BOW: 112,
    ARROW: 113,
    PINEAPPLE: 114,
    INGOT: 115
  };
  var ITEMS = {};
  for (const b of BLOCKS) {
    if (!b || b.id === B.AIR || b.id === B.BEDROCK || b.id === B.WATER) continue;
    ITEMS[b.id] = { id: b.id, name: b.name, block: b.id, stack: 64, icon: null };
  }
  function tool(id, name, kind, tier, speed, damage, durability, icon) {
    ITEMS[id] = { id, name, stack: 1, icon, tool: { kind, tier, speed, damage, durability } };
  }
  tool(I.WOOD_SWORD, "Wooden Sword", "sword", 1, 1.5, 5, 60, T.SWORD_WOOD);
  tool(I.STONE_SWORD, "Stone Sword", "sword", 2, 1.5, 7, 132, T.SWORD_STONE);
  tool(I.IRON_SWORD, "Iron Sword", "sword", 3, 1.5, 10, 251, T.SWORD_IRON);
  tool(I.WOOD_PICK, "Wooden Pickaxe", "pickaxe", 1, 2, 2, 60, T.PICK_WOOD);
  tool(I.STONE_PICK, "Stone Pickaxe", "pickaxe", 2, 4, 3, 132, T.PICK_STONE);
  tool(I.IRON_PICK, "Iron Pickaxe", "pickaxe", 3, 6, 4, 251, T.PICK_IRON);
  tool(I.WOOD_AXE, "Wooden Axe", "axe", 1, 2, 4, 60, T.AXE_WOOD);
  tool(I.STONE_AXE, "Stone Axe", "axe", 2, 4, 5, 132, T.AXE_STONE);
  tool(I.IRON_AXE, "Iron Axe", "axe", 3, 6, 6, 251, T.AXE_IRON);
  tool(I.WOOD_SHOVEL, "Wooden Shovel", "shovel", 1, 2, 2, 60, T.SHOVEL_WOOD);
  tool(I.STONE_SHOVEL, "Stone Shovel", "shovel", 2, 4, 3, 132, T.SHOVEL_STONE);
  ITEMS[I.SHIELD] = { id: I.SHIELD, name: "Shield", stack: 1, icon: T.SHIELD, shield: { durability: 180 } };
  ITEMS[I.BOW] = { id: I.BOW, name: "Bow", stack: 1, icon: T.BOW, bow: { durability: 160 } };
  ITEMS[I.ARROW] = { id: I.ARROW, name: "Arrow", stack: 64, icon: T.ARROW };
  ITEMS[I.PINEAPPLE] = { id: I.PINEAPPLE, name: "Pineapple", stack: 16, icon: T.PINEAPPLE, throwable: true };
  ITEMS[I.INGOT] = { id: I.INGOT, name: "Iron Ingot", stack: 64, icon: T.INGOT };
  var RECIPES = [
    { out: [B.PLANKS, 4], in: [[B.LOG, 1]] },
    { out: [I.WOOD_PICK, 1], in: [[B.PLANKS, 3]] },
    { out: [I.WOOD_AXE, 1], in: [[B.PLANKS, 3]] },
    { out: [I.WOOD_SWORD, 1], in: [[B.PLANKS, 2]] },
    { out: [I.WOOD_SHOVEL, 1], in: [[B.PLANKS, 1]] },
    { out: [I.STONE_PICK, 1], in: [[B.COBBLE, 3], [B.PLANKS, 2]] },
    { out: [I.STONE_AXE, 1], in: [[B.COBBLE, 3], [B.PLANKS, 2]] },
    { out: [I.STONE_SWORD, 1], in: [[B.COBBLE, 2], [B.PLANKS, 1]] },
    { out: [I.STONE_SHOVEL, 1], in: [[B.COBBLE, 1], [B.PLANKS, 1]] },
    { out: [I.IRON_PICK, 1], in: [[I.INGOT, 3], [B.PLANKS, 2]] },
    { out: [I.IRON_AXE, 1], in: [[I.INGOT, 3], [B.PLANKS, 2]] },
    { out: [I.IRON_SWORD, 1], in: [[I.INGOT, 2], [B.PLANKS, 1]] },
    { out: [I.SHIELD, 1], in: [[B.PLANKS, 4], [B.BAMBOO, 2]] },
    { out: [I.BOW, 1], in: [[B.BAMBOO, 3], [B.PLANKS, 1]] },
    { out: [I.ARROW, 6], in: [[B.BAMBOO, 1], [B.COBBLE, 1]] },
    { out: [B.GLASS, 2], in: [[B.SAND, 2]] }
  ];
  function itemName(id) {
    return ITEMS[id] ? ITEMS[id].name : "?";
  }
  function maxDurability(id) {
    const it = ITEMS[id];
    if (!it) return 0;
    if (it.tool) return it.tool.durability;
    if (it.shield) return it.shield.durability;
    if (it.bow) return it.bow.durability;
    return 0;
  }
  function breakInfo(blockId, heldId) {
    const b = BLOCKS[blockId];
    if (!b || !isFinite(b.hardness)) return { time: Infinity, drops: false };
    const it = heldId ? ITEMS[heldId] : null;
    const tool2 = it && it.tool;
    const matches = tool2 && b.tool === tool2.kind;
    const drops = b.tier === 0 || matches && tool2.tier >= b.tier;
    let time;
    if (matches) time = b.hardness * 1.5 / tool2.speed;
    else time = b.hardness * (b.tier > 0 ? 4 : 2.5);
    if (!drops && matches) time *= 2;
    return { time, drops };
  }

  // src/util.js
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function() {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y, seed) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function hash3(x, y, z, seed) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function fade(t) {
    return t * t * (3 - 2 * t);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function valueNoise2(x, y, seed) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = fade(x - xi);
    const yf = fade(y - yi);
    const a = hash2(xi, yi, seed);
    const b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed);
    const d = hash2(xi + 1, yi + 1, seed);
    return lerp(lerp(a, b, xf), lerp(c, d, xf), yf);
  }
  function fbm2(x, y, seed, octaves) {
    let amp = 0.5;
    let sum = 0;
    let norm = 0;
    let f = 1;
    for (let i = 0; i < octaves; i++) {
      sum += valueNoise2(x * f, y * f, seed + i * 101) * amp;
      norm += amp;
      amp *= 0.5;
      f *= 2;
    }
    return sum / norm;
  }
  function angleDiff(a, b) {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  var m4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(m) {
      m.fill(0);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    copy(o, a) {
      o.set(a);
      return o;
    },
    perspective(o, fovy, aspect, near, far) {
      const f = 1 / Math.tan(fovy / 2);
      o.fill(0);
      o[0] = f / aspect;
      o[5] = f;
      o[10] = (far + near) / (near - far);
      o[11] = -1;
      o[14] = 2 * far * near / (near - far);
      return o;
    },
    // o = a * b
    mul(o, a, b) {
      const r = m4._tmp;
      for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        r[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
        r[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
        r[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        r[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      o.set(r);
      return o;
    },
    _tmp: new Float32Array(16),
    translate(m, x, y, z) {
      m[12] += m[0] * x + m[4] * y + m[8] * z;
      m[13] += m[1] * x + m[5] * y + m[9] * z;
      m[14] += m[2] * x + m[6] * y + m[10] * z;
      m[15] += m[3] * x + m[7] * y + m[11] * z;
      return m;
    },
    scale(m, x, y, z) {
      m[0] *= x;
      m[1] *= x;
      m[2] *= x;
      m[3] *= x;
      m[4] *= y;
      m[5] *= y;
      m[6] *= y;
      m[7] *= y;
      m[8] *= z;
      m[9] *= z;
      m[10] *= z;
      m[11] *= z;
      return m;
    },
    rotateX(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < 4; i++) {
        const y = m[4 + i], z = m[8 + i];
        m[4 + i] = y * c + z * s;
        m[8 + i] = z * c - y * s;
      }
      return m;
    },
    rotateY(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < 4; i++) {
        const x = m[i], z = m[8 + i];
        m[i] = x * c - z * s;
        m[8 + i] = x * s + z * c;
      }
      return m;
    },
    rotateZ(m, a) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < 4; i++) {
        const x = m[i], y = m[4 + i];
        m[i] = x * c + y * s;
        m[4 + i] = y * c - x * s;
      }
      return m;
    },
    // View matrix for a camera at (x,y,z) with yaw (around Y) and pitch (around X).
    // yaw = 0 looks towards -Z; positive yaw turns left. Positive pitch looks up.
    view(o, x, y, z, yaw, pitch) {
      m4.identity(o);
      m4.rotateX(o, -pitch);
      m4.rotateY(o, -yaw);
      m4.translate(o, -x, -y, -z);
      return o;
    },
    transformPoint(m, x, y, z, out) {
      out[0] = m[0] * x + m[4] * y + m[8] * z + m[12];
      out[1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      out[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      return out;
    }
  };
  function frustumPlanes(planes, m) {
    const set = (i, a, b, c, d) => {
      const l = Math.hypot(a, b, c) || 1;
      planes[i * 4] = a / l;
      planes[i * 4 + 1] = b / l;
      planes[i * 4 + 2] = c / l;
      planes[i * 4 + 3] = d / l;
    };
    set(0, m[3] + m[0], m[7] + m[4], m[11] + m[8], m[15] + m[12]);
    set(1, m[3] - m[0], m[7] - m[4], m[11] - m[8], m[15] - m[12]);
    set(2, m[3] + m[1], m[7] + m[5], m[11] + m[9], m[15] + m[13]);
    set(3, m[3] - m[1], m[7] - m[5], m[11] - m[9], m[15] - m[13]);
    set(4, m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]);
    set(5, m[3] - m[2], m[7] - m[6], m[11] - m[10], m[15] - m[14]);
    return planes;
  }
  function aabbInFrustum(planes, x0, y0, z0, x1, y1, z1) {
    for (let i = 0; i < 24; i += 4) {
      const a = planes[i], b = planes[i + 1], c = planes[i + 2];
      const d = a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + planes[i + 3];
      if (d < 0) return false;
    }
    return true;
  }

  // src/textures.js
  var ATLAS_TILES = 16;
  var TILE_PX = 16;
  var A = ATLAS_TILES * TILE_PX;
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function shade(c, f) {
    return [c[0] * f, c[1] * f, c[2] * f];
  }
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  var Tile = class {
    constructor() {
      this.d = new Uint8ClampedArray(TILE_PX * TILE_PX * 4);
    }
    set(x, y, c, a = 255) {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= TILE_PX || y >= TILE_PX) return this;
      const i = (y * TILE_PX + x) * 4;
      this.d[i] = c[0];
      this.d[i + 1] = c[1];
      this.d[i + 2] = c[2];
      this.d[i + 3] = a;
      return this;
    }
    clear(x, y) {
      return this.set(x, y, [0, 0, 0], 0);
    }
    alpha(x, y) {
      if (x < 0 || y < 0 || x >= TILE_PX || y >= TILE_PX) return 0;
      return this.d[(y * TILE_PX + x) * 4 + 3];
    }
    each(fn) {
      for (let y = 0; y < TILE_PX; y++) for (let x = 0; x < TILE_PX; x++) fn(x, y);
    }
    fill(colors, rnd, weights) {
      let total = 0;
      for (const w of weights) total += w;
      this.each((x, y) => {
        let r = rnd() * total;
        let k = 0;
        while (k < weights.length - 1 && r > weights[k]) {
          r -= weights[k];
          k++;
        }
        this.set(x, y, colors[k]);
      });
    }
    line(x0, y0, x1, y1, c) {
      let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (; ; ) {
        this.set(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          x0 += sx;
        }
        if (e2 <= dx) {
          err += dx;
          y0 += sy;
        }
      }
      return this;
    }
    rect(x0, y0, x1, y1, c) {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c);
      return this;
    }
    // Give the drawn shape a one-pixel dark border.
    outline(c) {
      const add = [];
      this.each((x, y) => {
        if (this.alpha(x, y)) return;
        if (this.alpha(x + 1, y) || this.alpha(x - 1, y) || this.alpha(x, y + 1) || this.alpha(x, y - 1)) add.push([x, y]);
      });
      for (const [x, y] of add) this.set(x, y, c);
      return this;
    }
  };
  var WOOD = "#c9a468";
  var WOOD_D = "#a07c48";
  var STONE = "#b8bcc0";
  var STONE_D = "#8b9096";
  var IRON = "#f2f5f8";
  var IRON_D = "#c0c7cf";
  var HANDLE = "#8a6238";
  var HANDLE_D = "#6b4a2a";
  var OUT = "#2b2118";
  function toolIcon(t, kind, light, dark) {
    if (kind === "sword") {
      t.line(5, 10, 13, 2, hex(light));
      t.line(6, 10, 14, 2, hex(dark));
      t.set(14, 1, hex(light));
      t.line(2, 9, 6, 13, hex("#5a4a3a"));
      t.line(3, 12, 1, 14, hex(HANDLE));
      t.line(4, 12, 2, 14, hex(HANDLE_D));
      t.set(0, 15, hex("#5a4a3a"));
    } else if (kind === "pickaxe") {
      t.line(2, 13, 11, 4, hex(HANDLE));
      t.line(3, 1, 11, 1, hex(light));
      t.line(3, 2, 11, 2, hex(dark));
      t.line(12, 2, 14, 4, hex(light));
      t.line(12, 3, 13, 4, hex(dark));
      t.line(14, 5, 14, 11, hex(light));
      t.line(13, 5, 13, 10, hex(dark));
    } else if (kind === "axe") {
      t.line(2, 13, 11, 4, hex(HANDLE));
      for (let y = 1; y <= 9; y++) {
        for (let x = 8; x <= 14; x++) {
          const dx = x - 11.5, dy = y - 4.5;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r <= 3.6 && !(dx < -2.2 && dy > 1.5)) t.set(x, y, hex(r > 2.6 ? dark : light));
        }
      }
      t.clear(14, 3).clear(14, 6).clear(14, 2).clear(14, 7);
    } else if (kind === "shovel") {
      t.line(2, 13, 9, 6, hex(HANDLE));
      for (let y = 1; y <= 6; y++) {
        for (let x = 9; x <= 14; x++) {
          const corner = (x === 9 || x === 14) && (y === 1 || y === 6);
          if (!corner) t.set(x, y, hex(x > 12 || y === 6 ? dark : light));
        }
      }
    }
    t.outline(hex(OUT));
  }
  var GEN = [];
  GEN[T.GRASS_TOP] = (t, r) => t.fill([hex("#5a9e3a"), hex("#66ad42"), hex("#72ba4c"), hex("#4f9134")], r, [4, 4, 2, 2]);
  GEN[T.DIRT] = (t, r) => {
    t.fill([hex("#8a6240"), hex("#7b5637"), hex("#966b47"), hex("#6d4b30")], r, [5, 3, 3, 2]);
    for (let i = 0; i < 6; i++) t.set(r() * 16 | 0, r() * 16 | 0, hex("#5a3d27"));
  };
  GEN[T.GRASS_SIDE] = (t, r) => {
    GEN[T.DIRT](t, r);
    const greens = [hex("#5a9e3a"), hex("#66ad42"), hex("#72ba4c")];
    for (let x = 0; x < 16; x++) {
      const depth = 3 + (r() < 0.5 ? 1 : 0) + (r() < 0.25 ? 1 : 0);
      for (let y = 0; y < depth; y++) t.set(x, y, y === depth - 1 ? hex("#4a8a31") : greens[r() * 3 | 0]);
    }
  };
  GEN[T.STONE] = (t, r) => {
    const cols = [hex("#8a8d91"), hex("#7d8084"), hex("#969a9e"), hex("#707377")];
    t.each((x, y) => {
      const n = valueNoise2(x * 0.45, y * 0.45, 7);
      let k = n < 0.36 ? 3 : n > 0.66 ? 2 : r() < 0.5 ? 0 : 1;
      if (r() < 0.08) k = 3;
      t.set(x, y, cols[k]);
    });
  };
  GEN[T.SAND] = (t, r) => {
    t.fill([hex("#dccf94"), hex("#d6c88a"), hex("#e4d8a0"), hex("#cbbb7c")], r, [5, 3, 3, 1]);
  };
  GEN[T.LOG_SIDE] = (t, r) => {
    const cols = [hex("#6b4f2f"), hex("#5d4429"), hex("#7a5a37"), hex("#4c3620")];
    for (let x = 0; x < 16; x++) {
      const base = r() < 0.25 ? 3 : r() * 3 | 0;
      for (let y = 0; y < 16; y++) t.set(x, y, cols[r() < 0.2 ? (base + 1) % 4 : base]);
    }
  };
  GEN[T.LOG_TOP] = (t) => {
    t.each((x, y) => {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      if (d > 6.6) t.set(x, y, hex("#5d4429"));
      else t.set(x, y, hex(Math.floor(d) % 2 === 0 ? "#c19a5f" : "#a98450"));
    });
    t.set(7, 7, hex("#8a6a3c")).set(8, 8, hex("#8a6a3c")).set(7, 8, hex("#8a6a3c")).set(8, 7, hex("#8a6a3c"));
  };
  GEN[T.LEAVES] = (t, r) => {
    const cols = [hex("#3f8a2c"), hex("#4a9a34"), hex("#357a25"), hex("#57a83d"), hex("#2c6a1f")];
    t.each((x, y) => {
      const k = r();
      if (k < 0.2) t.set(x, y, hex("#2c6a1f"), 0);
      else t.set(x, y, cols[k < 0.42 ? 0 : k < 0.62 ? 1 : k < 0.78 ? 2 : k < 0.92 ? 3 : 4]);
    });
  };
  GEN[T.PLANKS] = (t, r) => {
    const cols = [hex("#b8945f"), hex("#b08c57"), hex("#c09b65")];
    t.each((x, y) => {
      const board = y >> 2;
      if ((y & 3) === 3) return t.set(x, y, hex("#8a6a3c"));
      if (x === (board * 5 + 3) % 16) return t.set(x, y, hex("#94733f"));
      const c = cols[(board + (r() * 2 | 0)) % 3];
      t.set(x, y, shade(c, 0.96 + r() * 0.08));
    });
  };
  GEN[T.GLASS] = (t) => {
    t.each((x, y) => {
      const edge = x === 0 || y === 0 || x === 15 || y === 15;
      if (edge) t.set(x, y, hex("#e6f6fb"), 235);
      else t.set(x, y, hex("#d8f0f8"), 36);
    });
    for (const [x, y] of [[3, 5], [4, 4], [5, 3], [4, 6], [5, 5], [6, 4], [10, 12], [11, 11], [12, 10]]) t.set(x, y, hex("#ffffff"), 190);
  };
  GEN[T.BAMBOO_SIDE] = (t, r) => {
    const base = hex("#6fae3a"), light = hex("#8fce52"), dark = hex("#4f8a2a");
    t.each((x, y) => {
      const d = Math.abs(x - 7.5);
      let c = d < 2 ? light : d > 6 ? dark : base;
      if (y === 0 || y === 15) c = dark;
      else if (y === 1) c = mix(c, hex("#b6e37a"), 0.5);
      t.set(x, y, shade(c, 0.95 + r() * 0.1));
    });
  };
  GEN[T.BAMBOO_TOP] = (t, r) => {
    t.each((x, y) => {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      let c = d > 6.6 ? hex("#4f8a2a") : d > 3 ? hex("#6fae3a") : hex("#8fce52");
      if (d < 1.6) c = hex("#3d6f22");
      t.set(x, y, shade(c, 0.95 + r() * 0.1));
    });
  };
  GEN[T.WATER] = (t, r) => {
    const cols = [hex("#3b6fd4"), hex("#4479dc"), hex("#3566c8")];
    t.each((x, y) => t.set(x, y, cols[r() * 3 | 0], 168));
    for (let i = 0; i < 7; i++) {
      const x = r() * 13 | 0, y = r() * 16 | 0;
      t.set(x, y, hex("#7fa6ee"), 185).set(x + 1, y, hex("#7fa6ee"), 185).set(x + 2, y, hex("#6a92e4"), 180);
    }
  };
  GEN[T.IRON_ORE] = (t, r) => {
    GEN[T.STONE](t, r);
    const cols = [hex("#d8a27a"), hex("#c98f68"), hex("#e6b890"), hex("#b97a55")];
    for (let i = 0; i < 6; i++) {
      const x = 1 + (r() * 13 | 0), y = 1 + (r() * 13 | 0);
      t.set(x, y, cols[0]).set(x + 1, y, cols[1]).set(x, y + 1, cols[2]);
      if (r() < 0.5) t.set(x + 1, y + 1, cols[3]);
      else t.set(x - 1, y, cols[3]);
    }
  };
  GEN[T.BEDROCK] = (t, r) => t.fill([hex("#3a3a3a"), hex("#2a2a2a"), hex("#4a4a4a"), hex("#1e1e1e")], r, [4, 3, 2, 2]);
  GEN[T.TALL_GRASS] = (t, r) => {
    const cols = [hex("#4f9a34"), hex("#62b040"), hex("#3d8429"), hex("#7cc452")];
    for (let i = 0; i < 8; i++) {
      let x = 1 + i * 2 + (r() * 2 | 0);
      const h = 5 + (r() * 9 | 0);
      for (let k = 0; k < h; k++) {
        const y = 15 - k;
        if (r() < 0.25) x += r() < 0.5 ? -1 : 1;
        t.set(x, y, k > h - 3 ? cols[3] : cols[r() * 3 | 0]);
      }
    }
  };
  function flower(petal, petal2, center) {
    return (t) => {
      const stem = hex("#3f8a2c"), leaf = hex("#57a83d");
      for (let y = 7; y <= 15; y++) t.set(7, y, stem);
      t.set(6, 12, leaf).set(5, 11, leaf).set(8, 13, leaf).set(9, 12, leaf);
      for (let y = 1; y <= 7; y++) {
        for (let x = 4; x <= 11; x++) {
          const d = Math.abs(x - 7.5) + Math.abs(y - 4);
          if (d <= 3.3) t.set(x, y, d > 2.3 ? petal2 : petal);
        }
      }
      t.set(7, 4, center).set(8, 4, center).set(7, 5, center).set(8, 5, center);
    };
  }
  GEN[T.FLOWER_RED] = flower(hex("#e03a2e"), hex("#b8281f"), hex("#f4d03a"));
  GEN[T.FLOWER_YELLOW] = flower(hex("#f6d32a"), hex("#e0b21a"), hex("#e8861a"));
  GEN[T.COBBLE] = (t, r) => {
    const seeds = [];
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 3; gx++) seeds.push([gx * 5.33 + 1 + r() * 3.3, gy * 5.33 + 1 + r() * 3.3, r() * 3 | 0]);
    t.each((x, y) => {
      let d1 = 99, d2 = 99, s = 0;
      seeds.forEach((sd, i) => {
        let dx = Math.abs(x + 0.5 - sd[0]), dy = Math.abs(y + 0.5 - sd[1]);
        if (dx > 8) dx = 16 - dx;
        if (dy > 8) dy = 16 - dy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          s = i;
        } else if (d < d2) d2 = d;
      });
      if (d2 - d1 < 1.1) return t.set(x, y, hex("#4f5256"));
      const base = [hex("#8e9195"), hex("#7b7e82"), hex("#a0a3a7")][seeds[s][2]];
      const hl = x + 0.5 < seeds[s][0] && y + 0.5 < seeds[s][1] ? 1.08 : 0.96;
      t.set(x, y, shade(base, hl * (0.97 + r() * 0.06)));
    });
  };
  GEN[T.PANDA_FACE] = (t, r) => {
    GEN[T.PANDA_WHITE](t, r);
    const k = hex("#1b1b1d");
    const rows = [
      "................",
      "................",
      "................",
      "..###......###..",
      "..####....####..",
      "..####....####..",
      ".#####....#####.",
      ".##W##....##W##.",
      "..####....####..",
      "...###....###...",
      "......NNNN......",
      "......NNNN......",
      ".......MM.......",
      "......M..M......",
      "................",
      "................"
    ];
    rows.forEach((row, y) => {
      for (let x = 0; x < 16; x++) {
        const c = row[x];
        if (c === "#") t.set(x, y, k);
        else if (c === "W") t.set(x, y, hex("#ffffff"));
        else if (c === "N") t.set(x, y, hex("#26262a"));
        else if (c === "M") t.set(x, y, hex("#3a3a3e"));
      }
    });
    t.set(7, 13, hex("#e79aa6")).set(8, 13, hex("#e79aa6"));
  };
  GEN[T.PANDA_WHITE] = (t, r) => t.fill([hex("#f4f4f0"), hex("#e9e9e4"), hex("#fbfbf8"), hex("#dedcd6")], r, [5, 2, 3, 1]);
  GEN[T.PANDA_BLACK] = (t, r) => t.fill([hex("#1e1e20"), hex("#28282b"), hex("#151517"), hex("#303034")], r, [4, 3, 3, 1]);
  GEN[T.PINE_SIDE] = (t) => {
    t.each((x, y) => {
      const a = (x + y) % 4, b = (x - y + 16) % 4;
      let c;
      if (a === 0 && b === 0) c = hex("#8a5a1a");
      else if (a === 0 || b === 0) c = hex("#c98a1e");
      else c = hex(((x + y >> 2) + (x - y + 16 >> 2)) % 2 === 0 ? "#e8b030" : "#f2c244");
      t.set(x, y, c);
    });
  };
  GEN[T.PINE_TOP] = (t, r) => {
    t.each((x, y) => {
      const d = Math.hypot(x - 7.5, y - 7.5);
      const c = d < 2.5 ? hex("#2f7f28") : d < 5.5 ? hex("#3f9a34") : hex("#57b844");
      t.set(x, y, shade(c, 0.92 + r() * 0.16));
    });
  };
  function cracks() {
    const r = mulberry32(4242);
    const order = [];
    const seen = /* @__PURE__ */ new Set();
    for (let w = 0; w < 9; w++) {
      let x = 7 + (r() * 2 | 0), y = 7 + (r() * 2 | 0);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
      for (let s = 0; s < 11; s++) {
        const k = `${x},${y}`;
        if (x >= 0 && y >= 0 && x < 16 && y < 16 && !seen.has(k)) {
          seen.add(k);
          order.push([x, y, r()]);
        }
        const d = dirs[r() * 8 | 0];
        x += d[0];
        y += d[1];
      }
    }
    return (stage) => (t) => {
      const n = Math.ceil(order.length * (stage + 1) / 5);
      for (let i = 0; i < n; i++) {
        const [x, y, v] = order[i];
        t.set(x, y, hex("#000000"), v < 0.3 ? 120 : 200);
      }
    };
  }
  var crackGen = cracks();
  for (let i = 0; i < 5; i++) GEN[T.CRACK0 + i] = crackGen(i);
  GEN[T.SUN] = (t) => {
    t.each((x, y) => {
      if (x < 2 || y < 2 || x > 13 || y > 13) return;
      const edge = x === 2 || y === 2 || x === 13 || y === 13;
      t.set(x, y, hex(edge ? "#ffd84a" : "#fff6b0"));
    });
  };
  GEN[T.MOON] = (t, r) => {
    t.each((x, y) => {
      if (x < 3 || y < 3 || x > 12 || y > 12) return;
      const edge = x === 3 || y === 3 || x === 12 || y === 12;
      t.set(x, y, hex(edge ? "#f4f7fb" : "#dfe5ee"));
    });
    for (let i = 0; i < 5; i++) {
      const x = 4 + (r() * 7 | 0), y = 4 + (r() * 7 | 0);
      t.set(x, y, hex("#b9c2cf")).set(x + 1, y, hex("#b9c2cf")).set(x, y + 1, hex("#c6ceda"));
    }
  };
  GEN[T.WHITE] = (t) => t.rect(0, 0, 15, 15, [255, 255, 255]);
  GEN[T.SKIN] = (t, r) => t.fill([hex("#c68e6a"), hex("#b9805c"), hex("#d09a76")], r, [4, 2, 3]);
  GEN[T.SWORD_WOOD] = (t) => toolIcon(t, "sword", WOOD, WOOD_D);
  GEN[T.SWORD_STONE] = (t) => toolIcon(t, "sword", STONE, STONE_D);
  GEN[T.SWORD_IRON] = (t) => toolIcon(t, "sword", IRON, IRON_D);
  GEN[T.PICK_WOOD] = (t) => toolIcon(t, "pickaxe", WOOD, WOOD_D);
  GEN[T.PICK_STONE] = (t) => toolIcon(t, "pickaxe", STONE, STONE_D);
  GEN[T.PICK_IRON] = (t) => toolIcon(t, "pickaxe", IRON, IRON_D);
  GEN[T.AXE_WOOD] = (t) => toolIcon(t, "axe", WOOD, WOOD_D);
  GEN[T.AXE_STONE] = (t) => toolIcon(t, "axe", STONE, STONE_D);
  GEN[T.AXE_IRON] = (t) => toolIcon(t, "axe", IRON, IRON_D);
  GEN[T.SHOVEL_WOOD] = (t) => toolIcon(t, "shovel", WOOD, WOOD_D);
  GEN[T.SHOVEL_STONE] = (t) => toolIcon(t, "shovel", STONE, STONE_D);
  GEN[T.SHIELD] = (t) => {
    const a = hex("#b08c57"), b = hex("#96733f"), rim = hex("#c9ced4"), boss = hex("#e6eaee");
    for (let y = 1; y <= 14; y++) {
      for (let x = 2; x <= 13; x++) {
        const corner = (x === 2 || x === 13) && (y === 1 || y === 14);
        const cut = y === 14 && (x === 3 || x === 12);
        if (corner || cut) continue;
        const edge = x === 2 || x === 13 || y === 1 || y === 14;
        t.set(x, y, edge ? rim : x % 3 === 0 ? b : a);
      }
    }
    t.rect(6, 6, 9, 9, hex("#9aa1a9")).rect(7, 7, 8, 8, boss);
    t.outline(hex("#3a3f45"));
  };
  GEN[T.BOW] = (t) => {
    const w = hex("#8a6238"), g = hex("#5d4429"), s = hex("#e4e4e4");
    t.line(11, 1, 11, 14, s);
    t.line(10, 1, 10, 14, s);
    const inner = [[10, 1], [9, 2], [8, 3], [7, 4], [6, 5], [5, 6], [5, 7], [5, 8], [5, 9], [6, 10], [7, 11], [8, 12], [9, 13], [10, 14]];
    const outer = [[9, 1], [8, 2], [7, 3], [6, 4], [5, 5], [4, 6], [4, 7], [4, 8], [4, 9], [5, 10], [6, 11], [7, 12], [8, 13], [9, 14]];
    for (const [x, y] of inner) t.set(x, y, w);
    for (const [x, y] of outer) t.set(x, y, g);
    t.set(4, 7, hex("#d8d8d8")).set(4, 8, hex("#d8d8d8")).set(5, 7, hex("#d8d8d8")).set(5, 8, hex("#d8d8d8"));
    t.outline(hex(OUT));
  };
  GEN[T.ARROW] = (t) => {
    t.line(3, 12, 11, 4, hex(HANDLE));
    const h = hex("#dfe3e8");
    for (const [x, y] of [[13, 1], [12, 2], [13, 2], [11, 3], [12, 3], [13, 3], [12, 4], [13, 4]]) t.set(x, y, h);
    const f = hex("#f2f2f2");
    for (const [x, y] of [[1, 11], [2, 12], [1, 12], [2, 13], [1, 13], [2, 14], [1, 14], [3, 14], [2, 15]]) t.set(x, y, f);
    t.outline(hex(OUT));
  };
  GEN[T.PINEAPPLE] = (t) => {
    const g = hex("#3f9a34"), g2 = hex("#57b844");
    for (const [x, y] of [[7, 0], [8, 0], [5, 1], [7, 1], [8, 1], [10, 1], [6, 2], [7, 2], [8, 2], [9, 2], [7, 3], [8, 3], [6, 3], [9, 3], [6, 4], [7, 4], [8, 4], [9, 4]]) {
      t.set(x, y, y > 2 ? g : g2);
    }
    for (let y = 5; y <= 14; y++) {
      for (let x = 3; x <= 12; x++) {
        const dx = (x - 7.5) / 4.2, dy = (y - 9.5) / 4.8;
        if (dx * dx + dy * dy > 1) continue;
        const a = (x + y) % 4, b = (x - y + 16) % 4;
        let c = a === 0 && b === 0 ? hex("#8a5a1a") : a === 0 || b === 0 ? hex("#c98a1e") : hex("#f0bc38");
        if (dx > 0.55) c = shade(c, 0.86);
        t.set(x, y, c);
      }
    }
    t.outline(hex("#4a3410"));
  };
  GEN[T.INGOT] = (t) => {
    for (let y = 5; y <= 11; y++) {
      const x0 = y === 5 ? 5 : 4, x1 = y === 5 ? 11 : 12;
      for (let x = x0; x <= x1; x++) t.set(x, y, hex(y <= 7 ? "#f2f5f8" : y <= 9 ? "#c9d0d8" : "#9aa3ad"));
    }
    t.outline(hex("#3a4048"));
  };
  function canvasOf(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function downsample(src, tileSize) {
    const step = TILE_PX / tileSize;
    const W = ATLAS_TILES * tileSize;
    const out = new Uint8Array(W * W * 4);
    for (let ty = 0; ty < ATLAS_TILES; ty++) {
      for (let tx = 0; tx < ATLAS_TILES; tx++) {
        for (let py = 0; py < tileSize; py++) {
          for (let px = 0; px < tileSize; px++) {
            let r = 0, g = 0, b = 0, a = 0, solid = 0;
            for (let j = 0; j < step; j++) {
              for (let i = 0; i < step; i++) {
                const k = ((ty * TILE_PX + py * step + j) * A + tx * TILE_PX + px * step + i) * 4;
                const al = src[k + 3];
                r += src[k] * al;
                g += src[k + 1] * al;
                b += src[k + 2] * al;
                a += al;
                if (al >= 128) solid++;
              }
            }
            const o = ((ty * tileSize + py) * W + tx * tileSize + px) * 4;
            if (a > 0) {
              out[o] = r / a;
              out[o + 1] = g / a;
              out[o + 2] = b / a;
            }
            out[o + 3] = solid / (step * step) > 0.35 ? 255 : 0;
          }
        }
      }
    }
    return out;
  }
  function buildTextures() {
    const atlas = new Uint8Array(A * A * 4);
    const tiles = [];
    for (let i = 0; i < ATLAS_TILES * ATLAS_TILES; i++) {
      const t = new Tile();
      if (GEN[i]) GEN[i](t, mulberry32(1e3 + i * 77));
      tiles.push(t);
      const tx = i % ATLAS_TILES * TILE_PX, ty = (i / ATLAS_TILES | 0) * TILE_PX;
      for (let r = 0; r < TILE_PX; r++) atlas.set(t.d.subarray(r * TILE_PX * 4, (r + 1) * TILE_PX * 4), ((ty + r) * A + tx) * 4);
    }
    const mips = [{ size: A, data: atlas }];
    for (let level = 1; level <= 4; level++) {
      const size = A >> level;
      mips.push({ size, data: downsample(atlas, TILE_PX >> level) });
    }
    for (let level = 5; level <= 8; level++) {
      const size = A >> level;
      const data = new Uint8Array(size * size * 4);
      for (let i = 0; i < size * size; i++) {
        data[i * 4] = 120;
        data[i * 4 + 1] = 150;
        data[i * 4 + 2] = 110;
        data[i * 4 + 3] = 255;
      }
      mips.push({ size, data });
    }
    const tileCache = /* @__PURE__ */ new Map();
    function tileCanvas(i) {
      if (!tileCache.has(i)) {
        const c = canvasOf(TILE_PX, TILE_PX);
        const ctx = c.getContext("2d");
        const img = ctx.createImageData(TILE_PX, TILE_PX);
        img.data.set(tiles[i].d);
        ctx.putImageData(img, 0, 0);
        tileCache.set(i, c);
      }
      return tileCache.get(i);
    }
    function shadedTile(i, dark) {
      const c = canvasOf(TILE_PX, TILE_PX);
      const ctx = c.getContext("2d");
      ctx.drawImage(tileCanvas(i), 0, 0);
      if (dark > 0) {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = `rgba(0,0,0,${dark})`;
        ctx.fillRect(0, 0, TILE_PX, TILE_PX);
      }
      return c;
    }
    const iconCache = /* @__PURE__ */ new Map();
    function itemIcon(id) {
      if (iconCache.has(id)) return iconCache.get(id);
      const it = ITEMS[id];
      const S = 32;
      const c = canvasOf(S, S);
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      if (it && it.block) {
        const b = BLOCKS[it.block];
        if (b.render === 3) {
          ctx.drawImage(tileCanvas(b.tex[0]), 0, 0, S, S);
        } else {
          ctx.setTransform(1, 0.5, -1, 0.5, 16, 0);
          ctx.drawImage(shadedTile(b.tex[0], 0), 0, 0);
          ctx.setTransform(1, 0.5, 0, 1, 0, 8);
          ctx.drawImage(shadedTile(b.tex[2], 0.22), 0, 0);
          ctx.setTransform(1, -0.5, 0, 1, 16, 16);
          ctx.drawImage(shadedTile(b.tex[2], 0.42), 0, 0);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
      } else if (it && it.icon != null) {
        ctx.drawImage(tileCanvas(it.icon), 0, 0, S, S);
      }
      const url = c.toDataURL();
      iconCache.set(id, url);
      return url;
    }
    function heart(kind) {
      const rows = [".##...##.", "#..#.#..#", "#...#...#", "#.......#", "#.......#", ".#.....#.", "..#...#..", "...#.#...", "....#...."];
      const c = canvasOf(9, 9);
      const ctx = c.getContext("2d");
      rows.forEach((row, y) => {
        for (let x = 0; x < 9; x++) {
          if (row[x] === ".") continue;
          let col = "#5a0c0c";
          if (row[x] === ".") col = kind === "empty" ? "#3a1414" : kind === "half" && x >= 4 ? "#3a1414" : "#e02828";
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      });
      if (kind !== "empty") {
        ctx.fillStyle = "#ff8a8a";
        ctx.fillRect(1, 1, 1, 1);
        if (kind === "full") ctx.fillRect(2, 1, 1, 1);
      }
      return c.toDataURL();
    }
    return { atlas, mips, tileCanvas, itemIcon, heart, tiles };
  }

  // src/world.js
  var World = class {
    constructor(seed) {
      this.seed = seed | 0;
      this.size = WORLD_SIZE;
      this.height = WORLD_HEIGHT;
      this.chunks = WORLD_CHUNKS;
      this.data = new Uint8Array(this.size * this.size * this.height);
      this.top = new Uint8Array(this.size * this.size);
      this.dirty = new Uint8Array(this.chunks * this.chunks);
      this.flow = [];
      this.flowTimer = 0;
      this.spawn = null;
      this.generate();
    }
    idx(x, y, z) {
      return (y * this.size + z) * this.size + x;
    }
    inBounds(x, y, z) {
      return x >= 0 && z >= 0 && y >= 0 && x < this.size && z < this.size && y < this.height;
    }
    get(x, y, z) {
      if (y < 0) return B.BEDROCK;
      if (y >= this.height) return B.AIR;
      if (x < 0 || z < 0 || x >= this.size || z >= this.size) return y <= SEA_LEVEL ? B.WATER : B.AIR;
      return this.data[(y * this.size + z) * this.size + x];
    }
    isSolid(x, y, z) {
      return SOLID[this.get(x, y, z)] === 1;
    }
    topAt(x, z) {
      if (x < 0) x = 0;
      else if (x >= this.size) x = this.size - 1;
      if (z < 0) z = 0;
      else if (z >= this.size) z = this.size - 1;
      return this.top[x + z * this.size];
    }
    // Highest solid block a mob or item can stand on (leaves and bamboo excluded).
    groundAt(x, z) {
      const xi = Math.floor(x), zi = Math.floor(z);
      for (let y = this.height - 1; y > 0; y--) {
        const b = this.get(xi, y, zi);
        if (SOLID[b] && b !== B.LEAVES && b !== B.BAMBOO) return y;
      }
      return 0;
    }
    markDirty(x, z) {
      const c0 = Math.max(0, x - 1 >> 4), c1 = Math.min(this.chunks - 1, x + 1 >> 4);
      const d0 = Math.max(0, z - 1 >> 4), d1 = Math.min(this.chunks - 1, z + 1 >> 4);
      for (let cz = d0; cz <= d1; cz++) for (let cx = c0; cx <= c1; cx++) this.dirty[cx + cz * this.chunks] = 1;
    }
    set(x, y, z, id) {
      if (!this.inBounds(x, y, z)) return false;
      const i = this.idx(x, y, z);
      const old = this.data[i];
      if (old === id) return false;
      this.data[i] = id;
      const col = x + z * this.size;
      if (LIGHT_BLOCK[id]) {
        if (y > this.top[col]) this.top[col] = y;
      } else if (y === this.top[col]) {
        let t = y;
        while (t > 0 && !LIGHT_BLOCK[this.data[this.idx(x, t, z)]]) t--;
        this.top[col] = t;
      }
      this.markDirty(x, z);
      if (SOLID[old] && !SOLID[id] && id !== B.WATER && y <= SEA_LEVEL) this.queueFlood(x, y, z);
      return true;
    }
    queueFlood(x, y, z) {
      if (this.get(x, y + 1, z) === B.WATER || this.get(x + 1, y, z) === B.WATER || this.get(x - 1, y, z) === B.WATER || this.get(x, y, z + 1) === B.WATER || this.get(x, y, z - 1) === B.WATER) {
        this.flow.push(x, y, z);
      }
    }
    // Spread queued water a few cells at a time so flooding is visible.
    updateWater(dt) {
      this.flowTimer -= dt;
      if (this.flowTimer > 0 || this.flow.length === 0) return;
      this.flowTimer = 0.12;
      let budget = 24;
      const f = this.flow;
      while (budget-- > 0 && f.length) {
        const z = f.pop(), y = f.pop(), x = f.pop();
        if (!this.inBounds(x, y, z)) continue;
        const cur = this.get(x, y, z);
        if (SOLID[cur] || cur === B.WATER) continue;
        this.data[this.idx(x, y, z)] = B.WATER;
        this.markDirty(x, z);
        const push = (nx, ny, nz) => {
          if (ny < 0 || ny > SEA_LEVEL) return;
          const b = this.get(nx, ny, nz);
          if (b !== B.WATER && !SOLID[b]) f.push(nx, ny, nz);
        };
        push(x + 1, y, z);
        push(x - 1, y, z);
        push(x, y, z + 1);
        push(x, y, z - 1);
        push(x, y - 1, z);
      }
    }
    // -------------------------------------------------------------------------
    generate() {
      const S = this.size, H = this.height, seed = this.seed, data = this.data;
      const hmap = new Uint8Array(S * S);
      const half = S / 2;
      for (let z = 0; z < S; z++) {
        for (let x = 0; x < S; x++) {
          const nx = (x - half) / half, nz = (z - half) / half;
          const r = Math.hypot(nx, nz);
          const wob = fbm2(x * 0.035, z * 0.035, seed + 11, 3);
          const rr = r + (wob - 0.5) * 0.24;
          const edge = 1 - smoothstep(0.6, 0.86, rr);
          const base = fbm2(x * 0.018, z * 0.018, seed, 4);
          const hills = fbm2(x * 0.05, z * 0.05, seed + 5, 3);
          const mtn = smoothstep(0.52, 0.78, fbm2(x * 0.013, z * 0.013, seed + 23, 2));
          let h = SEA_LEVEL - 7 + edge * (8 + base * 10 + hills * 6 + mtn * 26 * edge);
          h = Math.max(4, Math.min(H - 8, Math.floor(h)));
          hmap[x + z * S] = h;
          const beach = h <= SEA_LEVEL + 1;
          const rocky = h > SEA_LEVEL + 21 + (hills - 0.5) * 8;
          for (let y = 0; y <= h; y++) {
            let b;
            if (y === 0) b = B.BEDROCK;
            else if (y < h - 3) b = B.STONE;
            else if (y < h) b = beach ? B.SAND : rocky ? B.STONE : B.DIRT;
            else b = beach ? B.SAND : rocky ? B.STONE : B.GRASS;
            data[this.idx(x, y, z)] = b;
          }
          for (let y = h + 1; y <= SEA_LEVEL; y++) data[this.idx(x, y, z)] = B.WATER;
        }
      }
      const rnd = mulberry32(seed ^ 20973);
      for (let v = 0; v < 320; v++) {
        let x = rnd() * S | 0, z = rnd() * S | 0;
        const y0 = rnd() < 0.65 ? Math.max(2, hmap[x + z * S] - 1 - (rnd() * 9 | 0)) : 2 + (rnd() * (SEA_LEVEL + 10) | 0);
        const len = 3 + (rnd() * 5 | 0);
        for (let s = 0; s < len; s++) {
          const y = y0 + (rnd() * 3 | 0) - 1;
          if (this.inBounds(x, y, z) && data[this.idx(x, y, z)] === B.STONE) data[this.idx(x, y, z)] = B.IRON_ORE;
          const d = rnd() * 6 | 0;
          if (d === 0) x++;
          else if (d === 1) x--;
          else if (d === 2) z++;
          else if (d === 3) z--;
        }
      }
      const occupied = new Uint8Array(S * S);
      for (let z = 3; z < S - 3; z++) {
        for (let x = 3; x < S - 3; x++) {
          const h = hmap[x + z * S];
          if (data[this.idx(x, h, z)] !== B.GRASS) continue;
          const f = fbm2(x * 0.03, z * 0.03, seed + 41, 2);
          const p = f > 0.54 ? 0.02 : 4e-3;
          if (hash2(x, z, seed + 91) >= p) continue;
          let clear = true;
          for (let dz = -2; dz <= 2 && clear; dz++) for (let dx = -2; dx <= 2; dx++) if (occupied[x + dx + (z + dz) * S]) {
            clear = false;
            break;
          }
          if (!clear) continue;
          occupied[x + z * S] = 1;
          const th = 4 + Math.floor(hash2(x, z, seed + 92) * 3);
          const top = h + th;
          for (let dy = -2; dy <= 1; dy++) {
            const r = dy <= -1 ? 2 : 1;
            for (let dz = -r; dz <= r; dz++) {
              for (let dx = -r; dx <= r; dx++) {
                const corner = Math.abs(dx) === r && Math.abs(dz) === r;
                if (corner && (r === 1 || hash3(x + dx, top + dy, z + dz, seed + 93) < 0.55)) continue;
                const yy = top + dy;
                if (dx === 0 && dz === 0 && dy <= 0) continue;
                if (this.inBounds(x + dx, yy, z + dz) && data[this.idx(x + dx, yy, z + dz)] === B.AIR) data[this.idx(x + dx, yy, z + dz)] = B.LEAVES;
              }
            }
          }
          for (let y = h + 1; y <= top; y++) data[this.idx(x, y, z)] = B.LOG;
          data[this.idx(x, h, z)] = B.DIRT;
        }
      }
      for (let z = 2; z < S - 2; z++) {
        for (let x = 2; x < S - 2; x++) {
          const h = hmap[x + z * S];
          if (data[this.idx(x, h, z)] !== B.GRASS || occupied[x + z * S]) continue;
          const g = fbm2(x * 0.045, z * 0.045, seed + 57, 2);
          const r = hash2(x, z, seed + 61);
          if (g < 0.4 && r < 0.13) {
            const bh = 2 + Math.floor(hash2(x, z, seed + 62) * 4);
            for (let y = h + 1; y <= h + bh; y++) data[this.idx(x, y, z)] = B.BAMBOO;
          } else if (r < 0.15) {
            data[this.idx(x, h + 1, z)] = B.TALL_GRASS;
          } else if (r < 0.168) {
            data[this.idx(x, h + 1, z)] = hash2(x, z, seed + 63) < 0.5 ? B.FLOWER_RED : B.FLOWER_YELLOW;
          }
        }
      }
      this.recomputeTops();
      this.dirty.fill(1);
      const c = S >> 1;
      const open = (x, z) => {
        const hh = hmap[x + z * S];
        if (data[this.idx(x, hh, z)] !== B.GRASS || occupied[x + z * S]) return false;
        for (let y = hh + 1; y <= hh + 9; y++) {
          const b = data[this.idx(x, y, z)];
          if (b !== B.AIR && b !== B.TALL_GRASS && b !== B.FLOWER_RED && b !== B.FLOWER_YELLOW) return false;
        }
        return true;
      };
      let best = null, bestD = Infinity;
      for (let z = 10; z < S - 10; z += 2) {
        for (let x = 10; x < S - 10; x += 2) {
          const h = hmap[x + z * S];
          if (h < SEA_LEVEL + 1) continue;
          let ok = true, lo = h, hi = h;
          for (let dz = -5; dz <= 5 && ok; dz++) {
            for (let dx = -5; dx <= 5; dx++) {
              if (!open(x + dx, z + dz)) {
                ok = false;
                break;
              }
              const hh = hmap[x + dx + (z + dz) * S];
              if (hh < lo) lo = hh;
              if (hh > hi) hi = hh;
            }
          }
          if (!ok || hi - lo > 2) continue;
          const d = Math.hypot(x - c, z - c);
          if (d < bestD) {
            bestD = d;
            best = { x: x + 0.5, y: h + 1, z: z + 0.5 };
          }
        }
      }
      if (best) {
        let yaw = 0, bestSum = Infinity;
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2;
          let sum = 0;
          for (const dist of [6, 10, 14, 18, 24]) {
            const x = Math.floor(best.x - Math.sin(a) * dist), z = Math.floor(best.z - Math.cos(a) * dist);
            sum += Math.max(0, this.top[x + z * S] - best.y + 1) * (dist < 12 ? 2 : 1);
          }
          if (sum < bestSum) {
            bestSum = sum;
            yaw = a;
          }
        }
        best.yaw = yaw;
        this.spawn = best;
      }
      for (let rad = 0; rad < 60 && !this.spawn; rad++) {
        for (let dz = -rad; dz <= rad && !best; dz++) {
          for (let dx = -rad; dx <= rad; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dz)) !== rad) continue;
            const x = c + dx, z = c + dz;
            for (let y = H - 2; y > SEA_LEVEL; y--) {
              const b = data[this.idx(x, y, z)];
              if (b === B.AIR || !SOLID[b]) continue;
              if (b === B.GRASS && data[this.idx(x, y + 1, z)] !== B.LEAVES && !SOLID[data[this.idx(x, y + 1, z)]]) best = { x: x + 0.5, y: y + 1, z: z + 0.5 };
              break;
            }
            if (best) break;
          }
        }
      }
      if (best) this.spawn = best;
      if (this.spawn.yaw == null) this.spawn.yaw = 0;
    }
    recomputeTops() {
      const S = this.size;
      for (let z = 0; z < S; z++) {
        for (let x = 0; x < S; x++) {
          let t = this.height - 1;
          while (t > 0 && !LIGHT_BLOCK[this.data[this.idx(x, t, z)]]) t--;
          this.top[x + z * S] = t;
        }
      }
    }
  };

  // src/mesher.js
  var VERT_BYTES = 28;
  var P = CHUNK + 2;
  var PY = WORLD_HEIGHT + 2;
  var LAYER = P * P;
  var Builder = class {
    constructor(cap = 8192) {
      this.cap = cap;
      this.buf = new ArrayBuffer(cap * VERT_BYTES);
      this.f = new Float32Array(this.buf);
      this.u8 = new Uint8Array(this.buf);
      this.n = 0;
    }
    ensure(extra) {
      if (this.n + extra <= this.cap) return;
      let cap = this.cap;
      while (this.n + extra > cap) cap *= 2;
      const nb = new ArrayBuffer(cap * VERT_BYTES);
      new Uint8Array(nb).set(this.u8);
      this.buf = nb;
      this.f = new Float32Array(nb);
      this.u8 = new Uint8Array(nb);
      this.cap = cap;
    }
    vert(x, y, z, u, v, r, g, b, a) {
      const i = this.n * 7;
      const f = this.f;
      f[i] = x;
      f[i + 1] = y;
      f[i + 2] = z;
      f[i + 3] = u;
      f[i + 4] = v;
      const j = this.n * VERT_BYTES + 20;
      const c = this.u8;
      c[j] = r;
      c[j + 1] = g;
      c[j + 2] = b;
      c[j + 3] = a;
      this.n++;
    }
    // Quad from four corners (counter-clockwise seen from the front), with a texture rect.
    quad(p, u0, v0, u1, v1, r, g, b, a) {
      this.ensure(6);
      const ux = [u0, u1, u1, u0], vy = [v1, v1, v0, v0];
      for (let k = 0; k < 6; k++) {
        const c = k < 3 ? k : k === 3 ? 0 : k === 4 ? 2 : 3;
        this.vert(p[c * 3], p[c * 3 + 1], p[c * 3 + 2], ux[c], vy[c], r, g, b, a);
      }
    }
    // Same quad wound the other way (used for two-sided plant sprites).
    quadBack(p, u0, v0, u1, v1, r, g, b, a) {
      this.ensure(6);
      const ux = [u0, u0, u1, u1], vy = [v1, v0, v0, v1];
      const order = [0, 3, 2, 0, 2, 1];
      for (let k = 0; k < 6; k++) {
        const c = order[k];
        this.vert(p[c * 3], p[c * 3 + 1], p[c * 3 + 2], ux[c], vy[c], r, g, b, a);
      }
    }
    reset() {
      this.n = 0;
    }
    bytes() {
      return this.u8.subarray(0, this.n * VERT_BYTES);
    }
  };
  var FACES = [
    { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: 0.8 },
    { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: 0.8 },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 1 },
    { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: 0.5 },
    { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.66 },
    { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.66 }
  ];
  var NOFF = [1, -1, LAYER, -LAYER, P, -P];
  var AO_OFF = new Int32Array(6 * 4 * 3);
  for (let f = 0; f < 6; f++) {
    const n = FACES[f].n;
    const a = n[0] ? 0 : n[1] ? 1 : 2;
    const t1 = (a + 1) % 3, t2 = (a + 2) % 3;
    for (let k = 0; k < 4; k++) {
      const c = FACES[f].c[k];
      const d = [n[0], n[1], n[2]];
      const o1 = d.slice(), o2 = d.slice(), o3 = d.slice();
      o1[t1] += c[t1] * 2 - 1;
      o2[t2] += c[t2] * 2 - 1;
      o3[t1] += c[t1] * 2 - 1;
      o3[t2] += c[t2] * 2 - 1;
      const off = (o) => o[0] + o[1] * LAYER + o[2] * P;
      AO_OFF.set([off(o1), off(o2), off(o3)], (f * 4 + k) * 3);
    }
  }
  var AO_OCC = new Uint8Array(256);
  for (let i = 0; i < 256; i++) AO_OCC[i] = OPAQUE[i] || RENDER_OF[i] === RENDER.CUTOUT ? 1 : 0;
  var AO_LUT = [0.5, 0.68, 0.84, 1];
  var E = 12e-4;
  var U0 = new Float32Array(256);
  var V0 = new Float32Array(256);
  var U1 = new Float32Array(256);
  var V1 = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const tx = i % 16, ty = i / 16 | 0;
    U0[i] = tx / 16 + E;
    V0[i] = ty / 16 + E;
    U1[i] = (tx + 1) / 16 - E;
    V1[i] = (ty + 1) / 16 - E;
  }
  var tileUV = (tile) => [U0[tile], V0[tile], U1[tile], V1[tile]];
  var pad = new Uint8Array(P * P * PY);
  var quadPts = new Float32Array(12);
  var AO = new Uint8Array(4);
  function emitFace(b, x, y, z, f, tile, light, drop) {
    const base = (y + 1) * LAYER + (z + 1) * P + (x + 1) + NOFF[f];
    const face = FACES[f];
    for (let k = 0; k < 4; k++) {
      const o = (f * 4 + k) * 3;
      const s1 = AO_OCC[pad[base + AO_OFF[o]]];
      const s2 = AO_OCC[pad[base + AO_OFF[o + 1]]];
      const s3 = AO_OCC[pad[base + AO_OFF[o + 2]]];
      AO[k] = s1 && s2 ? 0 : 3 - (s1 + s2 + s3);
    }
    const sh = face.shade * light;
    b.ensure(6);
    const u0 = U0[tile], v0 = V0[tile], u1 = U1[tile], v1 = V1[tile];
    const flip = AO[0] + AO[2] < AO[1] + AO[3];
    for (let k = 0; k < 6; k++) {
      const c = flip ? k < 3 ? k + 1 : k === 3 ? 1 : k === 4 ? 3 : 0 : k < 3 ? k : k === 3 ? 0 : k === 4 ? 2 : 3;
      const cc = face.c[c];
      const col = Math.round(255 * sh * AO_LUT[AO[c]]);
      const cy = cc[1];
      b.vert(x + cc[0], y + cy - (cy && drop ? drop : 0), z + cc[2], c === 0 || c === 3 ? u0 : u1, c < 2 ? v1 : v0, col, col, col, 255);
    }
  }
  function meshChunk(world, cx, cz) {
    const x0 = cx * CHUNK, z0 = cz * CHUNK;
    const H = WORLD_HEIGHT, S = world.size;
    const opaque = new Builder(4096);
    const trans = new Builder(1024);
    for (let y = -1; y <= H; y++) {
      for (let z = -1; z <= CHUNK; z++) {
        const row = (y + 1) * LAYER + (z + 1) * P;
        for (let x = -1; x <= CHUNK; x++) pad[row + x + 1] = world.get(x0 + x, y, z0 + z);
      }
    }
    for (let z = 0; z < CHUNK; z++) {
      for (let x = 0; x < CHUNK; x++) {
        let yMax = H - 1;
        while (yMax > 0 && pad[(yMax + 1) * LAYER + (z + 1) * P + x + 1] === 0) yMax--;
        const top = world.top[x0 + x + (z0 + z) * S];
        for (let y = 0; y <= yMax; y++) {
          const at = (y + 1) * LAYER + (z + 1) * P + x + 1;
          const id = pad[at];
          if (id === 0) continue;
          const kind = RENDER_OF[id];
          const bd = BLOCKS[id];
          const wx = x0 + x, wz = z0 + z;
          if (kind === RENDER.CROSS) {
            const lit = y > top ? 1 : Math.max(0.4, 1 - (top - y) * 0.09);
            const col = Math.round(255 * lit);
            const jx = (hash2(wx, wz, 5) - 0.5) * 0.3, jz = (hash2(wx, wz, 6) - 0.5) * 0.3;
            const a = 0.15, c = 0.85;
            const u0 = U0[bd.tex[0]], v0 = V0[bd.tex[0]], u1 = U1[bd.tex[0]], v1 = V1[bd.tex[0]];
            const q = quadPts;
            q[0] = wx + a + jx;
            q[1] = y;
            q[2] = wz + a + jz;
            q[3] = wx + c + jx;
            q[4] = y;
            q[5] = wz + c + jz;
            q[6] = wx + c + jx;
            q[7] = y + 1;
            q[8] = wz + c + jz;
            q[9] = wx + a + jx;
            q[10] = y + 1;
            q[11] = wz + a + jz;
            opaque.quad(q, u0, v0, u1, v1, col, col, col, 255);
            opaque.quadBack(q, u0, v0, u1, v1, col, col, col, 255);
            q[2] = wz + c + jz;
            q[5] = wz + a + jz;
            q[8] = wz + a + jz;
            q[11] = wz + c + jz;
            opaque.quad(q, u0, v0, u1, v1, col, col, col, 255);
            opaque.quadBack(q, u0, v0, u1, v1, col, col, col, 255);
            continue;
          }
          if (kind === RENDER.BAMBOO) {
            const lit = y > top ? 1 : Math.max(0.4, 1 - (top - y) * 0.09);
            const ins = 0.28;
            const q = quadPts;
            const tile = bd.tex[2];
            const tu = U0[tile] + 2.5 / 256, tv0 = V0[tile], tu1 = U1[tile] - 2.5 / 256, tv1 = V1[tile];
            for (const f of [0, 1, 4, 5]) {
              const face = FACES[f];
              const col = Math.round(255 * face.shade * lit);
              for (let k = 0; k < 4; k++) {
                const cc = face.c[k];
                q[k * 3] = wx + (cc[0] ? 1 - ins : ins);
                q[k * 3 + 1] = y + cc[1];
                q[k * 3 + 2] = wz + (cc[2] ? 1 - ins : ins);
              }
              opaque.quad(q, tu, tv0, tu1, tv1, col, col, col, 255);
            }
            if (pad[at + LAYER] !== id) {
              const col = Math.round(255 * lit);
              q[0] = wx + ins;
              q[1] = y + 1;
              q[2] = wz + 1 - ins;
              q[3] = wx + 1 - ins;
              q[4] = y + 1;
              q[5] = wz + 1 - ins;
              q[6] = wx + 1 - ins;
              q[7] = y + 1;
              q[8] = wz + ins;
              q[9] = wx + ins;
              q[10] = y + 1;
              q[11] = wz + ins;
              opaque.quad(q, U0[bd.tex[0]], V0[bd.tex[0]], U1[bd.tex[0]], V1[bd.tex[0]], col, col, col, 255);
            }
            continue;
          }
          const builder = kind === RENDER.LIQUID || kind === RENDER.GLASS ? trans : opaque;
          for (let f = 0; f < 6; f++) {
            const n = pad[at + NOFF[f]];
            if (OPAQUE[n]) continue;
            if (kind !== RENDER.CUBE && n === id) continue;
            const fx = wx + FACES[f].n[0], fy = y + FACES[f].n[1], fz = wz + FACES[f].n[2];
            const t = world.topAt(fx, fz);
            const light = fy > t ? 1 : Math.max(0.4, 1 - (t - fy) * 0.09);
            const tile = f === 2 ? bd.tex[0] : f === 3 ? bd.tex[1] : bd.tex[2];
            let drop = 0;
            if (kind === RENDER.LIQUID && pad[at + LAYER] !== id) drop = 0.125;
            emitFace(builder, wx, y, wz, f, tile, light, drop);
          }
        }
      }
    }
    return { opaque, trans };
  }

  // src/batch.js
  var pts = new Float32Array(12);
  var tr = new Float32Array(24);
  var LX = 0.3;
  var LY = 0.9;
  var LZ = 0.3;
  var WHITE = tileUV(T.WHITE);
  var Batch = class extends Builder {
    constructor(cap = 16384) {
      super(cap);
      this.m = m4.create();
    }
    // Box [x0..x1] x [y0..y1] x [z0..z1] in the local space of matrix m.
    // tiles: null (white), a tile index, or an array of six tile indices (face order
    // +x, -x, +y, -y, +z, -z). uv optionally overrides the texture rect.
    box(m, x0, y0, z0, x1, y1, z1, tiles, r, g, b, a = 255, uv = null, soft = false) {
      for (let i = 0; i < 8; i++) {
        const cx = i & 1 ? x1 : x0, cy = i & 2 ? y1 : y0, cz = i & 4 ? z1 : z0;
        m4.transformPoint(m, cx, cy, cz, pts);
        tr[i * 3] = pts[0];
        tr[i * 3 + 1] = pts[1];
        tr[i * 3 + 2] = pts[2];
      }
      for (let f = 0; f < 6; f++) {
        const c = FACES[f].c;
        for (let k = 0; k < 4; k++) {
          const i = (c[k][0] ? 1 : 0) | (c[k][1] ? 2 : 0) | (c[k][2] ? 4 : 0);
          pts[k * 3] = tr[i * 3];
          pts[k * 3 + 1] = tr[i * 3 + 1];
          pts[k * 3 + 2] = tr[i * 3 + 2];
        }
        const ax = pts[3] - pts[0], ay = pts[4] - pts[1], az = pts[5] - pts[2];
        const bx = pts[6] - pts[0], by = pts[7] - pts[1], bz = pts[8] - pts[2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1;
        const lam = (nx * LX + ny * LY + nz * LZ) / l;
        let s = soft ? 0.86 + 0.14 * lam : 0.66 + 0.34 * lam;
        if (s < 0.42) s = 0.42;
        if (s > 1) s = 1;
        const t = uv ? Array.isArray(uv[0]) ? uv[f] : uv : tiles == null ? WHITE : tileUV(Array.isArray(tiles) ? tiles[f] : tiles);
        const cr = Math.min(255, r * s), cg = Math.min(255, g * s), cb = Math.min(255, b * s);
        this.quad(pts, t[0], t[1], t[2], t[3], cr, cg, cb, a);
      }
    }
    // Camera-facing quad. (rx,ry,rz) and (ux,uy,uz) are the camera right and up vectors.
    billboard(px, py, pz, hw, hh, rx, ry, rz, ux, uy, uz, uv, r, g, b, a) {
      const p = pts;
      p[0] = px - rx * hw - ux * hh;
      p[1] = py - ry * hw - uy * hh;
      p[2] = pz - rz * hw - uz * hh;
      p[3] = px + rx * hw - ux * hh;
      p[4] = py + ry * hw - uy * hh;
      p[5] = pz + rz * hw - uz * hh;
      p[6] = px + rx * hw + ux * hh;
      p[7] = py + ry * hw + uy * hh;
      p[8] = pz + rz * hw + uz * hh;
      p[9] = px - rx * hw + ux * hh;
      p[10] = py - ry * hw + uy * hh;
      p[11] = pz - rz * hw + uz * hh;
      this.quad(p, uv[0], uv[1], uv[2], uv[3], r, g, b, a);
    }
  };

  // src/renderer.js
  var VS = `
attribute vec3 aPos;
attribute vec2 aUV;
attribute vec4 aColor;
uniform mat4 uVP;
uniform vec3 uCam;
uniform vec3 uOffset;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUV;
varying vec4 vColor;
varying float vFog;
void main() {
  vec3 p = aPos + uOffset;
  gl_Position = uVP * vec4(p, 1.0);
  vUV = aUV;
  vColor = aColor;
  vFog = clamp((distance(p, uCam) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
}`;
  var FS = `
precision mediump float;
uniform sampler2D uTex;
uniform vec3 uFogColor;
uniform float uLight;
uniform float uCutoff;
uniform float uFogOn;
varying vec2 vUV;
varying vec4 vColor;
varying float vFog;
void main() {
  vec4 t = texture2D(uTex, vUV);
  if (t.a < uCutoff) discard;
  vec3 c = t.rgb * vColor.rgb * uLight;
  c = mix(c, uFogColor, vFog * uFogOn);
  gl_FragColor = vec4(c, t.a * vColor.a);
}`;
  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("Shader: " + gl.getShaderInfoLog(s));
    return s;
  }
  var Renderer = class {
    constructor(canvas, tex, opts = {}) {
      this.canvas = canvas;
      const gl = canvas.getContext("webgl", {
        antialias: !!opts.antialias,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: "high-performance"
      });
      if (!gl) throw new Error("WebGL is not available in this browser.");
      this.gl = gl;
      this.scale = opts.scale || 1;
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(prog, 0, "aPos");
      gl.bindAttribLocation(prog, 1, "aUV");
      gl.bindAttribLocation(prog, 2, "aColor");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("Program: " + gl.getProgramInfoLog(prog));
      this.prog = prog;
      this.u = {};
      for (const n of ["uVP", "uCam", "uOffset", "uFogNear", "uFogFar", "uTex", "uFogColor", "uLight", "uCutoff", "uFogOn"]) {
        this.u[n] = gl.getUniformLocation(prog, n);
      }
      this.atlas = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.atlas);
      for (let level = 0; level < tex.mips.length; level++) {
        const m = tex.mips[level];
        gl.texImage2D(gl.TEXTURE_2D, level, gl.RGBA, m.size, m.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, m.data);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.chunks = new Array(WORLD_CHUNKS * WORLD_CHUNKS).fill(null);
      this.order = [];
      for (let i = 0; i < this.chunks.length; i++) this.order.push(i);
      this.dist = new Float32Array(this.chunks.length);
      this.batch = new Batch(32768);
      this.fxBatch = new Batch(256);
      this.handBatch = new Batch(1024);
      this.skyBatch = new Batch(64);
      this.proj = m4.create();
      this.view = m4.create();
      this.vp = m4.create();
      this.handProj = m4.create();
      this.planes = new Float32Array(24);
      this.right = [1, 0, 0];
      this.up = [0, 1, 0];
      this.fwd = [0, 0, -1];
      this.stats = { chunks: 0, verts: 0 };
      this.buildClouds();
      this.buildSea();
      this.resize();
    }
    resize() {
      const c = this.canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.scale;
      const w = Math.max(1, Math.floor(c.clientWidth * dpr));
      const h = Math.max(1, Math.floor(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }
    bindBuffer(buf) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, VERT_BYTES, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, VERT_BYTES, 12);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, VERT_BYTES, 20);
    }
    upload(batch, usage) {
      const gl = this.gl;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, batch.bytes(), usage || gl.STATIC_DRAW);
      return buf;
    }
    // Draw a batch that changes every frame, reusing one buffer per batch.
    drawBatch(batch, key) {
      const gl = this.gl;
      let buf = this[key];
      if (!buf) buf = this[key] = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, batch.bytes(), gl.DYNAMIC_DRAW);
      this.bindBuffer(buf);
      gl.drawArrays(gl.TRIANGLES, 0, batch.n);
    }
    setChunkMesh(index, mesh) {
      const gl = this.gl;
      const old = this.chunks[index];
      if (old) {
        if (old.vbo) gl.deleteBuffer(old.vbo);
        if (old.tvbo) gl.deleteBuffer(old.tvbo);
      }
      const c = { vbo: null, n: 0, tvbo: null, tn: 0 };
      if (mesh.opaque.n) {
        c.vbo = this.upload(mesh.opaque);
        c.n = mesh.opaque.n;
      }
      if (mesh.trans.n) {
        c.tvbo = this.upload(mesh.trans);
        c.tn = mesh.trans.n;
      }
      this.chunks[index] = c;
    }
    // Flat cloud layer made of boxes, tiled around the camera.
    buildClouds() {
      const N = 40, CELL = 10, TH = 3;
      const b = new Batch(16384);
      const m = m4.create();
      const isCloud = (i, j) => valueNoise2((i + N) % N * 0.33, (j + N) % N * 0.33, 777) > 0.57;
      const uv = tileUV(T.WHITE);
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          if (!isCloud(i, j)) continue;
          b.box(m, i * CELL, 0, j * CELL, i * CELL + CELL, TH, j * CELL + CELL, null, 255, 255, 255, 220, uv, true);
        }
      }
      this.clouds = this.upload(b);
      this.cloudVerts = b.n;
      this.cloudSpan = N * CELL;
    }
    // A ring of open sea around the island so the horizon is water, not a void.
    buildSea() {
      const S = WORLD_CHUNKS * CHUNK, R = 900, y = SEA_LEVEL + 0.875 - 0.01;
      const b = new Batch(64);
      const uv = tileUV(T.WHITE);
      const rect = (x0, z0, x1, z1) => {
        b.quad([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], uv[0], uv[1], uv[2], uv[3], 59, 111, 212, 168);
      };
      rect(-R, -R, S + R, 0);
      rect(-R, S, S + R, S + R);
      rect(-R, 0, 0, S);
      rect(S, 0, S + R, S);
      this.sea = this.upload(b);
      this.seaVerts = b.n;
    }
    // scene: { cam:{x,y,z,yaw,pitch,fov}, sky:[r,g,b], light, fogNear, fogFar, time, sunAngle }
    render(scene) {
      const gl = this.gl;
      const cam = scene.cam;
      this.resize();
      const W = this.canvas.width, H = this.canvas.height;
      gl.viewport(0, 0, W, H);
      const sky = scene.sky;
      gl.clearColor(sky[0], sky[1], sky[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      m4.perspective(this.proj, cam.fov, W / H, 0.08, 420);
      m4.view(this.view, cam.x, cam.y, cam.z, cam.yaw, cam.pitch);
      m4.mul(this.vp, this.proj, this.view);
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
      this.fwd = [-sy * cp, sp, -cy * cp];
      this.right = [cy, 0, -sy];
      this.up = [this.right[1] * this.fwd[2] - this.right[2] * this.fwd[1], this.right[2] * this.fwd[0] - this.right[0] * this.fwd[2], this.right[0] * this.fwd[1] - this.right[1] * this.fwd[0]];
      const sb = this.skyBatch;
      sb.reset();
      const a = scene.sunAngle;
      const sun = [Math.cos(a), Math.sin(a), 0.35];
      const sl = Math.hypot(sun[0], sun[1], sun[2]);
      for (const [dir, tile] of [[sun, T.SUN], [[-sun[0], -sun[1], -sun[2]], T.MOON]]) {
        const k = 260 / sl;
        sb.billboard(cam.x + dir[0] * k, cam.y + dir[1] * k, cam.z + dir[2] * k, 26, 26, this.right[0], this.right[1], this.right[2], this.up[0], this.up[1], this.up[2], tileUV(tile), 255, 255, 255, 255);
      }
      gl.useProgram(this.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.atlas);
      gl.uniform1i(this.u.uTex, 0);
      gl.uniformMatrix4fv(this.u.uVP, false, this.vp);
      gl.uniform3f(this.u.uCam, cam.x, cam.y, cam.z);
      gl.uniform3f(this.u.uOffset, 0, 0, 0);
      gl.uniform3f(this.u.uFogColor, sky[0], sky[1], sky[2]);
      gl.uniform1f(this.u.uFogNear, scene.fogNear);
      gl.uniform1f(this.u.uFogFar, scene.fogFar);
      gl.uniform1f(this.u.uLight, scene.light);
      frustumPlanes(this.planes, this.vp);
      const order = this.order;
      const dist = this.dist;
      const n = WORLD_CHUNKS;
      for (let i = 0; i < order.length; i++) {
        const cx = i % n, cz = i / n | 0;
        const dx = cx * CHUNK + 8 - cam.x, dz = cz * CHUNK + 8 - cam.z;
        dist[i] = dx * dx + dz * dz;
        order[i] = i;
      }
      order.sort((p, q) => dist[p] - dist[q]);
      const visible = [];
      for (let k = 0; k < order.length; k++) {
        const i = order[k];
        const cx = i % n, cz = i / n | 0;
        if (!aabbInFrustum(this.planes, cx * CHUNK, 0, cz * CHUNK, cx * CHUNK + CHUNK, WORLD_HEIGHT, cz * CHUNK + CHUNK)) continue;
        if (this.chunks[i]) visible.push(i);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.uniform1f(this.u.uCutoff, 0.5);
      gl.uniform1f(this.u.uFogOn, 1);
      let verts = 0;
      for (const i of visible) {
        const c = this.chunks[i];
        if (!c.n) continue;
        this.bindBuffer(c.vbo);
        gl.drawArrays(gl.TRIANGLES, 0, c.n);
        verts += c.n;
      }
      if (this.batch.n) {
        this.drawBatch(this.batch, "batchBuf");
        verts += this.batch.n;
      }
      gl.depthMask(false);
      gl.uniform1f(this.u.uFogOn, 0);
      if (sb.n) this.drawBatch(sb, "skyBuf");
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      gl.uniform1f(this.u.uCutoff, 0.02);
      gl.uniform1f(this.u.uFogOn, 1);
      for (let k = visible.length - 1; k >= 0; k--) {
        const c = this.chunks[visible[k]];
        if (!c.tn) continue;
        this.bindBuffer(c.tvbo);
        gl.drawArrays(gl.TRIANGLES, 0, c.tn);
        verts += c.tn;
      }
      this.bindBuffer(this.sea);
      gl.drawArrays(gl.TRIANGLES, 0, this.seaVerts);
      const span = this.cloudSpan;
      const drift = scene.time * 1.4;
      const bx = Math.floor((cam.x - span / 2 + drift) / span) * span - drift;
      const bz = Math.floor((cam.z - span / 2) / span) * span - drift;
      this.bindBuffer(this.clouds);
      gl.uniform3f(this.u.uOffset, 0, 78, 0);
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          gl.uniform3f(this.u.uOffset, bx + i * span, 78, bz + j * span);
          gl.drawArrays(gl.TRIANGLES, 0, this.cloudVerts);
        }
      }
      gl.uniform3f(this.u.uOffset, 0, 0, 0);
      if (this.fxBatch.n) {
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-1, -2);
        this.drawBatch(this.fxBatch, "fxBuf");
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      if (this.handBatch.n) {
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(this.u.uCutoff, 0.5);
        gl.uniform1f(this.u.uFogOn, 0);
        m4.perspective(this.handProj, 1, W / H, 0.05, 10);
        gl.uniformMatrix4fv(this.u.uVP, false, this.handProj);
        gl.uniform3f(this.u.uCam, 0, 0, 0);
        this.drawBatch(this.handBatch, "handBuf");
      }
      this.stats.chunks = visible.length;
      this.stats.verts = verts;
    }
  };

  // src/physics.js
  var EPS = 1e-3;
  var GRAVITY = 28;
  function boxHits(world, x, y, z, hw, h) {
    const x0 = Math.floor(x - hw + EPS), x1 = Math.floor(x + hw - EPS);
    const y0 = Math.floor(y + EPS), y1 = Math.floor(y + h - EPS);
    const z0 = Math.floor(z - hw + EPS), z1 = Math.floor(z + hw - EPS);
    for (let yy = y0; yy <= y1; yy++) {
      for (let zz = z0; zz <= z1; zz++) {
        for (let xx = x0; xx <= x1; xx++) if (SOLID[world.get(xx, yy, zz)]) return true;
      }
    }
    return false;
  }
  function moveAxis(world, e, axis, d) {
    if (d === 0) return false;
    const p = e.pos, hw = e.hw, h = e.h;
    if (axis === 0) p.x += d;
    else if (axis === 1) p.y += d;
    else p.z += d;
    const x0 = Math.floor(p.x - hw + EPS), x1 = Math.floor(p.x + hw - EPS);
    const y0 = Math.floor(p.y + EPS), y1 = Math.floor(p.y + h - EPS);
    const z0 = Math.floor(p.z - hw + EPS), z1 = Math.floor(p.z + hw - EPS);
    let hit = false;
    for (let yy = y0; yy <= y1; yy++) {
      for (let zz = z0; zz <= z1; zz++) {
        for (let xx = x0; xx <= x1; xx++) {
          if (!SOLID[world.get(xx, yy, zz)]) continue;
          hit = true;
          if (axis === 0) p.x = d > 0 ? Math.min(p.x, xx - hw - EPS) : Math.max(p.x, xx + 1 + hw + EPS);
          else if (axis === 1) p.y = d > 0 ? Math.min(p.y, yy - h - EPS) : Math.max(p.y, yy + 1 + EPS);
          else p.z = d > 0 ? Math.min(p.z, zz - hw - EPS) : Math.max(p.z, zz + 1 + hw + EPS);
        }
      }
    }
    return hit;
  }
  function moveBody(world, e, dx, dy, dz) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.4));
    const sx = dx / steps, sy = dy / steps, sz = dz / steps;
    const res = { x: false, y: false, z: false };
    for (let i = 0; i < steps; i++) {
      if (moveAxis(world, e, 1, sy)) res.y = true;
      if (moveAxis(world, e, 0, sx)) res.x = true;
      if (moveAxis(world, e, 2, sz)) res.z = true;
    }
    return res;
  }
  function stepBody(world, e, dt) {
    if (e.inWater) {
      e.vel.y -= GRAVITY * 0.3 * dt;
      e.vel.y *= Math.max(0, 1 - 3 * dt);
    } else {
      e.vel.y -= GRAVITY * dt;
    }
    if (e.vel.y < -55) e.vel.y = -55;
    const vy = e.vel.y;
    const hit = moveBody(world, e, e.vel.x * dt, e.vel.y * dt, e.vel.z * dt);
    e.onGround = hit.y && vy < 0;
    if (hit.y) e.vel.y = 0;
    if (hit.x) e.vel.x = 0;
    if (hit.z) e.vel.z = 0;
    const p = e.pos;
    e.inWater = world.get(Math.floor(p.x), Math.floor(p.y + Math.min(e.h * 0.4, 0.7)), Math.floor(p.z)) === B.WATER;
    return hit;
  }
  function raycast(world, ox, oy, oz, dx, dy, dz, maxDist) {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity;
    const tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity;
    const tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tx = dx !== 0 ? (dx > 0 ? x + 1 - ox : ox - x) * tdx : Infinity;
    let ty = dy !== 0 ? (dy > 0 ? y + 1 - oy : oy - y) * tdy : Infinity;
    let tz = dz !== 0 ? (dz > 0 ? z + 1 - oz : oz - z) * tdz : Infinity;
    let nx = 0, ny = 0, nz = 0, t = 0;
    for (let i = 0; i < 256; i++) {
      const id = world.get(x, y, z);
      if (id !== B.AIR && id !== B.WATER && i > 0) return { x, y, z, id, nx, ny, nz, t };
      if (tx < ty && tx < tz) {
        t = tx;
        tx += tdx;
        x += sx;
        nx = -sx;
        ny = 0;
        nz = 0;
      } else if (ty < tz) {
        t = ty;
        ty += tdy;
        y += sy;
        nx = 0;
        ny = -sy;
        nz = 0;
      } else {
        t = tz;
        tz += tdz;
        z += sz;
        nx = 0;
        ny = 0;
        nz = -sz;
      }
      if (t > maxDist) return null;
    }
    return null;
  }
  function rayBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) {
    let tmin = 0, tmax = Infinity;
    const o = [ox, oy, oz], d = [dx, dy, dz], lo = [x0, y0, z0], hi = [x1, y1, z1];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(d[a]) < 1e-9) {
        if (o[a] < lo[a] || o[a] > hi[a]) return -1;
      } else {
        let t1 = (lo[a] - o[a]) / d[a], t2 = (hi[a] - o[a]) / d[a];
        if (t1 > t2) {
          const s = t1;
          t1 = t2;
          t2 = s;
        }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
    }
    return tmin;
  }
  function pointSolid(world, x, y, z) {
    return SOLID[world.get(Math.floor(x), Math.floor(y), Math.floor(z))] === 1;
  }

  // src/entities.js
  var PROJ_G = 18;
  var W6 = [T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE];
  var K6 = [T.PANDA_BLACK, T.PANDA_BLACK, T.PANDA_BLACK, T.PANDA_BLACK, T.PANDA_BLACK, T.PANDA_BLACK];
  var HEAD = [T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_WHITE, T.PANDA_FACE];
  var PINE = [T.PINE_SIDE, T.PINE_SIDE, T.PINE_TOP, T.PINE_SIDE, T.PINE_SIDE, T.PINE_SIDE];
  var UV_WHITE = tileUV(T.WHITE);
  function inBox(e, x, y, z, r) {
    const p = e.pos;
    return x > p.x - e.hw - r && x < p.x + e.hw + r && z > p.z - e.hw - r && z < p.z + e.hw + r && y > p.y - r && y < p.y + e.h + r;
  }
  var Entities = class {
    constructor(game) {
      this.g = game;
      this.pandas = [];
      this.shots = [];
      this.drops = [];
      this.particles = [];
      this.rnd = mulberry32(game.world.seed ^ 2654435769);
      this.m2 = m4.create();
    }
    clear() {
      this.pandas.length = 0;
      this.shots.length = 0;
      this.drops.length = 0;
      this.particles.length = 0;
    }
    // -------------------------------------------------------------------------
    // Pandas
    // -------------------------------------------------------------------------
    spawnPanda(x, y, z, wave, night) {
      const r = this.rnd;
      const p = {
        kind: "panda",
        pos: { x, y, z },
        vel: { x: 0, y: 0, z: 0 },
        hw: 0.42,
        h: 1.25,
        yaw: r() * 6.283,
        onGround: false,
        inWater: false,
        hp: 20,
        maxHp: 20,
        hurtT: 0,
        hpShow: 0,
        dying: 0,
        state: "idle",
        timer: 0.5 + r() * 2,
        tx: x,
        tz: z,
        side: r() < 0.5 ? -1 : 1,
        rear: 0,
        walk: r() * 6,
        amp: 0,
        los: false,
        losT: 0,
        throwT: 0,
        sight: 17 + (night ? 6 : 0),
        range: 7 + r() * 3.5,
        run: 2.5 + Math.min(1.3, wave * 0.12),
        cooldown: Math.max(1.1, 2.7 - wave * 0.14),
        err: Math.max(0.8, 3.4 - wave * 0.3),
        lead: Math.min(0.9, 0.25 + wave * 0.08),
        dmg: 3 + Math.min(4, wave >> 1),
        bop: 2 + Math.min(3, wave >> 1)
      };
      this.pandas.push(p);
      return p;
    }
    lineOfSight(p, pl) {
      const ox = p.pos.x, oy = p.pos.y + 1, oz = p.pos.z;
      const dx = pl.pos.x - ox, dy = pl.pos.y + 1.2 - oy, dz = pl.pos.z - oz;
      const d = Math.hypot(dx, dy, dz);
      if (d < 0.5) return true;
      return !raycast(this.g.world, ox, oy, oz, dx / d, dy / d, dz / d, d);
    }
    hurtPanda(p, dmg, fromX, fromZ, kb = 7) {
      if (p.dying > 0 || p.hurtT > 0.1) return false;
      const g = this.g;
      p.hp -= dmg;
      p.hurtT = 0.35;
      p.hpShow = 3;
      let dx = p.pos.x - fromX, dz = p.pos.z - fromZ;
      const d = Math.hypot(dx, dz) || 1;
      dx /= d;
      dz /= d;
      p.vel.x += dx * kb;
      p.vel.z += dz * kb;
      p.vel.y = Math.max(p.vel.y, 4.5);
      g.sfx.play("hit");
      this.burst(p.pos.x, p.pos.y + 0.8, p.pos.z, T.PANDA_WHITE, 255, 255, 255, 8, 0.5, 3);
      if (p.hp <= 0) {
        p.dying = 0.45;
        g.onPandaDefeated(p);
      } else if (p.state === "idle" || p.state === "walk") {
        p.state = "chase";
        p.timer = 0;
      }
      return true;
    }
    pandaPoof(p) {
      const r = this.rnd;
      this.burst(p.pos.x, p.pos.y + 0.6, p.pos.z, T.PANDA_WHITE, 255, 255, 255, 14, 0.7, 4);
      this.burst(p.pos.x, p.pos.y + 0.5, p.pos.z, T.PANDA_BLACK, 255, 255, 255, 8, 0.6, 4);
      const n = 1 + (r() * 2 | 0);
      this.spawnDrop(B.BAMBOO, n, p.pos.x, p.pos.y + 0.5, p.pos.z, (r() - 0.5) * 2, 3.5, (r() - 0.5) * 2);
      if (r() < 0.55) this.spawnDrop(I.PINEAPPLE, 1, p.pos.x, p.pos.y + 0.5, p.pos.z, (r() - 0.5) * 2, 3.5, (r() - 0.5) * 2);
      this.g.sfx.play("thud");
      const i = this.pandas.indexOf(p);
      if (i >= 0) this.pandas.splice(i, 1);
    }
    throwPineapple(p) {
      const g = this.g, pl = g.player, r = this.rnd;
      const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
      const sx = p.pos.x + fx * 0.55, sy = p.pos.y + 1.45, sz = p.pos.z + fz * 0.55;
      const dx = pl.pos.x - sx, dz = pl.pos.z - sz, dy = pl.pos.y + 1 - sy;
      const dist = Math.hypot(dx, dz);
      const T2 = clamp(dist / 11, 0.55, 1.4);
      const tx = pl.pos.x + pl.vel.x * T2 * p.lead, tz = pl.pos.z + pl.vel.z * T2 * p.lead;
      const vx = (tx - sx) / T2 + (r() - 0.5) * p.err;
      const vz = (tz - sz) / T2 + (r() - 0.5) * p.err;
      const vy = dy / T2 + 0.5 * PROJ_G * T2 + (r() - 0.5) * p.err * 0.5;
      this.shots.push({ kind: "pine", owner: "panda", pos: { x: sx, y: sy, z: sz }, vel: { x: vx, y: vy, z: vz }, age: 0, spin: r() * 6, bounces: 0, harmless: false, parried: false, dmg: p.dmg });
      g.sfx.play("throw");
      g.sfx.play("panda");
    }
    updatePanda(p, dt) {
      const g = this.g, pl = g.player, w = g.world, r = this.rnd;
      p.hurtT = Math.max(0, p.hurtT - dt);
      p.hpShow = Math.max(0, p.hpShow - dt);
      if (p.dying > 0) {
        p.dying -= dt;
        p.vel.x *= 0.85;
        p.vel.z *= 0.85;
        stepBody(w, p, dt);
        if (p.dying <= 0) this.pandaPoof(p);
        return;
      }
      const dx = pl.pos.x - p.pos.x, dz = pl.pos.z - p.pos.z, dy = pl.pos.y - p.pos.y;
      const dh = Math.hypot(dx, dz) || 1e-3;
      const aware = !pl.dead && g.state === "playing" && dh < p.sight && Math.abs(dy) < 12;
      const toPlayer = Math.atan2(-dx, -dz);
      let mx = 0, mz = 0, speed = 0, face = null;
      p.timer -= dt;
      if (p.state === "idle") {
        if (aware) p.state = "chase";
        else if (p.timer <= 0) {
          const a = r() * 6.283, d = 3 + r() * 7;
          p.tx = clamp(p.pos.x + Math.cos(a) * d, 4, w.size - 4);
          p.tz = clamp(p.pos.z + Math.sin(a) * d, 4, w.size - 4);
          p.state = "walk";
          p.timer = 2 + r() * 3;
        }
      } else if (p.state === "walk") {
        if (aware) p.state = "chase";
        else {
          const tx = p.tx - p.pos.x, tz = p.tz - p.pos.z, d = Math.hypot(tx, tz);
          if (d < 0.8 || p.timer <= 0) {
            p.state = "idle";
            p.timer = 1 + r() * 3;
          } else {
            mx = tx / d;
            mz = tz / d;
            speed = 1.3;
            face = Math.atan2(-mx, -mz);
          }
        }
      } else if (p.state === "chase") {
        if (!aware && dh > 20) {
          p.state = "idle";
          p.timer = 2;
        } else {
          face = toPlayer;
          p.losT -= dt;
          if (p.losT <= 0) {
            p.losT = 0.25;
            p.los = this.lineOfSight(p, pl);
          }
          if (dh < p.range && p.los && Math.abs(dy) < 7) {
            p.state = "aim";
            p.timer = 0.55;
          } else if (dh < 2.1 && Math.abs(dy) < 1.6) {
            p.state = "bop";
            p.timer = 0.32;
          } else {
            mx = dx / dh;
            mz = dz / dh;
            speed = p.run;
          }
        }
      } else if (p.state === "aim") {
        face = toPlayer;
        if (p.timer <= 0) {
          this.throwPineapple(p);
          p.state = "cool";
          p.timer = p.cooldown * (0.8 + r() * 0.5);
        }
      } else if (p.state === "cool") {
        face = toPlayer;
        if (dh < 4.5) {
          mx = -dx / dh;
          mz = -dz / dh;
          speed = 2;
        } else if (dh > p.range + 4) {
          mx = dx / dh;
          mz = dz / dh;
          speed = p.run;
        } else {
          mx = -dz / dh * p.side;
          mz = dx / dh * p.side;
          speed = 1.1;
        }
        if (p.timer <= 0) {
          p.state = aware ? "chase" : "idle";
          p.timer = 2;
          p.side = r() < 0.5 ? -1 : 1;
        }
      } else if (p.state === "bop") {
        face = toPlayer;
        if (p.timer <= 0) {
          if (dh < 2.7 && Math.abs(dy) < 2) {
            pl.hurt(p.bop, p.pos.x, p.pos.z, "panda");
            g.sfx.play("hit");
          }
          p.state = "cool";
          p.timer = 1;
        }
      }
      const rearTarget = p.state === "aim" || p.state === "bop" ? 1 : 0;
      p.rear += (rearTarget - p.rear) * Math.min(1, dt * 9);
      if (speed > 0 && !p.inWater) {
        const ax = p.pos.x + mx * 0.9, az = p.pos.z + mz * 0.9;
        const ahead = w.get(Math.floor(ax), Math.floor(p.pos.y - 0.4), Math.floor(az));
        const aheadBody = w.get(Math.floor(ax), Math.floor(p.pos.y + 0.3), Math.floor(az));
        if (ahead === B.WATER || aheadBody === B.WATER) {
          if (p.state === "walk") {
            p.state = "idle";
            p.timer = 0.5 + r();
          }
          speed = 0;
        }
      }
      const k = Math.min(1, (p.onGround ? 10 : 2) * dt);
      p.vel.x += (mx * speed - p.vel.x) * k;
      p.vel.z += (mz * speed - p.vel.z) * k;
      if (face != null) p.yaw += angleDiff(p.yaw, face) * Math.min(1, dt * 8);
      const hit = stepBody(w, p, dt);
      if ((hit.x || hit.z) && p.onGround && speed > 0) {
        if (!boxHits(w, p.pos.x + mx * 0.6, p.pos.y + 1.02, p.pos.z + mz * 0.6, p.hw, p.h)) p.vel.y = 8.4;
      }
      if (p.inWater) {
        p.vel.y = Math.min(p.vel.y + 34 * dt, 3.2);
        if (speed === 0) {
          p.vel.x += ((p.tx - p.pos.x) * 0.3 - p.vel.x) * k;
          p.vel.z += ((p.tz - p.pos.z) * 0.3 - p.vel.z) * k;
        }
      }
      p.pos.x = clamp(p.pos.x, 1.5, w.size - 1.5);
      p.pos.z = clamp(p.pos.z, 1.5, w.size - 1.5);
      if (p.pos.y < -10) {
        p.pos.y = w.groundAt(p.pos.x, p.pos.z) + 1;
        p.vel.y = 0;
      }
      const hs = Math.hypot(p.vel.x, p.vel.z);
      p.walk += hs * dt * 3.4;
      p.amp += (Math.min(1, hs / 1.4) * 0.6 - p.amp) * Math.min(1, dt * 10);
    }
    // -------------------------------------------------------------------------
    // Projectiles
    // -------------------------------------------------------------------------
    spawnArrow(x, y, z, vx, vy, vz) {
      this.shots.push({ kind: "arrow", owner: "player", pos: { x, y, z }, vel: { x: vx, y: vy, z: vz }, age: 0, spin: 0, bounces: 0 });
    }
    pineHitsPlayer(s) {
      const g = this.g, pl = g.player;
      if (pl.blocking) {
        const dx = s.pos.x - pl.pos.x, dz = s.pos.z - pl.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        const facing = dx / d * -Math.sin(pl.yaw) + dz / d * -Math.cos(pl.yaw);
        if (facing > 0.1) {
          const fx = -Math.sin(pl.yaw), fz = -Math.cos(pl.yaw);
          if (pl.blockTime < 0.3) {
            s.owner = "player";
            s.parried = true;
            s.age = 0;
            let best = null, bd = 26;
            for (const p of this.pandas) {
              if (p.dying > 0) continue;
              const pd = Math.hypot(p.pos.x - pl.pos.x, p.pos.z - pl.pos.z);
              if (pd < bd) {
                bd = pd;
                best = p;
              }
            }
            if (best) {
              const ax = best.pos.x - s.pos.x, ay = best.pos.y + 0.7 - s.pos.y, az = best.pos.z - s.pos.z;
              const ad = Math.hypot(ax, ay, az) || 1;
              const sp = 24;
              s.vel.x = ax / ad * sp;
              s.vel.y = ay / ad * sp + 0.5 * PROJ_G * (ad / sp);
              s.vel.z = az / ad * sp;
            } else {
              s.vel.x = fx * 18;
              s.vel.y = 4;
              s.vel.z = fz * 18;
            }
            g.sfx.play("parry");
            g.ui.toast("Parry!");
            pl.inv.damage(pl.sel, 1, g);
          } else {
            s.harmless = true;
            s.vel.x = -s.vel.x * 0.2 + fx * 3;
            s.vel.y = 4;
            s.vel.z = -s.vel.z * 0.2 + fz * 3;
            s.bounces = 0;
            s.pos.x += fx * 0.3;
            s.pos.z += fz * 0.3;
            g.sfx.play("block");
            pl.inv.damage(pl.sel, 1, g);
          }
          return;
        }
      }
      pl.hurt(s.dmg, s.pos.x - s.vel.x, s.pos.z - s.vel.z, "pineapple");
      this.burst(s.pos.x, s.pos.y, s.pos.z, T.PINE_SIDE, 255, 255, 255, 10, 0.3, 4);
      s.dead = true;
    }
    updateShots(dt) {
      const g = this.g, w = g.world, pl = g.player;
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const s = this.shots[i];
        s.age += dt;
        s.vel.y -= (s.kind === "arrow" ? 10 : PROJ_G) * dt;
        let remove = s.age > 7;
        const n = 3;
        for (let k = 0; k < n && !remove; k++) {
          const h = dt / n;
          const nx = s.pos.x + s.vel.x * h, ny = s.pos.y + s.vel.y * h, nz = s.pos.z + s.vel.z * h;
          if (s.kind === "pine") {
            if (s.owner === "panda" && !s.harmless && !pl.dead && inBox(pl, nx, ny, nz, 0.2)) {
              this.pineHitsPlayer(s);
              if (s.dead) remove = true;
              else continue;
            }
            if (s.owner === "player") {
              for (const p of this.pandas) {
                if (p.dying > 0 || !inBox(p, nx, ny, nz, 0.22)) continue;
                const dealt = this.hurtPanda(p, s.parried ? 24 : 8, s.pos.x - s.vel.x, s.pos.z - s.vel.z, 9);
                if (dealt || p.hurtT > 0.1) {
                  this.burst(nx, ny, nz, T.PINE_SIDE, 255, 255, 255, 12, 0.3, 4);
                  remove = true;
                  break;
                }
              }
            }
          } else {
            for (const p of this.pandas) {
              if (p.dying > 0 || !inBox(p, nx, ny, nz, 0.1)) continue;
              this.hurtPanda(p, 6, s.pos.x - s.vel.x, s.pos.z - s.vel.z, 5);
              remove = true;
              break;
            }
          }
          if (remove) break;
          if (pointSolid(w, nx, ny, nz)) {
            if (s.kind === "arrow") {
              remove = true;
              g.sfx.play("thud");
              break;
            }
            s.vel.y = -s.vel.y * 0.3;
            s.vel.x *= 0.55;
            s.vel.z *= 0.55;
            s.bounces++;
            g.sfx.play("thud");
            if (s.bounces >= 3 || Math.hypot(s.vel.x, s.vel.y, s.vel.z) < 3) {
              this.spawnDrop(I.PINEAPPLE, 1, s.pos.x, s.pos.y + 0.1, s.pos.z, 0, 0, 0);
              remove = true;
            }
            break;
          }
          s.pos.x = nx;
          s.pos.y = ny;
          s.pos.z = nz;
        }
        if (s.pos.y < -5) remove = true;
        if (remove) this.shots.splice(i, 1);
      }
    }
    // -------------------------------------------------------------------------
    // Drops and particles
    // -------------------------------------------------------------------------
    spawnDrop(id, count, x, y, z, vx = 0, vy = 3, vz = 0) {
      this.drops.push({ id, count, pos: { x, y, z }, vel: { x: vx, y: vy, z: vz }, age: 0, rest: false, seed: this.rnd() * 6.283 });
    }
    updateDrops(dt) {
      const g = this.g, w = g.world, pl = g.player;
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.age += dt;
        if (!d.rest) {
          d.vel.y -= 22 * dt;
          const ny = d.pos.y + d.vel.y * dt;
          if (pointSolid(w, d.pos.x, ny - 0.12, d.pos.z)) {
            d.vel.x = d.vel.y = d.vel.z = 0;
            d.rest = true;
          } else {
            d.pos.y = ny;
            const nx = d.pos.x + d.vel.x * dt, nz = d.pos.z + d.vel.z * dt;
            if (!pointSolid(w, nx, d.pos.y, d.pos.z)) d.pos.x = nx;
            if (!pointSolid(w, d.pos.x, d.pos.y, nz)) d.pos.z = nz;
          }
        } else if (!pointSolid(w, d.pos.x, d.pos.y - 0.25, d.pos.z)) {
          d.rest = false;
        }
        if (pointSolid(w, d.pos.x, d.pos.y, d.pos.z)) d.pos.y += 5 * dt;
        if (d.pos.y < -5) {
          this.drops.splice(i, 1);
          continue;
        }
        if (!pl.dead && d.age > 0.35) {
          const dx = pl.pos.x - d.pos.x, dy = pl.pos.y + 0.8 - d.pos.y, dz = pl.pos.z - d.pos.z;
          const dist = Math.hypot(dx, dy, dz);
          if (dist < 2.4 && pl.inv.canAdd(d.id)) {
            const k = Math.min(1, 10 * dt / dist);
            d.pos.x += dx * k;
            d.pos.y += dy * k;
            d.pos.z += dz * k;
            d.rest = false;
            if (dist < 0.9) {
              const left = pl.inv.add(d.id, d.count);
              if (left < d.count) g.onPickup(d.id, d.count - left);
              if (left === 0) this.drops.splice(i, 1);
              else d.count = left;
            }
          }
        }
        if (d.age > 240) this.drops.splice(i, 1);
      }
    }
    burst(x, y, z, tile, r, g, b, n, spread = 0.4, speed = 3) {
      const rnd = this.rnd;
      const uv = tileUV(tile);
      for (let i = 0; i < n; i++) {
        const ox = (rnd() * 13 | 0) / 256, oy = (rnd() * 13 | 0) / 256;
        this.particles.push({
          x: x + (rnd() - 0.5) * spread * 2,
          y: y + (rnd() - 0.5) * spread * 2,
          z: z + (rnd() - 0.5) * spread * 2,
          vx: (rnd() - 0.5) * speed,
          vy: rnd() * speed,
          vz: (rnd() - 0.5) * speed,
          life: 0.45 + rnd() * 0.55,
          size: 0.045 + rnd() * 0.045,
          uv: [uv[0] + ox, uv[1] + oy, uv[0] + ox + 3 / 256, uv[1] + oy + 3 / 256],
          r,
          g,
          b
        });
      }
      if (this.particles.length > 600) this.particles.splice(0, this.particles.length - 600);
    }
    updateParticles(dt) {
      const w = this.g.world;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= 16 * dt;
        const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, nz = p.z + p.vz * dt;
        if (pointSolid(w, nx, ny, nz)) {
          p.vx = p.vy = p.vz = 0;
        } else {
          p.x = nx;
          p.y = ny;
          p.z = nz;
        }
      }
    }
    update(dt) {
      for (let i = this.pandas.length - 1; i >= 0; i--) this.updatePanda(this.pandas[i], dt);
      for (let i = 0; i < this.pandas.length; i++) {
        const a = this.pandas[i];
        for (let j = i + 1; j < this.pandas.length; j++) {
          const b = this.pandas[j];
          const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
          const d = Math.hypot(dx, dz);
          if (d < 1.1 && d > 1e-3 && Math.abs(a.pos.y - b.pos.y) < 1.2) {
            const push = (1.1 - d) * 4 * dt;
            a.pos.x -= dx / d * push;
            a.pos.z -= dz / d * push;
            b.pos.x += dx / d * push;
            b.pos.z += dz / d * push;
          }
        }
      }
      this.updateShots(dt);
      this.updateDrops(dt);
      this.updateParticles(dt);
    }
    // -------------------------------------------------------------------------
    // Drawing
    // -------------------------------------------------------------------------
    drawPanda(b, p) {
      const m = b.m, m2 = this.m2;
      m4.identity(m);
      m4.translate(m, p.pos.x, p.pos.y, p.pos.z);
      m4.rotateY(m, p.yaw);
      if (p.dying > 0) m4.rotateZ(m, (1 - p.dying / 0.45) * 1.45);
      if (p.rear > 0.01) {
        m4.translate(m, 0, 0.3, 0.45);
        m4.rotateX(m, p.rear * 0.85);
        m4.translate(m, 0, -0.3, -0.45);
      }
      const hurt = p.hurtT > 0;
      const R = 255, G = hurt ? 125 : 255, Bl = hurt ? 125 : 255;
      b.box(m, -0.38, 0.34, -0.48, 0.38, 0.92, 0.5, W6, R, G, Bl);
      b.box(m, -0.4, 0.36, -0.5, 0.4, 0.94, -0.12, K6, R, G, Bl);
      b.box(m, -0.08, 0.6, 0.5, 0.08, 0.78, 0.6, W6, R, G, Bl);
      b.box(m, -0.3, 0.5, -0.92, 0.3, 1.1, -0.42, HEAD, R, G, Bl);
      b.box(m, 0.16, 1.08, -0.82, 0.33, 1.27, -0.66, K6, R, G, Bl);
      b.box(m, -0.33, 1.08, -0.82, -0.16, 1.27, -0.66, K6, R, G, Bl);
      const s = Math.sin(p.walk) * p.amp;
      const legs = [
        [-0.36, -0.44, s + p.rear * 0.5],
        [0.14, -0.44, -s + p.rear * 2.3],
        [-0.36, 0.2, -s],
        [0.14, 0.2, s]
      ];
      for (const [lx, lz, ang] of legs) {
        m2.set(m);
        m4.translate(m2, lx + 0.11, 0.36, lz + 0.12);
        m4.rotateX(m2, ang);
        m4.translate(m2, -(lx + 0.11), -0.36, -(lz + 0.12));
        b.box(m2, lx, 0, lz, lx + 0.22, 0.4, lz + 0.24, K6, R, G, Bl);
      }
    }
    drawHealth(b, p, cam) {
      if (p.hpShow <= 0 || p.dying > 0) return;
      const f = clamp(p.hp / p.maxHp, 0, 1);
      const y = p.pos.y + 1.75, hw = 0.45, hh = 0.05;
      const [rx, ry, rz] = cam.right, [ux, uy, uz] = cam.up;
      b.billboard(p.pos.x, y, p.pos.z, hw, hh + 0.02, rx, ry, rz, ux, uy, uz, UV_WHITE, 30, 30, 30, 255);
      b.billboard(p.pos.x - rx * hw * (1 - f), y - ry * hw * (1 - f), p.pos.z - rz * hw * (1 - f), hw * f, hh, rx, ry, rz, ux, uy, uz, UV_WHITE, 235, 50, 50, 255);
    }
    draw(b, cam, time) {
      for (const p of this.pandas) this.drawPanda(b, p);
      for (const p of this.pandas) this.drawHealth(b, p, cam);
      const m = b.m;
      for (const s of this.shots) {
        m4.identity(m);
        m4.translate(m, s.pos.x, s.pos.y, s.pos.z);
        if (s.kind === "pine") {
          m4.rotateY(m, s.spin + s.age * 5);
          m4.rotateX(m, s.age * 3.3);
          b.box(m, -0.17, -0.2, -0.17, 0.17, 0.13, 0.17, PINE, 255, 255, 255);
          b.box(m, -0.08, 0.13, -0.08, 0.08, 0.3, 0.08, null, 70, 165, 60);
        } else {
          m4.rotateY(m, Math.atan2(-s.vel.x, -s.vel.z));
          m4.rotateX(m, Math.atan2(s.vel.y, Math.hypot(s.vel.x, s.vel.z)));
          b.box(m, -0.025, -0.025, -0.42, 0.025, 0.025, 0.38, null, 150, 110, 70);
          b.box(m, -0.04, -0.04, -0.5, 0.04, 0.04, -0.42, null, 200, 205, 210);
          b.box(m, -0.05, -0.05, 0.3, 0.05, 0.05, 0.4, null, 240, 240, 240);
        }
      }
      for (const d of this.drops) {
        const it = ITEMS[d.id];
        const y = d.pos.y + 0.12 + Math.sin(time * 2.5 + d.seed) * 0.05;
        if (it && it.block && BLOCKS[it.block].render !== RENDER.CROSS) {
          const bd = BLOCKS[it.block];
          m4.identity(m);
          m4.translate(m, d.pos.x, y, d.pos.z);
          m4.rotateY(m, time * 1.5 + d.seed);
          b.box(m, -0.13, -0.13, -0.13, 0.13, 0.13, 0.13, [bd.tex[2], bd.tex[2], bd.tex[0], bd.tex[1], bd.tex[2], bd.tex[2]], 255, 255, 255);
        } else if (it) {
          b.billboard(d.pos.x, y + 0.08, d.pos.z, 0.17, 0.17, cam.right[0], cam.right[1], cam.right[2], cam.up[0], cam.up[1], cam.up[2], tileUV(it.icon), 255, 255, 255, 255);
        }
      }
      for (const p of this.particles) {
        b.billboard(p.x, p.y, p.z, p.size, p.size, cam.right[0], cam.right[1], cam.right[2], cam.up[0], cam.up[1], cam.up[2], p.uv, p.r, p.g, p.b, 255);
      }
    }
  };

  // src/player.js
  var Inventory = class {
    constructor() {
      this.slots = new Array(36).fill(null);
    }
    canAdd(id) {
      const max = ITEMS[id] ? ITEMS[id].stack : 64;
      for (const s of this.slots) {
        if (!s) return true;
        if (s.id === id && s.count < max) return true;
      }
      return false;
    }
    // Returns how many items did not fit.
    add(id, count = 1) {
      const it = ITEMS[id];
      const max = it ? it.stack : 64;
      const unstackable = max === 1;
      if (!unstackable) {
        for (let i = 0; i < 36 && count > 0; i++) {
          const s = this.slots[i];
          if (s && s.id === id && s.count < max) {
            const n = Math.min(max - s.count, count);
            s.count += n;
            count -= n;
          }
        }
      }
      for (let i = 0; i < 36 && count > 0; i++) {
        if (!this.slots[i]) {
          const n = Math.min(max, count);
          this.slots[i] = { id, count: n, dur: unstackable ? this.maxDur(id) : void 0 };
          count -= n;
        }
      }
      return count;
    }
    maxDur(id) {
      const it = ITEMS[id];
      if (!it) return 0;
      return it.tool ? it.tool.durability : it.shield ? it.shield.durability : it.bow ? it.bow.durability : 0;
    }
    count(id) {
      let n = 0;
      for (const s of this.slots) if (s && s.id === id) n += s.count;
      return n;
    }
    // Removes n items (bag first, hotbar last). Returns false and removes nothing if short.
    remove(id, n) {
      if (this.count(id) < n) return false;
      for (let i = 35; i >= 0 && n > 0; i--) {
        const s = this.slots[i];
        if (s && s.id === id) {
          const k = Math.min(s.count, n);
          s.count -= k;
          n -= k;
          if (s.count === 0) this.slots[i] = null;
        }
      }
      return true;
    }
    take(slot, n) {
      const s = this.slots[slot];
      if (!s) return;
      s.count -= n;
      if (s.count <= 0) this.slots[slot] = null;
    }
    damage(slot, n, g) {
      const s = this.slots[slot];
      if (!s) return;
      const max = this.maxDur(s.id);
      if (!max) return;
      s.dur -= n;
      if (s.dur <= 0) {
        this.slots[slot] = null;
        g.sfx.play("break-tool");
        g.ui.toast((ITEMS[s.id] ? ITEMS[s.id].name : "Tool") + " broke");
      }
    }
  };
  var SWING_TIME = 0.25;
  function edgeUV(uv) {
    const [u0, v0, u1, v1] = uv;
    return [[u1, v0, u1, v1], [u0, v0, u0, v1], [u0, v0, u1, v0], [u0, v1, u1, v1], uv, uv];
  }
  var Player = class {
    constructor(game) {
      this.g = game;
      this.hw = 0.3;
      this.h = 1.8;
      this.eye = 1.62;
      this.inv = new Inventory();
      this.sel = 0;
      const kit = [[I.WOOD_SWORD, 1], [I.SHIELD, 1], [I.PINEAPPLE, 8], [I.WOOD_PICK, 1], [I.WOOD_AXE, 1], [B.PLANKS, 32], [I.WOOD_SHOVEL, 1]];
      for (let i = 0; i < kit.length; i++) this.inv.add(kit[i][0], kit[i][1]);
      this.reset();
    }
    reset() {
      const s = this.g.world.spawn;
      this.pos = { x: s.x, y: s.y, z: s.z };
      this.vel = { x: 0, y: 0, z: 0 };
      this.yaw = s.yaw || 0;
      this.pitch = -0.08;
      this.onGround = false;
      this.inWater = false;
      this.health = 20;
      this.invuln = 0;
      this.hurtFlash = 0;
      this.sinceHurt = 99;
      this.regenT = 0;
      this.dead = false;
      this.mining = null;
      this.swing = 0;
      this.useCd = 0;
      this.attackCd = 0;
      this.blocking = false;
      this.blockTime = 0;
      this.drawing = false;
      this.bowCharge = 0;
      this.fallPeak = this.pos.y;
      this.stepDist = 0;
      this.bob = 0;
      this.target = { block: null, panda: null, dir: [0, 0, -1], eye: [0, 0, 0] };
    }
    held() {
      const s = this.inv.slots[this.sel];
      return s ? ITEMS[s.id] : null;
    }
    hurt(amount, fromX, fromZ, cause, kb = 7) {
      if (this.dead || this.invuln > 0 || this.g.god) return;
      const g = this.g;
      this.health = Math.max(0, this.health - amount);
      this.invuln = 0.55;
      this.hurtFlash = 1;
      this.sinceHurt = 0;
      if (kb > 0) {
        let dx = this.pos.x - fromX, dz = this.pos.z - fromZ;
        const d = Math.hypot(dx, dz) || 1;
        dx /= d;
        dz /= d;
        this.vel.x += dx * kb;
        this.vel.z += dz * kb;
        this.vel.y = Math.max(this.vel.y, 5.5);
      }
      g.sfx.play("hurt");
      g.onPlayerHurt(cause);
      if (this.health <= 0) {
        this.dead = true;
        this.blocking = false;
        this.drawing = false;
        this.mining = null;
        g.onPlayerDeath(cause);
      }
    }
    update(dt, input) {
      const g = this.g, w = g.world;
      if (!this.dead) {
        const s = 23e-4 * input.sens;
        this.yaw -= input.lookX * s;
        this.pitch = clamp(this.pitch - input.lookY * s, -1.55, 1.55);
      }
      this.invuln = Math.max(0, this.invuln - dt);
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 2.2);
      this.sinceHurt += dt;
      if (this.sinceHurt > 6 && this.health < 20 && !this.dead) {
        this.regenT += dt;
        if (this.regenT > 1.6) {
          this.regenT = 0;
          this.health++;
        }
      }
      const mx = this.dead ? 0 : input.moveX, mz = this.dead ? 0 : input.moveZ;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      let wx = -sy * mz + cy * mx, wz = -cy * mz - sy * mx;
      const wl = Math.hypot(wx, wz);
      if (wl > 1) {
        wx /= wl;
        wz /= wl;
      }
      const moving = wl > 0.05;
      let speed = input.sprint && mz > 0.1 ? 6.6 : 4.4;
      if (this.blocking) speed *= 0.55;
      if (this.drawing) speed *= 0.7;
      if (this.inWater) speed = 2.8;
      const k = Math.min(1, (this.onGround ? 14 : this.inWater ? 5 : 3.5) * dt);
      this.vel.x += (wx * speed - this.vel.x) * k;
      this.vel.z += (wz * speed - this.vel.z) * k;
      if (input.jump && !this.dead) {
        if (this.inWater) this.vel.y = Math.min(this.vel.y + 26 * dt, 3.6);
        else if (this.onGround) {
          this.vel.y = 8.7;
          this.onGround = false;
        }
      }
      const hit = stepBody(w, this, dt);
      if ((hit.x || hit.z) && this.onGround && moving && !this.dead) {
        if (!boxHits(w, this.pos.x + wx * 0.45, this.pos.y + 1.02, this.pos.z + wz * 0.45, this.hw, this.h)) this.vel.y = 8.7;
      }
      this.pos.x = clamp(this.pos.x, 0.6, w.size - 0.6);
      this.pos.z = clamp(this.pos.z, 0.6, w.size - 0.6);
      if (this.onGround || this.inWater) {
        const fall = this.fallPeak - this.pos.y;
        if (fall > 3.7 && !this.inWater && !this.dead) this.hurt(Math.floor(fall - 3), this.pos.x, this.pos.z, "fall", 0);
        this.fallPeak = this.pos.y;
      } else if (this.pos.y > this.fallPeak) {
        this.fallPeak = this.pos.y;
      }
      const hs = Math.hypot(this.vel.x, this.vel.z);
      if (this.onGround && hs > 1) {
        this.stepDist += hs * dt;
        this.bob += hs * dt;
        if (this.stepDist > 2.3) {
          this.stepDist = 0;
          const below = w.get(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.2), Math.floor(this.pos.z));
          g.sfx.play("step", below === B.STONE || below === B.COBBLE ? "stone" : "soft");
        }
      }
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const dx = -sy * cp, dy = sp, dz = -cy * cp;
      const ex = this.pos.x, ey = this.pos.y + this.eye, ez = this.pos.z;
      const block = raycast(w, ex, ey, ez, dx, dy, dz, 5);
      let panda = null, pt = block ? block.t : 5;
      for (const p of g.ents.pandas) {
        if (p.dying > 0) continue;
        const t = rayBox(ex, ey, ez, dx, dy, dz, p.pos.x - p.hw, p.pos.y, p.pos.z - p.hw, p.pos.x + p.hw, p.pos.y + p.h, p.pos.z + p.hw);
        if (t >= 0 && t < pt && t < 3.8) {
          panda = p;
          pt = t;
        }
      }
      this.target.block = panda ? null : block;
      this.target.panda = panda;
      this.target.dir = [dx, dy, dz];
      this.target.eye = [ex, ey, ez];
      this.useCd -= dt;
      this.attackCd -= dt;
      this.swing = Math.max(0, this.swing - dt / SWING_TIME);
      if (this.dead) return;
      const slot = this.inv.slots[this.sel];
      const item = slot ? ITEMS[slot.id] : null;
      const prim = input.primary || input.primaryDown;
      if (prim) {
        if (panda && this.attackCd <= 0) this.attack(panda, item);
        else if (block) this.mine(block, slot ? slot.id : 0, dt);
        else {
          this.mining = null;
          if (this.swing <= 0) this.swing = 1;
        }
      } else {
        this.mining = null;
      }
      if (input.primaryDown) this.swing = 1;
      const sec = input.secondary || input.secondaryDown;
      if (item && item.block) {
        this.blocking = false;
        if ((input.secondaryDown || sec && this.useCd <= 0) && block && this.place(block, item.block)) this.useCd = 0.22;
      } else if (item && item.shield) {
        if (sec) {
          if (!this.blocking) {
            this.blocking = true;
            this.blockTime = 0;
          } else {
            this.blockTime += dt;
          }
        } else {
          this.blocking = false;
        }
      } else if (item && item.bow) {
        this.blocking = false;
        if (sec) {
          if (!this.drawing) {
            this.drawing = true;
            this.bowCharge = 0;
          }
          this.bowCharge = Math.min(1, this.bowCharge + dt / 0.9);
        } else if (this.drawing) {
          this.drawing = false;
          if (this.bowCharge > 0.15) this.fireBow(this.bowCharge);
          this.bowCharge = 0;
        }
      } else if (item && item.throwable) {
        this.blocking = false;
        if (input.secondaryDown || sec && this.useCd <= 0) {
          this.throwPineapple();
          this.useCd = 0.5;
        }
      } else {
        this.blocking = false;
      }
    }
    attack(panda, item) {
      const g = this.g;
      const tool2 = item && item.tool;
      g.ents.hurtPanda(panda, tool2 ? tool2.damage : 2, this.pos.x, this.pos.z, tool2 && tool2.kind === "sword" ? 8 : 5);
      this.attackCd = 0.4;
      this.swing = 1;
      if (tool2) this.inv.damage(this.sel, tool2.kind === "sword" ? 1 : 2, g);
    }
    mine(block, heldId, dt) {
      const g = this.g;
      const bd = BLOCKS[block.id];
      const info = breakInfo(block.id, heldId);
      if (!this.mining || this.mining.x !== block.x || this.mining.y !== block.y || this.mining.z !== block.z) {
        this.mining = { x: block.x, y: block.y, z: block.z, progress: 0, time: info.time, hitT: 0 };
      }
      const mn = this.mining;
      if (!isFinite(info.time)) return;
      mn.time = info.time;
      mn.progress += dt;
      mn.hitT -= dt;
      if (mn.hitT <= 0) {
        mn.hitT = 0.24;
        g.sfx.play("dig", bd.sound);
        g.ents.burst(block.x + 0.5 + block.nx * 0.52, block.y + 0.5 + block.ny * 0.52, block.z + 0.5 + block.nz * 0.52, bd.tex[2], 255, 255, 255, 2, 0.25, 2);
      }
      if (mn.progress >= mn.time) {
        this.breakBlock(block, info.drops);
        this.mining = null;
      }
    }
    dropBlock(id, x, y, z) {
      const bd = BLOCKS[id];
      if (!bd || !bd.drop) return;
      const itemId = bd.drop === "ingot" ? I.INGOT : bd.drop;
      this.g.ents.spawnDrop(itemId, bd.dropCount, x + 0.5, y + 0.4, z + 0.5, (Math.random() - 0.5) * 1.6, 3, (Math.random() - 0.5) * 1.6);
    }
    breakBlock(block, drops) {
      const g = this.g, w = g.world;
      const bd = BLOCKS[block.id];
      const { x, y, z } = block;
      w.set(x, y, z, B.AIR);
      g.ents.burst(x + 0.5, y + 0.5, z + 0.5, bd.tex[2], 255, 255, 255, 14, 0.45, 3.2);
      g.sfx.play("break", bd.sound);
      if (drops) this.dropBlock(block.id, x, y, z);
      for (let yy = y + 1; yy <= y + 8; yy++) {
        const above = w.get(x, yy, z);
        if (RENDER_OF[above] !== RENDER.CROSS && above !== B.BAMBOO) break;
        w.set(x, yy, z, B.AIR);
        if (drops) this.dropBlock(above, x, yy, z);
      }
      const s = this.inv.slots[this.sel];
      if (s && ITEMS[s.id] && ITEMS[s.id].tool) this.inv.damage(this.sel, 1, g);
    }
    place(block, blockId) {
      const g = this.g, w = g.world;
      let { x, y, z } = block;
      if (!REPLACEABLE[block.id]) {
        x += block.nx;
        y += block.ny;
        z += block.nz;
      }
      if (!w.inBounds(x, y, z) || !REPLACEABLE[w.get(x, y, z)]) return false;
      if (SOLID[blockId]) {
        const p = this.pos;
        if (p.x + this.hw > x && p.x - this.hw < x + 1 && p.y + this.h > y && p.y < y + 1 && p.z + this.hw > z && p.z - this.hw < z + 1) return false;
      }
      w.set(x, y, z, blockId);
      this.inv.take(this.sel, 1);
      g.sfx.play("place");
      this.swing = 1;
      return true;
    }
    fireBow(charge) {
      const g = this.g;
      if (!this.inv.remove(I.ARROW, 1)) {
        g.ui.toast("No arrows: craft some from bamboo and cobblestone");
        return;
      }
      const [dx, dy, dz] = this.target.dir;
      const [ex, ey, ez] = this.target.eye;
      const sp = 14 + 22 * charge;
      g.ents.spawnArrow(ex + dx * 0.4, ey - 0.1 + dy * 0.4, ez + dz * 0.4, dx * sp, dy * sp + 1, dz * sp);
      g.sfx.play("bow");
      this.inv.damage(this.sel, 1, g);
      this.swing = 1;
    }
    throwPineapple() {
      const g = this.g;
      const [dx, dy, dz] = this.target.dir;
      const [ex, ey, ez] = this.target.eye;
      this.inv.take(this.sel, 1);
      g.ents.shots.push({
        kind: "pine",
        owner: "player",
        pos: { x: ex + dx * 0.5, y: ey - 0.2 + dy * 0.5, z: ez + dz * 0.5 },
        vel: { x: dx * 17 + this.vel.x * 0.5, y: dy * 17 + 3, z: dz * 17 + this.vel.z * 0.5 },
        age: 0,
        spin: Math.random() * 6,
        bounces: 0,
        harmless: true,
        parried: false,
        dmg: 0
      });
      g.sfx.play("throw");
      this.swing = 1;
    }
    // First-person view model: the block, tool or hand in the lower right corner.
    drawHand(b) {
      const m = b.m;
      const slot = this.inv.slots[this.sel];
      const item = slot ? ITEMS[slot.id] : null;
      m4.identity(m);
      const s = Math.sin(this.swing * Math.PI);
      const bobX = Math.sin(this.bob * 1.4) * 0.012, bobY = -Math.abs(Math.cos(this.bob * 1.4)) * 0.014;
      if (!item) {
        m4.translate(m, 0.66 + bobX, -0.66 + bobY - s * 0.1, -1);
        m4.rotateY(m, -0.25);
        m4.rotateX(m, 0.55 - s * 0.9);
        b.box(m, -0.1, -0.1, -0.6, 0.1, 0.1, 0.3, T.SKIN, 255, 255, 255);
        return;
      }
      if (item.block && BLOCKS[item.block].render !== RENDER.CROSS) {
        const bd = BLOCKS[item.block];
        m4.translate(m, 0.66 + bobX, -0.56 + bobY - s * 0.14, -1.05);
        m4.rotateY(m, 0.72);
        m4.rotateX(m, 0.08 - s * 0.7);
        b.box(m, -0.21, -0.21, -0.21, 0.21, 0.21, 0.21, [bd.tex[2], bd.tex[2], bd.tex[0], bd.tex[1], bd.tex[2], bd.tex[2]], 255, 255, 255);
        return;
      }
      const tile = item.icon != null ? item.icon : item.block != null ? BLOCKS[item.block].tex[0] : T.WHITE;
      if (item.shield) {
        const up = this.blocking ? 1 : 0;
        m4.translate(m, 0.56 - up * 0.26 + bobX, -0.52 + up * 0.16 + bobY, -1 + up * 0.12);
        m4.rotateY(m, 0.5 - up * 0.4);
        m4.rotateX(m, -s * 0.5);
        b.box(m, -0.3, -0.34, -0.035, 0.3, 0.34, 0.035, tile, 255, 255, 255, 255, edgeUV(tileUV(tile)));
        return;
      }
      m4.translate(m, 0.58 + bobX, -0.5 + bobY - s * 0.14, -1);
      m4.rotateY(m, 0.62 - s * 0.25);
      m4.rotateX(m, -0.18 - s * 1);
      b.box(m, -0.33, -0.33, -0.02, 0.33, 0.33, 0.02, tile, 255, 255, 255, 255, edgeUV(tileUV(tile)));
    }
  };

  // src/input.js
  var TOUCH_LOOK = 2.2;
  var Input = class {
    constructor(canvas, h) {
      this.canvas = canvas;
      this.h = h;
      this.keys = /* @__PURE__ */ new Set();
      this.lookX = 0;
      this.lookY = 0;
      this.mouseL = false;
      this.mouseR = false;
      this.btn = { jump: false, mine: false, use: false };
      this.touchMine = false;
      this.primaryDown = false;
      this.secondaryDown = false;
      this.secondaryUp = false;
      this.joy = { id: -1, x: 0, y: 0, bx: 0, by: 0 };
      this.lookPtr = null;
      this.locked = false;
      this.fallback = false;
      this.sens = 1;
      this.touchMode = false;
      try {
        this.touchMode = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0 && window.matchMedia("(hover: none)").matches;
      } catch (e) {
        this.touchMode = false;
      }
      this.bind();
    }
    get moveX() {
      const k = this.keys;
      let v = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) + this.joy.x;
      return v < -1 ? -1 : v > 1 ? 1 : v;
    }
    get moveZ() {
      const k = this.keys;
      let v = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) - this.joy.y;
      return v < -1 ? -1 : v > 1 ? 1 : v;
    }
    // jumpTap remembers a tap that started and ended between two frames.
    get jump() {
      return this.keys.has("Space") || this.btn.jump || this.jumpTap;
    }
    get sprint() {
      return this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || Math.hypot(this.joy.x, this.joy.y) > 0.93;
    }
    get primary() {
      return this.mouseL || this.btn.mine || this.touchMine;
    }
    get secondary() {
      return this.mouseR || this.btn.use;
    }
    endFrame() {
      this.jumpTap = false;
      this.primaryDown = false;
      this.secondaryDown = false;
      this.secondaryUp = false;
      this.lookX = 0;
      this.lookY = 0;
    }
    releaseAll() {
      this.keys.clear();
      this.jumpTap = false;
      this.mouseL = this.mouseR = false;
      this.btn.jump = this.btn.mine = this.btn.use = false;
      this.touchMine = false;
      if (this.lookPtr) {
        clearTimeout(this.lookPtr.timer);
        this.lookPtr = null;
      }
      this.joy.id = -1;
      this.joy.x = this.joy.y = 0;
      this.h.joystick(false, 0, 0, 0, 0);
    }
    bind() {
      const c = this.canvas, h = this.h;
      window.addEventListener("keydown", (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        if (h.playing() && (e.code === "Space" || e.code.startsWith("Arrow") || e.code === "Tab")) e.preventDefault();
        this.keys.add(e.code);
        if (e.code === "Space" && !e.repeat) this.jumpTap = true;
        if (!e.repeat) h.onKey(e.code, e);
      });
      window.addEventListener("keyup", (e) => this.keys.delete(e.code));
      window.addEventListener("blur", () => this.releaseAll());
      c.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" || e.pointerType === "pen") return this.touchDown(e);
        if (!h.playing()) return;
        e.preventDefault();
        if (!this.locked && !this.fallback) {
          h.requestLock();
          return;
        }
        if (e.button === 0) {
          this.mouseL = true;
          this.primaryDown = true;
        } else if (e.button === 2) {
          this.mouseR = true;
          this.secondaryDown = true;
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (e.pointerType === "touch" || e.pointerType === "pen") return this.touchUp(e);
        if (e.button === 0) this.mouseL = false;
        else if (e.button === 2) {
          if (this.mouseR) this.secondaryUp = true;
          this.mouseR = false;
        }
      });
      window.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch" || e.pointerType === "pen") return this.touchMove(e);
        if (this.locked || this.fallback && (this.mouseL || this.mouseR)) {
          this.lookX += e.movementX || 0;
          this.lookY += e.movementY || 0;
        }
      });
      c.addEventListener("contextmenu", (e) => e.preventDefault());
      c.addEventListener("wheel", (e) => {
        if (!h.playing()) return;
        e.preventDefault();
        h.onWheel(e.deltaY > 0 ? 1 : -1);
      }, { passive: false });
      document.addEventListener("pointerlockchange", () => {
        this.locked = document.pointerLockElement === c;
        if (!this.locked) {
          this.mouseL = this.mouseR = false;
        }
        h.onLockChange(this.locked);
      });
      document.addEventListener("pointerlockerror", () => h.onLockError());
      document.addEventListener("touchmove", (e) => {
        if (!(e.target && e.target.closest && e.target.closest(".overlay"))) e.preventDefault();
      }, { passive: false });
      document.addEventListener("gesturestart", (e) => e.preventDefault());
    }
    touchDown(e) {
      const h = this.h;
      if (!this.touchMode) {
        this.touchMode = true;
        h.onTouchMode();
      }
      if (!h.playing()) return;
      e.preventDefault();
      const r = this.canvas.getBoundingClientRect();
      const x = e.clientX, y = e.clientY;
      if (this.joy.id < 0 && x < r.width * 0.45 && y > r.height * 0.3) {
        this.joy.id = e.pointerId;
        this.joy.bx = x;
        this.joy.by = y;
        this.joy.x = this.joy.y = 0;
        h.joystick(true, x, y, 0, 0);
      } else if (!this.lookPtr) {
        const lp = this.lookPtr = { id: e.pointerId, x, y, moved: 0, t0: performance.now(), hold: false, timer: 0 };
        lp.timer = setTimeout(() => {
          if (this.lookPtr === lp) {
            lp.hold = true;
            this.touchMine = true;
            this.primaryDown = true;
          }
        }, 420);
      } else {
        return;
      }
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (err) {
      }
    }
    touchMove(e) {
      if (e.pointerId === this.joy.id) {
        const R = 52;
        let dx = e.clientX - this.joy.bx, dy = e.clientY - this.joy.by;
        const len = Math.hypot(dx, dy);
        if (len > R) {
          dx *= R / len;
          dy *= R / len;
        }
        let jx = dx / R, jy = dy / R;
        const m = Math.hypot(jx, jy);
        if (m < 0.18) jx = jy = 0;
        this.joy.x = jx;
        this.joy.y = jy;
        this.h.joystick(true, this.joy.bx, this.joy.by, dx, dy);
      } else if (this.lookPtr && e.pointerId === this.lookPtr.id) {
        const lp = this.lookPtr;
        const dx = e.clientX - lp.x, dy = e.clientY - lp.y;
        lp.x = e.clientX;
        lp.y = e.clientY;
        lp.moved += Math.abs(dx) + Math.abs(dy);
        if (lp.moved > 10 && !lp.hold) clearTimeout(lp.timer);
        this.lookX += dx * TOUCH_LOOK;
        this.lookY += dy * TOUCH_LOOK;
      }
    }
    touchUp(e) {
      if (e.pointerId === this.joy.id) {
        this.joy.id = -1;
        this.joy.x = this.joy.y = 0;
        this.h.joystick(false, 0, 0, 0, 0);
      } else if (this.lookPtr && e.pointerId === this.lookPtr.id) {
        const lp = this.lookPtr;
        clearTimeout(lp.timer);
        if (lp.hold) this.touchMine = false;
        else if (lp.moved <= 10 && performance.now() - lp.t0 < 320) this.h.onTap();
        this.lookPtr = null;
      }
    }
  };

  // src/ui.js
  var $ = (id) => document.getElementById(id);
  var UI = class {
    constructor(game) {
      this.g = game;
      this.tex = game.tex;
      this.heartImgs = [];
      this.heartState = [];
      this.hot = [];
      this.invSlots = [];
      this.recipeEls = [];
      this.last = {};
      this.itemNameTimer = 0;
      this.bagPick = -1;
      $("stats").innerHTML = '<span id="st-wave"></span><span id="st-pandas"></span><span id="st-score"></span>';
      const hearts = $("hearts");
      for (let i = 0; i < 10; i++) {
        const img = document.createElement("img");
        img.alt = "";
        img.draggable = false;
        hearts.appendChild(img);
        this.heartImgs.push(img);
        this.heartState.push("");
      }
      const hotbar = $("hotbar");
      for (let i = 0; i < 9; i++) {
        const el = this.makeSlot();
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          game.selectSlot(i);
        });
        hotbar.appendChild(el);
        this.hot.push(el);
      }
      const grid = $("inv-grid");
      for (let i = 9; i < 36; i++) {
        const el = this.makeSlot();
        el.addEventListener("click", () => game.bagTap(i));
        grid.appendChild(el);
        this.invSlots[i] = el;
      }
      const ih = $("inv-hotbar");
      for (let i = 0; i < 9; i++) {
        const el = this.makeSlot();
        el.addEventListener("click", () => game.bagTap(i));
        ih.appendChild(el);
        this.invSlots[i] = el;
      }
      const rec = $("recipes");
      RECIPES.forEach((r, idx) => {
        const row = document.createElement("div");
        row.className = "recipe";
        row.innerHTML = `<img alt="" src="${this.tex.itemIcon(r.out[0])}"><div><div class="name"></div><div class="cost"></div></div><button type="button">Craft</button>`;
        row.querySelector(".name").textContent = itemName(r.out[0]) + (r.out[1] > 1 ? " x" + r.out[1] : "");
        row.querySelector("button").addEventListener("click", () => game.craft(idx));
        rec.appendChild(row);
        this.recipeEls.push(row);
      });
      const click = (id, fn) => $(id).addEventListener("click", (e) => {
        e.preventDefault();
        fn();
      });
      click("btn-play", () => game.start());
      click("btn-resume", () => game.resume());
      click("btn-newworld", () => game.newWorld());
      click("btn-pause", () => game.pause());
      click("btn-bag", () => game.toggleBag());
      click("bag-close", () => game.toggleBag(false));
      click("btn-sound", () => game.toggleSound());
      $("opt-sens").addEventListener("input", (e) => game.setSensitivity(parseFloat(e.target.value)));
      $("opt-sound").addEventListener("change", (e) => game.setSound(e.target.checked));
      const input = game.input;
      const hold = (id, down, up) => {
        const el = $(id);
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          try {
            el.setPointerCapture(e.pointerId);
          } catch (err) {
          }
          el.classList.add("down");
          down();
        });
        const end = (e) => {
          e.preventDefault();
          el.classList.remove("down");
          up();
        };
        el.addEventListener("pointerup", end);
        el.addEventListener("pointercancel", end);
      };
      hold("t-jump", () => {
        input.btn.jump = true;
        input.jumpTap = true;
      }, () => input.btn.jump = false);
      hold("t-mine", () => {
        input.btn.mine = true;
        input.primaryDown = true;
      }, () => input.btn.mine = false);
      hold("t-use", () => {
        input.btn.use = true;
        input.secondaryDown = true;
      }, () => {
        if (input.btn.use) input.secondaryUp = true;
        input.btn.use = false;
      });
      this.setTouchMode(input.touchMode);
    }
    makeSlot() {
      const d = document.createElement("div");
      d.className = "slot empty";
      d.innerHTML = '<img alt="" draggable="false"><span class="n"></span><div class="dur"><i></i></div>';
      return d;
    }
    setSlot(el, item, sel, pick) {
      const sig = item ? item.id + ":" + item.count + ":" + (item.dur == null ? "" : item.dur) : "";
      if (el._sig !== sig) {
        el._sig = sig;
        const img = el.firstChild;
        if (item) img.src = this.tex.itemIcon(item.id);
        else img.removeAttribute("src");
        el.children[1].textContent = item && item.count > 1 ? item.count : "";
        const max = item ? maxDurability(item.id) : 0;
        const bar = el.children[2];
        if (max && item.dur < max) {
          bar.style.display = "";
          const f = Math.max(0, item.dur / max);
          bar.firstChild.style.width = Math.round(f * 100) + "%";
          bar.firstChild.style.background = f > 0.5 ? "#5fd04a" : f > 0.2 ? "#ffd84a" : "#ff5a4a";
        } else {
          bar.style.display = "none";
        }
        el.classList.toggle("empty", !item);
        el.title = item ? itemName(item.id) : "";
      }
      el.classList.toggle("sel", !!sel);
      el.classList.toggle("pick", !!pick);
    }
    setTouchMode(on) {
      $("touch").classList.toggle("hidden", !on);
      document.body.classList.toggle("touch", on);
    }
    joystick(active, bx, by, kx, ky) {
      const base = $("joy-base"), knob = $("joy-knob");
      if (active) {
        base.style.left = bx - 62 + "px";
        base.style.top = by - 62 + "px";
        base.style.bottom = "auto";
        base.style.opacity = "1";
        knob.style.transform = `translate(${kx}px, ${ky}px)`;
      } else {
        base.style.left = base.style.top = base.style.bottom = "";
        base.style.opacity = "";
        knob.style.transform = "";
      }
    }
    show(id, on) {
      $(id).classList.toggle("hidden", !on);
    }
    setHearts(health) {
      for (let i = 0; i < 10; i++) {
        const v = health - i * 2;
        const s = v >= 2 ? "full" : v === 1 ? "half" : "empty";
        if (this.heartState[i] !== s) {
          this.heartState[i] = s;
          this.heartImgs[i].src = this.tex.heart(s);
        }
      }
    }
    setStats(wave, pandas, score, best) {
      const l = this.last;
      if (l.wave !== wave) {
        l.wave = wave;
        $("st-wave").textContent = "Wave " + wave;
      }
      if (l.pandas !== pandas) {
        l.pandas = pandas;
        $("st-pandas").textContent = "Pandas " + pandas;
      }
      if (l.score !== score || l.best !== best) {
        l.score = score;
        l.best = best;
        $("st-score").textContent = "Score " + score + (best > score ? " \xB7 best " + best : "");
      }
    }
    updateHotbar(inv, sel) {
      for (let i = 0; i < 9; i++) this.setSlot(this.hot[i], inv.slots[i], i === sel, false);
    }
    showItemName(text) {
      const el = $("itemname");
      el.textContent = text;
      el.style.opacity = "1";
      clearTimeout(this.itemNameTimer);
      this.itemNameTimer = setTimeout(() => el.style.opacity = "0", 1600);
    }
    toast(text) {
      const box = $("toasts");
      while (box.children.length >= 3) box.removeChild(box.firstChild);
      const d = document.createElement("div");
      d.className = "toast";
      d.textContent = text;
      box.appendChild(d);
      setTimeout(() => d.remove(), 2400);
    }
    banner(text) {
      const el = $("banner");
      el.textContent = text;
      el.classList.remove("show");
      void el.offsetWidth;
      el.classList.add("show");
    }
    frame(player, state) {
      this.setHearts(player.health);
      const low = player.health <= 6 && !player.dead ? 0.35 + 0.2 * Math.sin(performance.now() / 180) : 0;
      const v = Math.max(player.hurtFlash, low);
      if (Math.abs((this.last.vig || 0) - v) > 0.02) {
        this.last.vig = v;
        $("vignette").style.opacity = v.toFixed(2);
      }
      const st = player.blocking ? "BLOCKING" : "";
      if (this.last.st !== st) {
        this.last.st = st;
        $("status").textContent = st;
      }
      const ch = player.bowCharge > 0 ? Math.min(1, player.bowCharge) : 0;
      if (Math.abs((this.last.ch || 0) - ch) > 0.02) {
        this.last.ch = ch;
        const el = $("charge");
        el.style.opacity = ch > 0 ? "1" : "0";
        el.firstChild.style.width = Math.round(ch * 100) + "%";
      }
      if (this.last.water !== state.underwater) {
        this.last.water = state.underwater;
        $("water").style.opacity = state.underwater ? "1" : "0";
      }
    }
    refreshBag(inv, sel) {
      for (let i = 0; i < 36; i++) this.setSlot(this.invSlots[i], inv.slots[i], i < 9 && i === sel, i === this.bagPick);
      RECIPES.forEach((r, idx) => {
        const row = this.recipeEls[idx];
        let ok = true;
        const parts = r.in.map(([id, n]) => {
          const have = inv.count(id);
          if (have < n) ok = false;
          return `<span class="${have >= n ? "ok" : "no"}">${n} ${itemName(id)} (${have})</span>`;
        });
        row.querySelector(".cost").innerHTML = parts.join(" + ");
        row.querySelector("button").disabled = !ok;
      });
    }
    setSound(on) {
      $("btn-sound").classList.toggle("off", !on);
      $("opt-sound").checked = on;
    }
  };

  // src/audio.js
  var Sfx = class {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.last = {};
      this.noiseBuf = null;
    }
    // Must be called from a user gesture.
    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0 : 0.5;
          this.master.connect(this.ctx.destination);
          const n = this.ctx.sampleRate;
          this.noiseBuf = this.ctx.createBuffer(1, n, n);
          const d = this.noiseBuf.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
      } catch (e) {
        this.ctx = null;
      }
    }
    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.5;
    }
    tone(freq, dur, type = "sine", vol = 0.3, to = 0, delay = 0) {
      const c = this.ctx;
      if (!c) return;
      const t = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(1e-4, t);
      g.gain.linearRampToValueAtTime(vol, t + 8e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    noise(dur, vol = 0.3, freq = 800, kind = "bandpass", to = 0, delay = 0) {
      const c = this.ctx;
      if (!c) return;
      const t = c.currentTime + delay;
      const s = c.createBufferSource();
      s.buffer = this.noiseBuf;
      s.loop = true;
      const f = c.createBiquadFilter();
      f.type = kind;
      f.frequency.setValueAtTime(freq, t);
      if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
      f.Q.value = kind === "bandpass" ? 1.2 : 0.7;
      const g = c.createGain();
      g.gain.setValueAtTime(1e-4, t);
      g.gain.linearRampToValueAtTime(vol, t + 6e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(f);
      f.connect(g);
      g.connect(this.master);
      s.start(t, Math.random() * 0.5);
      s.stop(t + dur + 0.02);
    }
    play(name, arg) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const gap = name === "dig" ? 0.2 : name === "step" ? 0.25 : 0.04;
      if (this.last[name] && now - this.last[name] < gap) return;
      this.last[name] = now;
      switch (name) {
        case "dig":
        case "break": {
          const long = name === "break";
          const m = arg || "stone";
          if (m === "wood") {
            this.noise(long ? 0.2 : 0.1, 0.35, 520, "bandpass");
            this.tone(170, long ? 0.16 : 0.08, "square", 0.08, 90);
          } else if (m === "grass" || m === "dirt" || m === "sand") {
            this.noise(long ? 0.22 : 0.11, 0.4, m === "sand" ? 1400 : 380, "lowpass");
          } else if (m === "leaves") {
            this.noise(long ? 0.2 : 0.1, 0.3, 3200, "highpass");
          } else if (m === "glass") {
            this.noise(0.18, 0.3, 4200, "highpass");
            this.tone(1900, 0.12, "sine", 0.1, 1200);
          } else {
            this.noise(long ? 0.2 : 0.09, 0.4, 950, "bandpass");
            this.tone(240, 0.06, "triangle", 0.1, 150);
          }
          break;
        }
        case "place":
          this.noise(0.07, 0.35, 420, "lowpass");
          this.tone(190, 0.08, "triangle", 0.2, 110);
          break;
        case "pop":
          this.tone(620, 0.09, "sine", 0.22, 1250);
          break;
        case "hurt":
          this.tone(320, 0.2, "square", 0.2, 110);
          this.noise(0.12, 0.25, 700, "lowpass");
          break;
        case "hit":
          this.noise(0.1, 0.4, 600, "bandpass");
          this.tone(210, 0.12, "sawtooth", 0.14, 90);
          break;
        case "throw":
          this.noise(0.22, 0.28, 500, "bandpass", 1700);
          break;
        case "panda":
          this.tone(130, 0.24, "sawtooth", 0.13, 78);
          this.tone(196, 0.18, "triangle", 0.08, 120, 0.03);
          break;
        case "thud":
          this.noise(0.09, 0.3, 300, "lowpass");
          break;
        case "bow":
          this.tone(760, 0.14, "triangle", 0.2, 260);
          this.noise(0.1, 0.15, 2400, "highpass");
          break;
        case "block":
          this.tone(230, 0.12, "square", 0.16, 150);
          this.noise(0.08, 0.3, 1100, "bandpass");
          break;
        case "parry":
          this.tone(880, 0.1, "triangle", 0.25);
          this.tone(1320, 0.2, "triangle", 0.25, 0, 0.07);
          break;
        case "craft":
          this.tone(523, 0.09, "triangle", 0.2);
          this.tone(659, 0.09, "triangle", 0.2, 0, 0.08);
          this.tone(784, 0.14, "triangle", 0.2, 0, 0.16);
          break;
        case "wave":
          this.tone(392, 0.14, "square", 0.12);
          this.tone(523, 0.14, "square", 0.12, 0, 0.14);
          this.tone(659, 0.3, "square", 0.12, 0, 0.28);
          break;
        case "clear":
          this.tone(523, 0.12, "triangle", 0.2);
          this.tone(784, 0.12, "triangle", 0.2, 0, 0.12);
          this.tone(1047, 0.3, "triangle", 0.2, 0, 0.24);
          break;
        case "break-tool":
          this.noise(0.25, 0.4, 1800, "bandpass", 400);
          break;
        case "step":
          this.noise(0.05, 0.09, arg === "stone" ? 900 : 420, "lowpass");
          break;
        default:
          break;
      }
    }
  };

  // src/game.js
  var DEFAULT_SEED = 20240;
  var DAY_LENGTH = 420;
  var WHITE_UV = tileUV(T.WHITE);
  var Game = class {
    constructor() {
      this.canvas = document.getElementById("gl");
      this.state = "menu";
      this.god = false;
      this.sfx = new Sfx();
      this.tex = buildTextures();
      let touch = false;
      try {
        touch = window.matchMedia("(pointer: coarse)").matches;
      } catch (e) {
        touch = false;
      }
      this.renderer = new Renderer(this.canvas, this.tex, { antialias: !touch, scale: touch ? 0.8 : 1 });
      this.maxScale = touch ? 0.8 : 1;
      const params = new URLSearchParams(location.search);
      this.seed = params.has("seed") ? parseInt(params.get("seed"), 10) | 0 : DEFAULT_SEED;
      this.world = new World(this.seed);
      this.ents = new Entities(this);
      this.player = new Player(this);
      this.lastUnlock = -1e9;
      this.lastLockError = -1e9;
      this.tapTimer = 0;
      this.input = new Input(this.canvas, {
        playing: () => this.state === "playing",
        requestLock: () => this.requestLock(),
        onLockChange: (locked) => {
          if (!locked) {
            this.lastUnlock = performance.now();
            if (this.state === "playing" && !this.input.fallback) this.pause();
          }
        },
        onLockError: () => {
          const now = performance.now();
          if (now - this.lastLockError < 400) return;
          this.lastLockError = now;
          if (this.state !== "playing") return;
          if (now - this.lastUnlock < 1600) {
            this.pause();
            document.getElementById("menu-note").textContent = "";
            this.ui.toast("Click Resume again");
          } else {
            this.input.fallback = true;
          }
        },
        onKey: (code) => this.onKey(code),
        onWheel: (d) => this.selectSlot((this.player.sel + d + 9) % 9),
        onTap: () => {
          if (this.state !== "playing") return;
          this.input.primaryDown = true;
          this.input.btn.mine = true;
          clearTimeout(this.tapTimer);
          this.tapTimer = setTimeout(() => this.input.btn.mine = false, 130);
        },
        onTouchMode: () => this.ui.setTouchMode(true),
        joystick: (a, bx, by, kx, ky) => this.ui.joystick(a, bx, by, kx, ky)
      });
      this.ui = new UI(this);
      this.time = 0;
      this.menuTime = 0;
      this.dayTime = 0.14;
      this.score = 0;
      this.best = 0;
      try {
        this.best = parseInt(localStorage.getItem("pandaCraft.best"), 10) || 0;
      } catch (e) {
        this.best = 0;
      }
      this.sound = true;
      this.wave = 1;
      this.waveState = "rest";
      this.waveTimer = 7;
      this.toSpawn = 0;
      this.spawnTimer = 0;
      this.deadTimer = 0;
      this.frameMs = 16;
      this.scaleTimer = 0;
      this.last = performance.now();
      this.cam = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 1.2 };
      this.sky = [0, 0, 0];
      this.fx = m4.create();
      this.meshAll();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this.state === "playing") this.pause();
      });
      this.frame = this.frame.bind(this);
      requestAnimationFrame(this.frame);
    }
    // -------------------------------------------------------------------------
    // State changes
    // -------------------------------------------------------------------------
    requestLock() {
      if (this.input.touchMode) return;
      try {
        const p = this.canvas.requestPointerLock();
        if (p && p.catch) p.catch(() => this.input.h.onLockError());
      } catch (e) {
        this.input.h.onLockError();
      }
    }
    start() {
      if (this.state !== "menu") return;
      this.sfx.unlock();
      this.state = "playing";
      this.ui.show("menu", false);
      this.ui.show("hud", true);
      this.requestLock();
      for (let i = 0; i < 2; i++) this.spawnPandaNear(9, 15, true);
      this.ui.banner("Wave 1 incoming");
      this.ui.showItemName(itemName(this.player.inv.slots[this.player.sel].id));
    }
    pause() {
      if (this.state !== "playing" && this.state !== "bag") return;
      this.state = "paused";
      this.ui.show("bag", false);
      this.ui.show("pause", true);
      this.input.releaseAll();
      if (document.pointerLockElement) document.exitPointerLock();
    }
    resume() {
      if (this.state !== "paused") return;
      this.sfx.unlock();
      this.state = "playing";
      this.ui.show("pause", false);
      this.requestLock();
      this.last = performance.now();
    }
    toggleBag(force) {
      const open = force == null ? this.state !== "bag" : force;
      if (open && this.state === "playing") {
        this.state = "bag";
        this.ui.bagPick = -1;
        this.input.releaseAll();
        this.ui.refreshBag(this.player.inv, this.player.sel);
        this.ui.show("bag", true);
        if (document.pointerLockElement) document.exitPointerLock();
      } else if (!open && this.state === "bag") {
        this.state = "playing";
        this.ui.show("bag", false);
        this.requestLock();
        this.last = performance.now();
      }
    }
    newWorld() {
      this.seed = Math.random() * 2147483647 | 0;
      this.world = new World(this.seed);
      this.ents.clear();
      this.player.reset();
      this.player.invuln = 3;
      this.score = 0;
      this.wave = 1;
      this.waveState = "rest";
      this.waveTimer = 7;
      this.toSpawn = 0;
      this.dayTime = 0.14;
      this.meshAll();
      this.state = "paused";
      this.ui.show("pause", false);
      this.resume();
      this.ui.banner("New island, wave 1");
    }
    setSound(on) {
      this.sound = on;
      this.sfx.setMuted(!on);
      this.ui.setSound(on);
    }
    toggleSound() {
      this.setSound(!this.sound);
    }
    setSensitivity(v) {
      this.input.sens = v;
    }
    selectSlot(i) {
      this.player.sel = i;
      this.ui.updateHotbar(this.player.inv, i);
      const s = this.player.inv.slots[i];
      this.ui.showItemName(s ? itemName(s.id) : "Empty hand");
    }
    onKey(code) {
      if (code === "KeyM") return this.toggleSound();
      if (this.state === "playing") {
        if (code === "Escape" || code === "KeyP") this.pause();
        else if (code === "KeyE" || code === "Tab") this.toggleBag();
        else if (code.startsWith("Digit")) {
          const n = +code.slice(5);
          if (n >= 1 && n <= 9) this.selectSlot(n - 1);
        }
      } else if (this.state === "bag") {
        if (code === "KeyE" || code === "Escape" || code === "Tab") this.toggleBag(false);
      } else if (this.state === "paused") {
        if (code === "KeyP") this.resume();
      } else if (this.state === "menu") {
        if (code === "Enter") this.start();
      }
    }
    // -------------------------------------------------------------------------
    // Backpack and crafting
    // -------------------------------------------------------------------------
    bagTap(i) {
      const inv = this.player.inv;
      const pick = this.ui.bagPick;
      if (pick < 0) {
        if (inv.slots[i]) this.ui.bagPick = i;
      } else {
        const t = inv.slots[pick];
        inv.slots[pick] = inv.slots[i];
        inv.slots[i] = t;
        this.ui.bagPick = -1;
      }
      this.ui.refreshBag(inv, this.player.sel);
      this.ui.updateHotbar(inv, this.player.sel);
    }
    craft(idx) {
      const r = RECIPES[idx];
      const inv = this.player.inv;
      if (!r) return;
      for (const [id, n] of r.in) if (inv.count(id) < n) return;
      for (const [id, n] of r.in) inv.remove(id, n);
      const left = inv.add(r.out[0], r.out[1]);
      if (left > 0) {
        const p = this.player.pos;
        this.ents.spawnDrop(r.out[0], left, p.x, p.y + 1, p.z);
      }
      this.sfx.play("craft");
      this.ui.refreshBag(inv, this.player.sel);
      this.ui.updateHotbar(inv, this.player.sel);
    }
    onPickup(id, n) {
      this.sfx.play("pop");
      this.ui.toast("+" + n + " " + itemName(id));
      this.ui.updateHotbar(this.player.inv, this.player.sel);
      if (this.state === "bag") this.ui.refreshBag(this.player.inv, this.player.sel);
    }
    onPandaDefeated() {
      this.score += 100;
      this.ui.toast("+100 panda down");
      if (this.score > this.best) {
        this.best = this.score;
        try {
          localStorage.setItem("pandaCraft.best", String(this.best));
        } catch (e) {
        }
      }
    }
    onPlayerHurt() {
    }
    onPlayerDeath(cause) {
      this.deadTimer = 3.2;
      const text = cause === "fall" ? "That was a long way down. Respawning..." : "The pandas got you. Respawning...";
      document.getElementById("dead-text").textContent = text;
      this.ui.show("dead", true);
      this.wave = Math.max(1, this.wave - 1);
      this.waveState = "rest";
      this.waveTimer = 8;
      this.toSpawn = 0;
      this.ents.pandas.length = 0;
      this.ents.shots.length = 0;
    }
    // -------------------------------------------------------------------------
    // Waves
    // -------------------------------------------------------------------------
    isNight() {
      return Math.sin(this.dayTime * Math.PI * 2) < -0.05;
    }
    waveSize(w) {
      return Math.min(22, 2 + w * 2) + (this.isNight() ? 3 : 0);
    }
    spawnPandaNear(minD, maxD, anywhere) {
      const w = this.world, pl = this.player;
      const fx = -Math.sin(pl.yaw), fz = -Math.cos(pl.yaw);
      for (let t = 0; t < 60; t++) {
        const a = Math.random() * 6.283, d = minD + Math.random() * (maxD - minD);
        const x = pl.pos.x + Math.cos(a) * d, z = pl.pos.z + Math.sin(a) * d;
        if (x < 4 || z < 4 || x > w.size - 4 || z > w.size - 4) continue;
        if (!anywhere && t < 40 && ((x - pl.pos.x) * fx + (z - pl.pos.z) * fz) / d > 0.3) continue;
        const xi = Math.floor(x), zi = Math.floor(z);
        const y = w.groundAt(xi, zi);
        const below = w.get(xi, y, zi);
        if (y < SEA_LEVEL || below !== B.GRASS && !(t > 40 && below === B.SAND)) continue;
        if (w.isSolid(xi, y + 1, zi) || w.isSolid(xi, y + 2, zi)) continue;
        return this.ents.spawnPanda(xi + 0.5, y + 1, zi + 0.5, this.wave, this.isNight());
      }
      return null;
    }
    updateWaves(dt) {
      const alive = this.ents.pandas.length;
      if (this.waveState === "rest") {
        this.waveTimer -= dt;
        if (this.waveTimer <= 0) {
          this.waveState = "active";
          this.toSpawn = this.waveSize(this.wave);
          this.spawnTimer = 0;
          this.ui.banner("Wave " + this.wave);
          this.sfx.play("wave");
        }
      } else {
        if (this.toSpawn > 0) {
          this.spawnTimer -= dt;
          if (this.spawnTimer <= 0 && alive < Math.min(this.waveSize(this.wave), 5 + this.wave)) {
            if (this.spawnPandaNear(15, 30, false)) this.toSpawn--;
            this.spawnTimer = 1.1;
          }
        } else if (alive === 0) {
          this.score += 50 * this.wave;
          this.ui.banner("Wave " + this.wave + " cleared");
          this.ui.toast("+" + 50 * this.wave + " wave bonus");
          this.sfx.play("clear");
          this.wave++;
          this.waveState = "rest";
          this.waveTimer = 9;
        }
      }
    }
    // -------------------------------------------------------------------------
    // Chunk meshes
    // -------------------------------------------------------------------------
    meshAll() {
      const w = this.world, n = WORLD_CHUNKS;
      for (let i = 0; i < n * n; i++) {
        if (!w.dirty[i]) continue;
        this.renderer.setChunkMesh(i, meshChunk(w, i % n, i / n | 0));
        w.dirty[i] = 0;
      }
    }
    remesh(budget) {
      const w = this.world, n = WORLD_CHUNKS;
      const px = this.player.pos.x, pz = this.player.pos.z;
      while (budget-- > 0) {
        let best = -1, bd = Infinity;
        for (let i = 0; i < n * n; i++) {
          if (!w.dirty[i]) continue;
          const dx = i % n * CHUNK + 8 - px, dz = (i / n | 0) * CHUNK + 8 - pz;
          const d = dx * dx + dz * dz;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        if (best < 0) break;
        this.renderer.setChunkMesh(best, meshChunk(w, best % n, best / n | 0));
        w.dirty[best] = 0;
      }
    }
    // -------------------------------------------------------------------------
    // Main loop
    // -------------------------------------------------------------------------
    update(dt) {
      this.time += dt;
      this.dayTime = (this.dayTime + dt / DAY_LENGTH) % 1;
      if (this.deadTimer > 0) {
        this.deadTimer -= dt;
        if (this.deadTimer <= 0) {
          this.player.reset();
          this.player.invuln = 3;
          this.ui.show("dead", false);
        }
      }
      this.player.update(dt, this.input);
      this.ents.update(dt);
      this.updateWaves(dt);
      this.world.updateWater(dt);
      this.remesh(3);
      this.input.endFrame();
    }
    frame(now) {
      const raw = (now - this.last) / 1e3;
      this.last = now;
      const dt = clamp(raw, 0, 0.1);
      if (this.state === "playing") {
        const steps = Math.min(3, Math.max(1, Math.ceil(dt / 0.034)));
        for (let i = 0; i < steps; i++) this.update(dt / steps);
      } else {
        this.menuTime += dt;
        this.time += dt;
        this.input.endFrame();
      }
      this.draw();
      this.frameMs += (raw * 1e3 - this.frameMs) * 0.05;
      this.scaleTimer += raw;
      if (this.scaleTimer > 1.5) {
        this.scaleTimer = 0;
        const r = this.renderer;
        if (this.frameMs > 27 && r.scale > 0.5) r.scale = Math.max(0.5, r.scale - 0.1);
        else if (this.frameMs < 13 && r.scale < this.maxScale) r.scale = Math.min(this.maxScale, r.scale + 0.05);
      }
      requestAnimationFrame(this.frame);
    }
    draw() {
      const r = this.renderer, p = this.player, cam = this.cam;
      const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
      cam.fov = aspect >= 1 ? 1.2 : Math.min(1.9, 2 * Math.atan(Math.tan(0.62) / aspect));
      if (this.state === "menu") {
        const s = this.world.spawn, a = this.menuTime * 0.07 + 0.5;
        cam.x = s.x + Math.cos(a) * 9;
        cam.z = s.z + Math.sin(a) * 9;
        cam.y = s.y + 5.5;
        cam.yaw = Math.atan2(cam.x - s.x, cam.z - s.z);
        cam.pitch = -0.32;
      } else if (this.debugCam) {
        Object.assign(cam, this.debugCam);
      } else {
        cam.x = p.pos.x;
        cam.y = p.pos.y + (p.dead ? 0.5 : p.eye);
        cam.z = p.pos.z;
        cam.yaw = p.yaw;
        cam.pitch = p.pitch;
      }
      const sunA = this.dayTime * Math.PI * 2;
      const sunY = Math.sin(sunA);
      const day = smoothstep(-0.12, 0.22, sunY);
      const dusk = 1 - Math.min(1, Math.abs(sunY) / 0.3);
      const night = [0.03, 0.05, 0.11], dayC = [0.46, 0.69, 0.96], duskC = [0.96, 0.56, 0.3];
      let fogNear = 60, fogFar = 165;
      const eyeY = cam.y;
      const underwater = this.state !== "menu" && this.world.get(Math.floor(cam.x), Math.floor(eyeY), Math.floor(cam.z)) === B.WATER;
      for (let i = 0; i < 3; i++) {
        let c = lerp(night[i], dayC[i], day);
        c = lerp(c, duskC[i], dusk * 0.45);
        this.sky[i] = underwater ? 0.12 + i * 0.14 : c;
      }
      if (underwater) {
        fogNear = 1;
        fogFar = 26;
      }
      const light = underwater ? 0.75 : 0.36 + 0.64 * day;
      r.batch.reset();
      this.ents.draw(r.batch, r, this.time);
      r.fxBatch.reset();
      if (this.state !== "menu" && p.target.block && !p.dead) {
        const t = p.target.block;
        this.drawOutline(r.fxBatch, t.x, t.y, t.z);
        if (p.mining && p.mining.time > 0) {
          const stage = Math.min(4, Math.floor(p.mining.progress / p.mining.time * 5));
          const e = 3e-3;
          r.fxBatch.box(this.fx, t.x - e, t.y - e, t.z - e, t.x + 1 + e, t.y + 1 + e, t.z + 1 + e, T.CRACK0 + stage, 255, 255, 255);
        }
      }
      r.handBatch.reset();
      if (this.state !== "menu") p.drawHand(r.handBatch);
      r.render({ cam, sky: this.sky, light, fogNear, fogFar, time: this.time, sunAngle: sunA });
      if (this.state !== "menu") {
        this.ui.frame(p, { underwater });
        this.ui.updateHotbar(p.inv, p.sel);
        this.ui.setStats(this.wave, this.ents.pandas.length, this.score, this.best);
      }
    }
    // Twelve thin bars along the edges of the targeted block.
    drawOutline(b, x, y, z) {
      const m = this.fx, t = 0.012, e = 4e-3;
      const x0 = x - e, y0 = y - e, z0 = z - e, x1 = x + 1 + e, y1 = y + 1 + e, z1 = z + 1 + e;
      const bar = (ax, ay, az, bx, by, bz) => b.box(m, Math.min(ax, bx) - t, Math.min(ay, by) - t, Math.min(az, bz) - t, Math.max(ax, bx) + t, Math.max(ay, by) + t, Math.max(az, bz) + t, null, 0, 0, 0, 170, WHITE_UV);
      for (const a of [y0, y1]) for (const c of [z0, z1]) bar(x0, a, c, x1, a, c);
      for (const a of [x0, x1]) for (const c of [z0, z1]) bar(a, y0, c, a, y1, c);
      for (const a of [x0, x1]) for (const c of [y0, y1]) bar(a, c, z0, a, c, z1);
    }
  };
  function boot() {
    try {
      window.__game = new Game();
    } catch (e) {
      console.error(e);
      const el = document.getElementById("error");
      document.getElementById("error-text").textContent = String(e && e.message || e);
      el.classList.remove("hidden");
      document.getElementById("menu").classList.add("hidden");
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
