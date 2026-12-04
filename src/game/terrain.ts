import * as THREE from 'three';
import { TerrainSurface } from './types';

export const MAP_HALF_W = 700;
export const MAP_HALF_H = 480;
export const GRID_COLS = 42;
export const GRID_ROWS = 28;
export const WORLD_HALF_W = 1200;
export const WORLD_HALF_H = 900;

export interface BuildingFootprint {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  height: number;
  kind: 'APARTMENT' | 'CHURCH' | 'WAREHOUSE' | 'BARN' | 'SILO' | 'HANGAR' | 'TOWER' | 'COTTAGE';
}

export interface ForestZone {
  x: number;
  z: number;
  radius: number;
  density: number;
}

export const FOREST_ZONES: ForestZone[] = [
  // West NATO Countryside & Ridges
  { x: -590, z: -330, radius: 58, density: 64 },
  { x: -575, z: -60, radius: 52, density: 56 },
  { x: -560, z: 320, radius: 58, density: 62 },
  { x: -495, z: -145, radius: 44, density: 48 },
  { x: -375, z: 335, radius: 50, density: 54 },
  { x: -330, z: 65, radius: 46, density: 50 },
  { x: -275, z: -145, radius: 42, density: 46 },
  { x: -245, z: 215, radius: 48, density: 52 },
  { x: -240, z: -405, radius: 46, density: 48 },
  // Central Valley & Riverbank Woods
  { x: -115, z: -235, radius: 44, density: 46 },
  { x: -95, z: 225, radius: 48, density: 50 },
  { x: 18, z: -190, radius: 38, density: 42 },
  { x: 24, z: 185, radius: 42, density: 44 },
  { x: 175, z: -135, radius: 46, density: 48 },
  { x: 185, z: 135, radius: 44, density: 46 },
  { x: 180, z: -365, radius: 44, density: 46 },
  { x: 185, z: 355, radius: 48, density: 50 },
  // East Pact Countryside & Ridges
  { x: 315, z: -105, radius: 46, density: 50 },
  { x: 310, z: 75, radius: 44, density: 46 },
  { x: 365, z: -395, radius: 48, density: 50 },
  { x: 475, z: 55, radius: 50, density: 52 },
  { x: 565, z: -335, radius: 60, density: 64 },
  { x: 585, z: -55, radius: 52, density: 54 },
  { x: 560, z: 335, radius: 58, density: 62 },
];

export const BUILDING_FOOTPRINTS: BuildingFootprint[] = [
  // === NEUSTADT CITY CENTER (x: -175..45, z: -135..135) ===
  // NW District
  { x: -148, z: -96, halfW: 11.5, halfD: 7.2, height: 15.0, kind: 'APARTMENT' },
  { x: -112, z: -96, halfW: 9.5, halfD: 6.8, height: 12.5, kind: 'APARTMENT' },
  { x: -148, z: -48, halfW: 10.5, halfD: 7.0, height: 13.5, kind: 'APARTMENT' },
  { x: -112, z: -48, halfW: 9.2, halfD: 6.8, height: 17.5, kind: 'APARTMENT' },
  // NE District (Cathedral & Town Plaza)
  { x: -42, z: -96, halfW: 11.0, halfD: 7.2, height: 14.2, kind: 'APARTMENT' },
  { x: 4, z: -96, halfW: 9.2, halfD: 6.8, height: 11.8, kind: 'APARTMENT' },
  { x: -38, z: -46, halfW: 7.5, halfD: 11.5, height: 28.0, kind: 'CHURCH' },
  { x: 8, z: -46, halfW: 9.0, halfD: 6.8, height: 12.6, kind: 'APARTMENT' },
  // SW District
  { x: -148, z: 46, halfW: 10.8, halfD: 7.2, height: 14.0, kind: 'APARTMENT' },
  { x: -112, z: 48, halfW: 9.0, halfD: 6.8, height: 11.5, kind: 'APARTMENT' },
  { x: -148, z: 92, halfW: 11.5, halfD: 7.4, height: 16.0, kind: 'APARTMENT' },
  { x: -110, z: 92, halfW: 9.5, halfD: 7.0, height: 12.2, kind: 'APARTMENT' },
  // SE District
  { x: -42, z: 46, halfW: 10.2, halfD: 6.8, height: 13.0, kind: 'APARTMENT' },
  { x: 6, z: 48, halfW: 9.0, halfD: 6.8, height: 11.5, kind: 'APARTMENT' },
  { x: -42, z: 92, halfW: 11.2, halfD: 7.2, height: 14.8, kind: 'APARTMENT' },
  { x: 8, z: 94, halfW: 9.4, halfD: 6.8, height: 12.0, kind: 'APARTMENT' },

  // === FLIEGERHORST NEUSTADT (MILITARY AIRBASE: x: -460..-170, z: -345..-215) ===
  { x: -400, z: -232, halfW: 15.0, halfD: 10.5, height: 12.0, kind: 'HANGAR' },
  { x: -342, z: -232, halfW: 15.0, halfD: 10.5, height: 12.0, kind: 'HANGAR' },
  { x: -284, z: -232, halfW: 15.0, halfD: 10.5, height: 12.0, kind: 'HANGAR' },
  { x: -226, z: -232, halfW: 15.0, halfD: 10.5, height: 12.0, kind: 'HANGAR' },
  { x: -190, z: -252, halfW: 6.0, halfD: 6.0, height: 24.0, kind: 'TOWER' },
  { x: -442, z: -292, halfW: 5.5, halfD: 5.5, height: 11.0, kind: 'SILO' },
  { x: -442, z: -312, halfW: 5.5, halfD: 5.5, height: 11.0, kind: 'SILO' },
  { x: -442, z: -332, halfW: 5.5, halfD: 5.5, height: 11.0, kind: 'SILO' },

  // === WEST VILLAGE: KALTENBACH (x: -480..-390, z: 175..265) ===
  { x: -462, z: 192, halfW: 7.2, halfD: 5.4, height: 7.8, kind: 'COTTAGE' },
  { x: -420, z: 192, halfW: 6.8, halfD: 5.2, height: 7.4, kind: 'COTTAGE' },
  { x: -462, z: 238, halfW: 9.5, halfD: 6.4, height: 8.8, kind: 'BARN' },
  { x: -414, z: 238, halfW: 7.0, halfD: 5.4, height: 7.8, kind: 'COTTAGE' },
  { x: -438, z: 258, halfW: 4.5, halfD: 4.5, height: 11.5, kind: 'SILO' },

  // === EAST VILLAGE: EICHENFELD (x: 390..490, z: -245..-155) ===
  { x: 406, z: -222, halfW: 7.2, halfD: 5.4, height: 7.8, kind: 'COTTAGE' },
  { x: 452, z: -222, halfW: 6.8, halfD: 6.0, height: 17.0, kind: 'CHURCH' },
  { x: 408, z: -176, halfW: 9.5, halfD: 6.4, height: 8.8, kind: 'BARN' },
  { x: 454, z: -176, halfW: 7.2, halfD: 5.4, height: 7.6, kind: 'COTTAGE' },

  // === SOUTHEAST CROSSROADS HAMLET: BERGDORF (x: 360..460, z: 205..295) ===
  { x: 378, z: 222, halfW: 9.8, halfD: 6.5, height: 8.8, kind: 'BARN' },
  { x: 426, z: 222, halfW: 7.4, halfD: 5.4, height: 7.8, kind: 'COTTAGE' },
  { x: 382, z: 268, halfW: 7.2, halfD: 5.4, height: 7.6, kind: 'COTTAGE' },
  { x: 424, z: 268, halfW: 4.8, halfD: 4.8, height: 12.2, kind: 'SILO' },

  // === EAST INDUSTRIAL RAIL LOGISTICS YARD (x: 245..375, z: -320..-225) ===
  { x: 274, z: -304, halfW: 16.0, halfD: 7.8, height: 10.2, kind: 'WAREHOUSE' },
  { x: 332, z: -304, halfW: 15.0, halfD: 7.5, height: 9.8, kind: 'WAREHOUSE' },
  { x: 280, z: -242, halfW: 5.4, halfD: 5.4, height: 13.0, kind: 'SILO' },
  { x: 304, z: -242, halfW: 5.4, halfD: 5.4, height: 13.0, kind: 'SILO' },
];

export const BRIDGE_ZS = [-265, 0, 115, 250] as const;

export function riverCenterX(z: number): number {
  return 105 + Math.sin(z * 0.0085) * 48;
}

export function isOnBridge(x: number, z: number): boolean {
  const rx = riverCenterX(z);
  if (Math.abs(x - rx) >= 24) return false;
  for (let i = 0; i < BRIDGE_ZS.length; i++) {
    const halfSpan = i === 1 ? 8.2 : 6.6;
    if (Math.abs(z - BRIDGE_ZS[i]) < halfSpan) return true;
  }
  return false;
}

export function isInRiverWater(x: number, z: number): boolean {
  if (isOnBridge(x, z)) return false;
  const rx = riverCenterX(z);
  return Math.abs(x - rx) < 13.5;
}

export function roadZAtX(x: number): number {
  if (x > 110) {
    return Math.sin((x - 110) * 0.008) * 24;
  }
  return 0;
}

export function isOnAirfield(x: number, z: number): boolean {
  return x >= -462 && x <= -166 && z >= -348 && z <= -212;
}

export function isOnRoad(x: number, z: number): boolean {
  // Main E-W Autobahn
  if (Math.abs(z - roadZAtX(x)) < 7.2) return true;
  // North Corridor Highway (Airbase -> North Bridge -> Rail Yard -> Eichenfeld)
  if (Math.abs(z + 265) < 5.6 && x > -480 && x < 530) return true;
  // South City Crossway (Neustadt South -> City South Bridge)
  if (Math.abs(z - 115) < 5.2 && x > -190 && x < 210) return true;
  // South Valley Highway (Kaltenbach -> South Mill Bridge -> Bergdorf)
  if (Math.abs(z - 250) < 5.5 && x > -510 && x < 510) return true;
  // City Central N-S Boulevard
  if (Math.abs(x + 76) < 6.0 && z > -272 && z < 258) return true;
  // City West Ring Avenue
  if (Math.abs(x + 178) < 5.0 && z > -270 && z < 254) return true;
  // West Kaltenbach Highway
  if (Math.abs(x + 436) < 5.2 && z > -270 && z < 260) return true;
  // East Eichenfeld-Bergdorf Highway
  if (Math.abs(x - 430) < 5.2 && z > -270 && z < 260) return true;
  return false;
}

export function isInForest(x: number, z: number): boolean {
  for (let i = 0; i < FOREST_ZONES.length; i++) {
    const f = FOREST_ZONES[i];
    const dx = x - f.x;
    const dz = z - f.z;
    if (dx * dx + dz * dz <= f.radius * f.radius) return true;
  }
  return false;
}

export function isInUrbanArea(x: number, z: number): boolean {
  const inCity = x >= -176 && x <= 44 && z >= -136 && z <= 136;
  const inKaltenbach = x >= -488 && x <= -384 && z >= 170 && z <= 270;
  const inEichenfeld = x >= 384 && x <= 492 && z >= -250 && z <= -150;
  const inBergdorf = x >= 355 && x <= 465 && z >= 200 && z <= 300;
  return inCity || inKaltenbach || inEichenfeld || inBergdorf;
}

export function groundHeightAt(x: number, z: number): number {
  let h =
    Math.sin(x * 0.0068) * Math.cos(z * 0.008) * 6.5 +
    Math.sin((x - z) * 0.0045) * 4.2 +
    Math.cos(x * 0.015 + z * 0.012) * 1.4;

  // Scenic Perimeter Ridges & Tactical Overlooks
  const nwHill = Math.hypot(x + 565, z + 385);
  if (nwHill < 190) h += Math.cos((nwHill / 190) * (Math.PI * 0.5)) * 18.0;

  const seHill = Math.hypot(x - 565, z - 365);
  if (seHill < 195) h += Math.cos((seHill / 195) * (Math.PI * 0.5)) * 17.0;

  const swHill = Math.hypot(x + 555, z - 380);
  if (swHill < 170) h += Math.cos((swHill / 170) * (Math.PI * 0.5)) * 13.5;

  const neHill = Math.hypot(x - 560, z + 375);
  if (neHill < 180) h += Math.cos((neHill / 180) * (Math.PI * 0.5)) * 15.0;

  // Flatten Neustadt City plateau
  const cmx = THREE.MathUtils.smoothstep(Math.abs(x + 65), 115, 165);
  const cmz = THREE.MathUtils.smoothstep(Math.abs(z), 135, 185);
  h = THREE.MathUtils.lerp(0.6, h, Math.max(cmx, cmz));

  // Flatten Military Airbase plateau
  const amx = THREE.MathUtils.smoothstep(Math.abs(x + 314), 152, 200);
  const amz = THREE.MathUtils.smoothstep(Math.abs(z + 280), 74, 118);
  h = THREE.MathUtils.lerp(0.7, h, Math.max(amx, amz));

  // Flatten Villages & Rail Yard
  for (const [fx, fz, rad] of [
    [-436, 220, 74],
    [432, -200, 74],
    [405, 250, 72],
    [310, -270, 92],
  ]) {
    const fd = Math.hypot(x - fx, z - fz);
    if (fd < rad) {
      const t = THREE.MathUtils.smoothstep(fd, rad * 0.55, rad);
      h = THREE.MathUtils.lerp(0.65, h, t);
    }
  }

  // Smooth River Valley & Embankments
  const rx = riverCenterX(z);
  const rDist = Math.abs(x - rx);
  if (rDist < 42) {
    const bankT = THREE.MathUtils.smoothstep(rDist, 14, 42);
    const channelDepth = rDist < 12 ? -3.4 : THREE.MathUtils.lerp(-3.4, 0.25, (rDist - 12) / 30);
    h = THREE.MathUtils.lerp(channelDepth, h, bankT);
  }

  // Smooth Bridge Approaches
  for (const bz of BRIDGE_ZS) {
    if (rDist < 42 && Math.abs(z - bz) < 16) {
      const roadBlend = THREE.MathUtils.smoothstep(Math.abs(z - bz), 6, 16);
      h = THREE.MathUtils.lerp(0.7, h, roadBlend);
    }
  }

  return h;
}

export function getTerrainAt(
  x: number,
  z: number,
): { surface: TerrainSurface; speedMult: number; coverMult: number; stealthBonus: number } {
  if (isOnBridge(x, z)) {
    return { surface: 'BRIDGE', speedMult: 1.0, coverMult: 1.05, stealthBonus: 0 };
  }
  if (isInRiverWater(x, z)) {
    return { surface: 'WATER', speedMult: 0.25, coverMult: 1.25, stealthBonus: 0 };
  }
  if (isOnAirfield(x, z)) {
    return { surface: 'AIRFIELD', speedMult: 1.0, coverMult: 1.05, stealthBonus: 0 };
  }
  if (isOnRoad(x, z)) {
    return { surface: 'ROAD', speedMult: 1.0, coverMult: 1.05, stealthBonus: 0 };
  }
  if (isInUrbanArea(x, z)) {
    return { surface: 'URBAN', speedMult: 0.85, coverMult: 0.56, stealthBonus: 0.35 };
  }
  if (isInForest(x, z)) {
    return { surface: 'FOREST', speedMult: 0.72, coverMult: 0.65, stealthBonus: 0.42 };
  }
  return { surface: 'FIELD', speedMult: 0.92, coverMult: 1.0, stealthBonus: 0.04 };
}

export function resolveBuildingCollision(
  x: number,
  z: number,
  unitRadius: number,
): { x: number; z: number; hit: boolean } {
  let outX = x;
  let outZ = z;
  let hit = false;

  for (let i = 0; i < BUILDING_FOOTPRINTS.length; i++) {
    const b = BUILDING_FOOTPRINTS[i];
    const ex = b.halfW + unitRadius;
    const ez = b.halfD + unitRadius;
    const dx = outX - b.x;
    const dz = outZ - b.z;
    if (Math.abs(dx) < ex && Math.abs(dz) < ez) {
      hit = true;
      const penX = ex - Math.abs(dx);
      const penZ = ez - Math.abs(dz);
      if (penX < penZ) {
        outX += dx >= 0 ? penX + 0.08 : -(penX + 0.08);
      } else {
        outZ += dz >= 0 ? penZ + 0.08 : -(penZ + 0.08);
      }
    }
  }
  return { x: outX, z: outZ, hit };
}

export function hasLineOfSight(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  viewerIsAir = false,
  targetIsAir = false,
): boolean {
  if (viewerIsAir || targetIsAir) return true;
  const dist = Math.hypot(x2 - x1, z2 - z1);
  if (dist < 10) return true;

  const steps = Math.min(34, Math.max(6, Math.floor(dist / 10)));
  const h1 = groundHeightAt(x1, z1) + 2.5;
  const h2 = groundHeightAt(x2, z2) + 2.5;
  let forestSteps = 0;

  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    const rayY = h1 + (h2 - h1) * t;

    if (groundHeightAt(px, pz) > rayY + 2.2) return false;

    for (let i = 0; i < BUILDING_FOOTPRINTS.length; i++) {
      const b = BUILDING_FOOTPRINTS[i];
      if (Math.abs(px - b.x) < b.halfW && Math.abs(pz - b.z) < b.halfD) {
        return false;
      }
    }

    if (isInForest(px, pz)) {
      forestSteps++;
      if (forestSteps >= 4) return false;
    }
  }
  return true;
}

function createWindowFacadeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8c3b6';
  ctx.fillRect(0, 0, 256, 256);

  // Architectural floor bands & subtle plaster variation
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = 'rgba(40,42,46,0.14)';
    ctx.fillRect(0, y, 256, 3);
  }
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const wx = 8 + col * 31;
      const wy = 7 + row * 32;
      ctx.fillStyle = '#24313d';
      ctx.fillRect(wx, wy, 17, 19);
      ctx.fillStyle = (row + col) % 5 === 0 ? '#d6be86' : '#3a4e5e';
      ctx.fillRect(wx + 2, wy + 2, 13, 15);
      ctx.fillStyle = '#edeae0';
      ctx.fillRect(wx - 1, wy + 19, 19, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGroundTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 2048;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const toX = (wx: number) => ((wx + WORLD_HALF_W) / (WORLD_HALF_W * 2)) * w;
  const toY = (wz: number) => ((wz + WORLD_HALF_H) / (WORLD_HALF_H * 2)) * h;
  const sx = w / (WORLD_HALF_W * 2);
  const sy = h / (WORLD_HALF_H * 2);

  // Rich European Meadow Base
  ctx.fillStyle = '#4e6338';
  ctx.fillRect(0, 0, w, h);

  // Farmland Agricultural Patchwork
  const fields = [
    { x: -690, z: -470, w: 210, h: 150, c: '#5e6d3d' },
    { x: -690, z: -150, w: 195, h: 180, c: '#7d7441' },
    { x: -690, z: 240, w: 205, h: 175, c: '#536539' },
    { x: -450, z: -40, w: 210, h: 150, c: '#746d3d' },
    { x: -370, z: 295, w: 225, h: 160, c: '#5b673c' },
    { x: -190, z: -460, w: 220, h: 145, c: '#7c7340' },
    { x: -165, z: 280, w: 220, h: 165, c: '#4b5c36' },
    { x: 185, z: -465, w: 210, h: 155, c: '#65703e' },
    { x: 420, z: -460, w: 240, h: 165, c: '#536438' },
    { x: 205, z: 20, w: 185, h: 145, c: '#687342' },
    { x: 430, z: 25, w: 240, h: 160, c: '#7e7442' },
    { x: 225, z: 315, w: 245, h: 155, c: '#5a683a' },
    { x: 495, z: 295, w: 210, h: 165, c: '#6f6b3e' },
  ];
  for (const f of fields) {
    ctx.fillStyle = f.c;
    const fx = toX(f.x);
    const fy = toY(f.z);
    const fw = f.w * sx;
    const fh = f.h * sy;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = 'rgba(28, 32, 18, 0.16)';
    ctx.lineWidth = 1;
    for (let y = fy + 4; y < fy + fh; y += 5) {
      ctx.beginPath();
      ctx.moveTo(fx, y);
      ctx.lineTo(fx + fw, y);
      ctx.stroke();
    }
  }

  // Organic ground speckling
  for (let i = 0; i < 12000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(26,36,16,0.1)' : 'rgba(148,158,92,0.08)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4);
  }

  // Forest moss floors
  for (const fz of FOREST_ZONES) {
    const cx = toX(fz.x);
    const cy = toY(fz.z);
    const rad = fz.radius * sx;
    const grad = ctx.createRadialGradient(cx, cy, rad * 0.12, cx, cy, rad * 1.15);
    grad.addColorStop(0, 'rgba(34, 46, 22, 0.94)');
    grad.addColorStop(1, 'rgba(34, 46, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Urban & Industrial Hardstanding Districts
  // Neustadt City
  ctx.fillStyle = '#686a66';
  ctx.fillRect(toX(-178), toY(-136), 224 * sx, 272 * sy);
  // Kaltenbach
  ctx.fillStyle = '#706a5f';
  ctx.fillRect(toX(-486), toY(172), 102 * sx, 100 * sy);
  // Eichenfeld
  ctx.fillStyle = '#706a5f';
  ctx.fillRect(toX(386), toY(-248), 106 * sx, 98 * sy);
  // Bergdorf
  ctx.fillStyle = '#706a5f';
  ctx.fillRect(toX(358), toY(202), 106 * sx, 96 * sy);
  // East Rail Yard Gravel & Ballast
  ctx.fillStyle = '#535553';
  ctx.fillRect(toX(242), toY(-324), 146 * sx, 106 * sy);
  // Parallel Rail Track Lines
  ctx.strokeStyle = '#8e9296';
  ctx.lineWidth = 1.6;
  for (const rz of [-284, -276, -268]) {
    ctx.beginPath();
    ctx.moveTo(toX(220), toY(rz));
    ctx.lineTo(toX(420), toY(rz));
    ctx.stroke();
  }

  // Fliegerhorst Neustadt Airbase Concrete Apron & Runway
  ctx.fillStyle = '#56595c';
  ctx.fillRect(toX(-462), toY(-348), 296 * sx, 136 * sy);

  // Main Asphalt Runway (260m x 28m)
  ctx.fillStyle = '#2b2f33';
  ctx.fillRect(toX(-446), toY(-318), 260 * sx, 28 * sy);
  // Parallel Taxiway
  ctx.fillStyle = '#383c40';
  ctx.fillRect(toX(-438), toY(-276), 240 * sx, 11 * sy);
  // Taxiway connectors
  for (const tx of [-418, -320, -218]) {
    ctx.fillRect(toX(tx), toY(-292), 10 * sx, 22 * sy);
  }
  // Runway Threshold Stripes & Dashed Centerline
  ctx.fillStyle = '#e5e7eb';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(toX(-442), toY(-315 + i * 3.1), 10 * sx, 1.5 * sy);
    ctx.fillRect(toX(-200), toY(-315 + i * 3.1), 10 * sx, 1.5 * sy);
  }
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(toX(-424), toY(-304));
  ctx.lineTo(toX(-208), toY(-304));
  ctx.stroke();
  ctx.setLineDash([]);

  // River Sand & Muddy Banks
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6e5e46';
  ctx.lineWidth = 34 * sx;
  ctx.beginPath();
  for (let wz = -WORLD_HALF_H; wz <= WORLD_HALF_H; wz += 10) {
    const wx = riverCenterX(wz);
    if (wz === -WORLD_HALF_H) ctx.moveTo(toX(wx), toY(wz));
    else ctx.lineTo(toX(wx), toY(wz));
  }
  ctx.stroke();

  // Road Network
  const drawRoad = (pts: [number, number][], widthM: number, color: string, dashed = false) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = widthM * sx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) ctx.moveTo(toX(px), toY(pz));
      else ctx.lineTo(toX(px), toY(pz));
    });
    ctx.stroke();

    if (dashed) {
      ctx.save();
      ctx.strokeStyle = '#e2dfd5';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      pts.forEach(([px, pz], idx) => {
        if (idx === 0) ctx.moveTo(toX(px), toY(pz));
        else ctx.lineTo(toX(px), toY(pz));
      });
      ctx.stroke();
      ctx.restore();
    }
  };

  const mainHwy: [number, number][] = [];
  for (let wx = -WORLD_HALF_W; wx <= WORLD_HALF_W; wx += 20) {
    mainHwy.push([wx, roadZAtX(wx)]);
  }
  drawRoad(mainHwy, 13.5, '#34373a', true);
  drawRoad([[-480, -265], [530, -265]], 10.5, '#3c3f42', true);
  drawRoad([[-190, 115], [210, 115]], 9.6, '#424548', false);
  drawRoad([[-510, 250], [510, 250]], 10.2, '#404345', true);
  drawRoad([[-76, -272], [-76, 258]], 11.2, '#3d4043', false);
  drawRoad([[-178, -270], [-178, 254]], 9.2, '#474a4d', false);
  drawRoad([[-436, -270], [-436, 260]], 9.6, '#46494b', false);
  drawRoad([[430, -270], [430, 260]], 9.6, '#46494b', false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function buildSkyDome(sunDir: THREE.Vector3): { mesh: THREE.Mesh; geo: THREE.BufferGeometry; mat: THREE.ShaderMaterial } {
  const geo = new THREE.SphereGeometry(2350, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDir.clone().normalize() },
      uHorizonColor: { value: new THREE.Color(0xe7c392) },
      uMidSkyColor: { value: new THREE.Color(0x95b2cb) },
      uZenithColor: { value: new THREE.Color(0x4f78a6) },
      uSunColor: { value: new THREE.Color(0xfff1c9) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uHorizonColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uZenithColor;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidSkyColor, smoothstep(0.0, 0.24, h));
        col = mix(col, uZenithColor, smoothstep(0.22, 0.78, h));
        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += uSunColor * pow(sunDot, 22.0) * 0.42;
        col += vec3(1.0, 0.96, 0.84) * smoothstep(0.9985, 0.9996, sunDot) * 1.1;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, geo, mat };
}

function buildCompositeBuilding(
  b: BuildingFootprint,
  wallTex: THREE.CanvasTexture,
  castShadow: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const baseY = groundHeightAt(b.x, b.z);
  group.position.set(b.x, baseY, b.z);

  const w = b.halfW * 2;
  const d = b.halfD * 2;

  if (b.kind === 'APARTMENT') {
    const facadeMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      color: 0xd9d2c4,
      roughness: 0.84,
      metalness: 0.05,
    });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b4045, roughness: 0.9 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x747b82, roughness: 0.65, metalness: 0.25 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.height, d), facadeMat);
    body.position.y = b.height / 2;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    group.add(body);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), roofMat);
    parapet.position.y = b.height + 0.35;
    parapet.castShadow = castShadow;
    group.add(parapet);

    const hvac = new THREE.Mesh(new THREE.BoxGeometry(w * 0.26, 1.4, d * 0.3), trimMat);
    hvac.position.set(w * 0.18, b.height + 1.0, -d * 0.14);
    hvac.castShadow = castShadow;
    group.add(hvac);
  } else if (b.kind === 'COTTAGE') {
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.88 });
    const tileRoofMat = new THREE.MeshStandardMaterial({ color: 0x8a422b, roughness: 0.78 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.height * 0.65, d), plasterMat);
    body.position.y = (b.height * 0.65) / 2;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    group.add(body);

    const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.72, b.height * 0.55, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, tileRoofMat);
    roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    roof.position.y = b.height * 0.65 + (b.height * 0.55) / 2;
    roof.castShadow = castShadow;
    group.add(roof);
  } else if (b.kind === 'HANGAR') {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x626b72, roughness: 0.52, metalness: 0.45 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.65, metalness: 0.35 });

    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.5, w * 0.5, d, 14, 1, false, 0, Math.PI),
      steelMat,
    );
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = Math.PI / 2;
    arch.scale.set(1, 0.68, 1);
    arch.position.y = b.height * 0.38;
    arch.castShadow = castShadow;
    arch.receiveShadow = true;
    group.add(arch);

    const baseWalls = new THREE.Mesh(new THREE.BoxGeometry(w, b.height * 0.4, d), trimMat);
    baseWalls.position.y = b.height * 0.2;
    baseWalls.castShadow = castShadow;
    group.add(baseWalls);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.78, b.height * 0.55, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x1b2126, roughness: 0.7 }),
    );
    door.position.set(0, b.height * 0.28, -d * 0.5 - 0.06);
    group.add(door);
  } else if (b.kind === 'TOWER') {
    const concMat = new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.82 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x223847,
      roughness: 0.1,
      metalness: 0.3,
      clearcoat: 1.0,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.0, b.height * 0.76, 8), concMat);
    shaft.position.y = (b.height * 0.76) / 2;
    shaft.castShadow = castShadow;
    group.add(shaft);

    const cab = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.0, 4.0, 8), glassMat);
    cab.position.y = b.height * 0.76 + 2.0;
    cab.castShadow = castShadow;
    group.add(cab);

    const roof = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.5, 0.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.6, metalness: 0.5 }),
    );
    roof.position.y = b.height * 0.76 + 4.3;
    group.add(roof);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff4d4d }),
    );
    beacon.position.y = b.height * 0.76 + 5.6;
    group.add(beacon);
  } else if (b.kind === 'CHURCH') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd0c8b8, roughness: 0.86 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x37424a, roughness: 0.62, metalness: 0.18 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(w, 11.5, d), stoneMat);
    nave.position.y = 5.75;
    nave.castShadow = castShadow;
    nave.receiveShadow = true;
    group.add(nave);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(w * 0.54, 20.0, w * 0.54), stoneMat);
    tower.position.set(0, 10.0, -d * 0.25);
    tower.castShadow = castShadow;
    group.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.38, 10.0, 4), slateMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(0, 20.0 + 5.0, -d * 0.25);
    spire.castShadow = castShadow;
    group.add(spire);
  } else if (b.kind === 'WAREHOUSE') {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x6a7278, roughness: 0.7, metalness: 0.28 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x424a50, roughness: 0.55, metalness: 0.42 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.height, d), wallMat);
    body.position.y = b.height / 2;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    group.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.85, d + 0.6), roofMat);
    roof.position.y = b.height + 0.4;
    group.add(roof);
  } else if (b.kind === 'SILO') {
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xa6b0b4, roughness: 0.34, metalness: 0.68 });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(b.halfW * 0.86, b.halfW * 0.86, b.height, 18), metalMat);
    tank.position.y = b.height / 2;
    tank.castShadow = castShadow;
    tank.receiveShadow = true;
    group.add(tank);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(b.halfW * 0.86, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      metalMat,
    );
    dome.position.y = b.height;
    group.add(dome);
  } else {
    // BARN
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x7e4832, roughness: 0.86 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x4a3e38, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, b.height * 0.75, d), timberMat);
    body.position.y = (b.height * 0.75) / 2;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    group.add(body);
    const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.74, b.height * 0.48, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    roof.position.y = b.height * 0.75 + (b.height * 0.48) / 2;
    group.add(roof);
  }

  return group;
}

function buildStaticParkedJet(x: number, z: number, yaw: number, castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z), z);
  g.rotation.y = yaw;

  const airframeMat = new THREE.MeshStandardMaterial({ color: 0x7a838a, roughness: 0.42, metalness: 0.55 });
  const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x1a2c38, roughness: 0.1, clearcoat: 1.0 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.7, metalness: 0.4 });

  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.88, 11.5, 10), airframeMat);
  fuse.rotation.x = Math.PI / 2;
  fuse.position.y = 1.65;
  fuse.castShadow = castShadow;
  g.add(fuse);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8, 10), darkMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.65, 7.1);
  g.add(nose);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 2.2);
  wingShape.lineTo(5.4, -2.0);
  wingShape.lineTo(5.4, -3.2);
  wingShape.lineTo(0, -2.2);
  wingShape.lineTo(-5.4, -3.2);
  wingShape.lineTo(-5.4, -2.0);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
  });
  wingGeo.rotateX(Math.PI / 2);
  const wings = new THREE.Mesh(wingGeo, airframeMat);
  wings.position.set(0, 1.6, 0);
  wings.castShadow = castShadow;
  g.add(wings);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 2.8), canopyMat);
  canopy.position.set(0, 2.3, 3.2);
  g.add(canopy);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 2.0), airframeMat);
  fin.position.set(0, 2.85, -4.4);
  g.add(fin);

  return g;
}

function buildRailCar(x: number, z: number, colorHex: number, castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z), z);
  const carMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72, metalness: 0.25 });
  const bogieMat = new THREE.MeshStandardMaterial({ color: 0x25282b, roughness: 0.85, metalness: 0.45 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.9, 3.0), carMat);
  body.position.y = 2.1;
  body.castShadow = castShadow;
  g.add(body);

  for (const bx of [-3.8, 3.8]) {
    const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 2.8), bogieMat);
    bogie.position.set(bx, 0.45, 0);
    g.add(bogie);
  }
  return g;
}

function buildBridge(x: number, z: number, width: number, length: number, castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x8d8f88, roughness: 0.86, metalness: 0.06 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x323539, roughness: 0.9 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x596066, roughness: 0.45, metalness: 0.6 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(length, 1.35, width), concreteMat);
  deck.position.y = 0.05;
  deck.receiveShadow = true;
  deck.castShadow = castShadow;
  g.add(deck);

  const roadTop = new THREE.Mesh(new THREE.BoxGeometry(length, 0.16, width - 1.6), asphaltMat);
  roadTop.position.y = 0.74;
  roadTop.receiveShadow = true;
  g.add(roadTop);

  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 1.0, 0.45), railMat);
    rail.position.set(0, 1.15, side * (width * 0.5 - 0.35));
    g.add(rail);
  }

  for (const px of [-length * 0.28, length * 0.28]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.5, width * 0.82), concreteMat);
    pier.position.set(px, -2.6, 0);
    g.add(pier);
  }
  return g;
}

export function buildBattlefieldEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  sunDir: THREE.Vector3,
  isSoftwareGl: boolean,
): { disposeTerrain: () => void } {
  const disposables: Array<{ dispose: () => void }> = [];

  // 0. Golden-Hour Atmospheric Sky Dome
  const sky = buildSkyDome(sunDir);
  scene.add(sky.mesh);
  disposables.push(sky.geo, sky.mat);

  // 1. Expanded 2400m x 1800m Heightfield with Procedural Micro-Detail Shader
  const segX = 240;
  const segZ = 180;
  const terrainGeo = new THREE.PlaneGeometry(WORLD_HALF_W * 2, WORLD_HALF_H * 2, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = isOnBridge(vx, vz) ? -2.8 : groundHeightAt(vx, vz);
    pos.setY(i, vy);
  }
  terrainGeo.computeVertexNormals();

  const groundTex = createGroundTexture(renderer);
  const terrainMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.9,
    metalness: 0.02,
  });

  // Inject crisp world-space micro-grain & hill-slope contrast so ground never looks blurry zoomed in
  terrainMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;
         float hash21(vec2 p) {
           p = fract(p * vec2(123.34, 456.21));
           p += dot(p, p + 45.32);
           return fract(p.x * p.y);
         }
         float vNoise(vec2 p) {
           vec2 i = floor(p);
           vec2 f = fract(p);
           f = f * f * (3.0 - 2.0 * f);
           float a = hash21(i);
           float b = hash21(i + vec2(1.0, 0.0));
           float c = hash21(i + vec2(0.0, 1.0));
           float d = hash21(i + vec2(1.0, 1.0));
           return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
         }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float n1 = vNoise(vTerrainWorldPos.xz * 0.18);
         float n2 = vNoise(vTerrainWorldPos.xz * 0.72);
         float micro = (n1 * 0.65 + n2 * 0.35) - 0.5;
         diffuseColor.rgb *= (1.0 + micro * 0.22);
         float ridgeTint = smoothstep(5.0, 22.0, vTerrainWorldPos.y);
         diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1.02, 0.92), ridgeTint * 0.45);`,
      );
  };

  const groundMesh = new THREE.Mesh(terrainGeo, terrainMat);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);
  disposables.push(terrainGeo, groundTex, terrainMat);

  // 2. River Water Surface
  const waterGeo = new THREE.PlaneGeometry(92, WORLD_HALF_H * 2, 1, 128);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const lx = wPos.getX(i);
    const lz = wPos.getZ(i);
    wPos.setX(i, lx + riverCenterX(lz));
  }
  waterGeo.computeVertexNormals();
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b5569,
    roughness: 0.14,
    metalness: 0.16,
    clearcoat: 0.88,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.9,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -1.25;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);
  disposables.push(waterGeo, waterMat);

  // 3. Four River Bridges
  for (let i = 0; i < BRIDGE_ZS.length; i++) {
    const bz = BRIDGE_ZS[i];
    const bw = i === 1 ? 14.4 : 11.4;
    scene.add(buildBridge(riverCenterX(bz), bz, bw, 44, !isSoftwareGl));
  }

  // 4. Airbase Runway Lights (bloom accents)
  const lightGeo = new THREE.SphereGeometry(0.45, 6, 6);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const rwyLights = new THREE.InstancedMesh(lightGeo, lightMat, 44);
  const rDummy = new THREE.Object3D();
  let lIdx = 0;
  for (let lx = -444; lx <= -190; lx += 24) {
    for (const lz of [-319, -289]) {
      if (lIdx < 44) {
        rDummy.position.set(lx, groundHeightAt(lx, lz) + 0.45, lz);
        rDummy.updateMatrix();
        rwyLights.setMatrixAt(lIdx++, rDummy.matrix);
      }
    }
  }
  rwyLights.count = lIdx;
  rwyLights.instanceMatrix.needsUpdate = true;
  rwyLights.computeBoundingSphere();
  scene.add(rwyLights);
  disposables.push(lightGeo, lightMat);

  // Static Parked Fighter Jets & Rail Freight Cars
  scene.add(buildStaticParkedJet(-400, -256, 0.28, !isSoftwareGl));
  scene.add(buildStaticParkedJet(-342, -256, 0.18, !isSoftwareGl));
  scene.add(buildStaticParkedJet(-284, -256, 0.22, !isSoftwareGl));
  scene.add(buildStaticParkedJet(-226, -256, 0.12, !isSoftwareGl));

  scene.add(buildRailCar(265, -276, 0x6b3a2e, !isSoftwareGl));
  scene.add(buildRailCar(280, -276, 0x3b4d5e, !isSoftwareGl));
  scene.add(buildRailCar(295, -276, 0x4f5a44, !isSoftwareGl));
  scene.add(buildRailCar(326, -268, 0x755939, !isSoftwareGl));

  // 5. All City, Village, Airbase & Rail Buildings
  const wallTex = createWindowFacadeTexture();
  disposables.push(wallTex);
  for (const b of BUILDING_FOOTPRINTS) {
    scene.add(buildCompositeBuilding(b, wallTex, !isSoftwareGl));
  }

  // 6. Lush Multi-Tiered Pine & Multi-Cluster Oak Forests (InstancedMesh)
  let totalTrees = 0;
  for (const f of FOREST_ZONES) totalTrees += f.density;

  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.52, 4.4, 7);
  trunkGeo.translate(0, 2.2, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 });

  const pineBotGeo = new THREE.ConeGeometry(2.8, 4.3, 8);
  pineBotGeo.translate(0, 4.3, 0);
  const pineMidGeo = new THREE.ConeGeometry(2.2, 4.0, 8);
  pineMidGeo.translate(0, 6.6, 0);
  const pineTopGeo = new THREE.ConeGeometry(1.45, 3.6, 8);
  pineTopGeo.translate(0, 8.8, 0);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, flatShading: true });

  const oakMainGeo = new THREE.IcosahedronGeometry(2.35, 1);
  oakMainGeo.translate(0, 5.6, 0);
  const oakSideGeo = new THREE.IcosahedronGeometry(1.6, 1);
  oakSideGeo.translate(1.35, 4.8, 0.55);
  const oakTopGeo = new THREE.IcosahedronGeometry(1.55, 1);
  oakTopGeo.translate(-0.85, 6.7, -0.5);
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true });

  const pineMax = Math.ceil(totalTrees * 0.62);
  const oakMax = totalTrees - pineMax;

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, totalTrees);
  const pineBotInst = new THREE.InstancedMesh(pineBotGeo, pineMat, pineMax);
  const pineMidInst = new THREE.InstancedMesh(pineMidGeo, pineMat, pineMax);
  const pineTopInst = new THREE.InstancedMesh(pineTopGeo, pineMat, pineMax);

  const oakMainInst = new THREE.InstancedMesh(oakMainGeo, oakMat, oakMax);
  const oakSideInst = new THREE.InstancedMesh(oakSideGeo, oakMat, oakMax);
  const oakTopInst = new THREE.InstancedMesh(oakTopGeo, oakMat, oakMax);

  for (const m of [
    trunkInst,
    pineBotInst,
    pineMidInst,
    pineTopInst,
    oakMainInst,
    oakSideInst,
    oakTopInst,
  ]) {
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = true;
  }

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const tintBright = new THREE.Color();
  let tIdx = 0;
  let pIdx = 0;
  let oIdx = 0;

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const fz of FOREST_ZONES) {
    for (let i = 0; i < fz.density; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * fz.radius;
      const tx = fz.x + Math.cos(ang) * dist;
      const tz = fz.z + Math.sin(ang) * dist;
      if (isOnRoad(tx, tz) || isInRiverWater(tx, tz) || isOnAirfield(tx, tz)) continue;

      const ty = groundHeightAt(tx, tz);
      const scale = 0.88 + rand() * 0.45;
      dummy.position.set(tx, ty, tz);
      dummy.rotation.set((rand() - 0.5) * 0.06, rand() * Math.PI * 2, (rand() - 0.5) * 0.06);
      dummy.scale.set(scale, scale * (0.9 + rand() * 0.25), scale);
      dummy.updateMatrix();

      trunkInst.setMatrixAt(tIdx++, dummy.matrix);

      if (tIdx % 3 !== 0 && pIdx < pineMax) {
        pineBotInst.setMatrixAt(pIdx, dummy.matrix);
        pineMidInst.setMatrixAt(pIdx, dummy.matrix);
        pineTopInst.setMatrixAt(pIdx, dummy.matrix);
        tint.setHSL(0.28 + rand() * 0.04, 0.36 + rand() * 0.1, 0.21 + rand() * 0.08);
        tintBright.copy(tint).offsetHSL(0.01, 0.04, 0.05);
        pineBotInst.setColorAt(pIdx, tint);
        pineMidInst.setColorAt(pIdx, tint);
        pineTopInst.setColorAt(pIdx, tintBright);
        pIdx++;
      } else if (oIdx < oakMax) {
        oakMainInst.setMatrixAt(oIdx, dummy.matrix);
        oakSideInst.setMatrixAt(oIdx, dummy.matrix);
        oakTopInst.setMatrixAt(oIdx, dummy.matrix);
        tint.setHSL(0.22 + rand() * 0.09, 0.38 + rand() * 0.12, 0.27 + rand() * 0.09);
        tintBright.copy(tint).offsetHSL(-0.02, 0.05, 0.06);
        oakMainInst.setColorAt(oIdx, tint);
        oakSideInst.setColorAt(oIdx, tint);
        oakTopInst.setColorAt(oIdx, tintBright);
        oIdx++;
      }
    }
  }

  trunkInst.count = tIdx;
  pineBotInst.count = pIdx;
  pineMidInst.count = pIdx;
  pineTopInst.count = pIdx;
  oakMainInst.count = oIdx;
  oakSideInst.count = oIdx;
  oakTopInst.count = oIdx;

  for (const m of [
    trunkInst,
    pineBotInst,
    pineMidInst,
    pineTopInst,
    oakMainInst,
    oakSideInst,
    oakTopInst,
  ]) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    scene.add(m);
  }

  // 7. Countryside Field Boulders & Riverbank Rocks
  const rockGeo = new THREE.DodecahedronGeometry(1.4, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x777974, roughness: 0.92, flatShading: true });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, 90);
  let rIdx = 0;
  for (let i = 0; i < 90; i++) {
    const rx = (rand() - 0.5) * (MAP_HALF_W * 1.9);
    const rz = (rand() - 0.5) * (MAP_HALF_H * 1.9);
    if (isOnRoad(rx, rz) || isOnAirfield(rx, rz) || isInUrbanArea(rx, rz)) continue;
    const ry = groundHeightAt(rx, rz);
    dummy.position.set(rx, ry + 0.15, rz);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    const rs = 0.65 + rand() * 1.1;
    dummy.scale.set(rs * 1.3, rs * 0.7, rs);
    dummy.updateMatrix();
    rockInst.setMatrixAt(rIdx++, dummy.matrix);
  }
  rockInst.count = rIdx;
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  disposables.push(
    trunkGeo,
    trunkMat,
    pineBotGeo,
    pineMidGeo,
    pineTopGeo,
    pineMat,
    oakMainGeo,
    oakSideGeo,
    oakTopGeo,
    oakMat,
    rockGeo,
    rockMat,
  );

  return {
    disposeTerrain: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
