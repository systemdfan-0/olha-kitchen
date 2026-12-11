import * as THREE from 'three';
import type { FacadeId, StoneId } from '../data/kitchenConfig';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const TEX_SIZE = 512;
const MAX_ANISOTROPY = 4;

const facadeCache = new Map<FacadeId, PBRTextureSet>();
const stoneCache = new Map<StoneId, PBRTextureSet>();
let floorCache: PBRTextureSet | null = null;
let wallCache: PBRTextureSet | null = null;
let oakInteriorCache: PBRTextureSet | null = null;

/** Fast deterministic PRNG (Mulberry32) */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 2D tileable value noise grid */
function createTileableNoise(gridSize: number, seed: number) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rand();
  }

  return (u: number, v: number): number => {
    const x = (((u % 1) + 1) % 1) * gridSize;
    const y = (((v % 1) + 1) % 1) * gridSize;
    const x0 = Math.floor(x) % gridSize;
    const y0 = Math.floor(y) % gridSize;
    const x1 = (x0 + 1) % gridSize;
    const y1 = (y0 + 1) % gridSize;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);

    const n00 = grid[y0 * gridSize + x0];
    const n10 = grid[y0 * gridSize + x1];
    const n01 = grid[y1 * gridSize + x0];
    const n11 = grid[y1 * gridSize + x1];

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };
}

function createFbm(seed: number, baseFreq = 6, octaves = 4) {
  const layers = Array.from({ length: octaves }, (_, idx) =>
    createTileableNoise(baseFreq * (1 << idx), seed + idx * 1013)
  );
  return (u: number, v: number): number => {
    let val = 0;
    let amp = 0.5;
    let norm = 0;
    for (let i = 0; i < layers.length; i++) {
      val += layers[i](u, v) * amp;
      norm += amp;
      amp *= 0.5;
    }
    return val / norm;
  };
}

function makeCanvas(size = TEX_SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isSRGB: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = MAX_ANISOTROPY;
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Generate high-resolution wood grain PBR set (diffuse, bump, roughness) */
function buildWoodTextureSet(opts: {
  seed: number;
  baseRGB: [number, number, number];
  darkRGB: [number, number, number];
  highlightRGB: [number, number, number];
  poreStrength: number;
  ringFreq: number;
  roughMin: number;
  roughMax: number;
  plankSeams?: number;
  repeatX?: number;
  repeatY?: number;
}): PBRTextureSet {
  const [albedoCanvas, aCtx] = makeCanvas();
  const [bumpCanvas, bCtx] = makeCanvas();
  const [roughCanvas, rCtx] = makeCanvas();

  const aImg = aCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const bImg = bCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const aData = aImg.data;
  const bData = bImg.data;
  const rData = rImg.data;

  const warpFbm = createFbm(opts.seed + 11, 4, 3);
  const fineNoise = createTileableNoise(64, opts.seed + 37);
  const poreNoise = createTileableNoise(128, opts.seed + 91);
  const rand = mulberry32(opts.seed + 211);

  const seams = opts.plankSeams ?? 0;
  const plankTint: number[] = [];
  const plankOffset: number[] = [];
  for (let i = 0; i < Math.max(1, seams); i++) {
    plankTint.push((rand() - 0.5) * 0.12);
    plankOffset.push(rand() * 3.7);
  }

  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;

      let plankIdx = 0;
      let seamMask = 0;
      if (seams > 0) {
        const pu = u * seams;
        plankIdx = Math.floor(pu) % seams;
        const frac = pu - Math.floor(pu);
        if (frac < 0.012 || frac > 0.988) {
          seamMask = 1;
        } else if (frac < 0.025 || frac > 0.975) {
          seamMask = 0.35;
        }
      }

      const uShift = u + plankOffset[plankIdx];
      const warp = warpFbm(uShift * 1.4, v * 0.45);
      // Cathedral ring pattern stretched vertically
      const ringCoord =
        uShift * opts.ringFreq +
        Math.sin(v * Math.PI * 2 + warp * 5.2) * 0.55 +
        warp * 2.8;
      const ringRaw = Math.sin(ringCoord * Math.PI * 2);
      const ring = Math.pow(0.5 + 0.5 * ringRaw, 1.45);

      // Fine vertical fiber streaks
      const streak = fineNoise(uShift * 6.0, v * 0.45);
      // Open wood pores (short vertical dark dashes)
      const poreRaw = poreNoise(uShift * 9.0, v * 1.15);
      const pore = poreRaw < 0.14 ? (0.14 - poreRaw) / 0.14 : 0;

      const tint = plankTint[plankIdx];
      const grainT = Math.min(1, Math.max(0, ring * 0.72 + streak * 0.28 + tint));

      let r = lerp(opts.darkRGB[0], opts.baseRGB[0], grainT);
      let g = lerp(opts.darkRGB[1], opts.baseRGB[1], grainT);
      let b = lerp(opts.darkRGB[2], opts.baseRGB[2], grainT);

      if (grainT > 0.72) {
        const hi = (grainT - 0.72) / 0.28;
        r = lerp(r, opts.highlightRGB[0], hi * 0.48);
        g = lerp(g, opts.highlightRGB[1], hi * 0.48);
        b = lerp(b, opts.highlightRGB[2], hi * 0.48);
      }

      // Darken pores and plank seams
      const poreDarken = 1 - pore * opts.poreStrength;
      const seamDarken = 1 - seamMask * 0.62;
      r *= poreDarken * seamDarken;
      g *= poreDarken * seamDarken;
      b *= poreDarken * seamDarken;

      const idx = (y * TEX_SIZE + x) * 4;
      aData[idx] = clampByte(r);
      aData[idx + 1] = clampByte(g);
      aData[idx + 2] = clampByte(b);
      aData[idx + 3] = 255;

      const bumpVal = clampByte(
        (0.58 + ring * 0.22 + streak * 0.12 - pore * 0.42 - seamMask * 0.48) * 255
      );
      bData[idx] = bumpVal;
      bData[idx + 1] = bumpVal;
      bData[idx + 2] = bumpVal;
      bData[idx + 3] = 255;

      const roughVal = clampByte(
        lerp(opts.roughMin, opts.roughMax, 1 - ring * 0.45 + pore * 0.35 + seamMask * 0.3) * 255
      );
      rData[idx] = roughVal;
      rData[idx + 1] = roughVal;
      rData[idx + 2] = roughVal;
      rData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, opts.repeatX ?? 1, opts.repeatY ?? 1),
    bumpMap: finalizeTexture(bumpCanvas, false, opts.repeatX ?? 1, opts.repeatY ?? 1),
    roughnessMap: finalizeTexture(roughCanvas, false, opts.repeatX ?? 1, opts.repeatY ?? 1),
  };
}

/** Generate refined mineral matte architectural lacquer texture set */
function buildLacquerTextureSet(opts: {
  seed: number;
  baseRGB: [number, number, number];
  roughBase: number;
  variation: number;
}): PBRTextureSet {
  const size = 256;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const cloud = createFbm(opts.seed + 5, 4, 3);
  const micro = createTileableNoise(128, opts.seed + 29);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const c = cloud(u, v) - 0.5;
      const m = micro(u * 2, v * 2) - 0.5;
      const delta = (c * 0.7 + m * 0.3) * opts.variation;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = clampByte(opts.baseRGB[0] + delta);
      aImg.data[idx + 1] = clampByte(opts.baseRGB[1] + delta);
      aImg.data[idx + 2] = clampByte(opts.baseRGB[2] + delta * 0.92);
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.5 + m * 0.16 + c * 0.08) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((opts.roughBase + c * 0.06 + m * 0.05) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 2, 2),
    bumpMap: finalizeTexture(bumpCanvas, false, 2, 2),
    roughnessMap: finalizeTexture(roughCanvas, false, 2, 2),
  };
}

/** Generate Roman Honed Travertine with sedimentary strata and organic pores */
function buildTravertineSet(): PBRTextureSet {
  const [albedoCanvas, aCtx] = makeCanvas();
  const [bumpCanvas, bCtx] = makeCanvas();
  const [roughCanvas, rCtx] = makeCanvas();

  const aImg = aCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const bImg = bCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const warp = createFbm(401, 4, 4);
  const detail = createFbm(419, 10, 4);
  const poreNoise = createTileableNoise(96, 433);

  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;
      const w = warp(u * 0.7, v * 1.4);
      const strataCoord = v * 9.5 + w * 1.35 + Math.sin(u * Math.PI * 2) * 0.12;
      const band1 = 0.5 + 0.5 * Math.sin(strataCoord * Math.PI * 2);
      const band2 = 0.5 + 0.5 * Math.sin(strataCoord * Math.PI * 5.2 + w * 3.0);
      const mineral = detail(u * 1.6, v * 3.8);

      // Elongated horizontal travertine pores
      const pVal = poreNoise(u * 0.75 + w * 0.2, v * 7.5);
      const pVal2 = poreNoise(u * 1.8, v * 11.0 + w * 0.3);
      const pore =
        pVal < 0.16 && pVal2 < 0.42 ? Math.min(1, ((0.16 - pVal) / 0.16) * 1.35) : 0;

      const t = band1 * 0.52 + band2 * 0.22 + mineral * 0.26;
      // Warm Roman limestone palette (#E4DAC9 -> #C7B8A1 -> #A7957D)
      let r = lerp(176, 228, t);
      let g = lerp(161, 217, t);
      let b = lerp(141, 198, t);

      // Subtle warm creamy veins
      if (band2 > 0.86) {
        const cream = (band2 - 0.86) / 0.14;
        r = lerp(r, 239, cream * 0.45);
        g = lerp(g, 232, cream * 0.45);
        b = lerp(b, 219, cream * 0.45);
      }

      // Recessed darker travertine cavities
      r = lerp(r, 128, pore * 0.65);
      g = lerp(g, 114, pore * 0.65);
      b = lerp(b, 96, pore * 0.65);

      const idx = (y * TEX_SIZE + x) * 4;
      aImg.data[idx] = clampByte(r);
      aImg.data[idx + 1] = clampByte(g);
      aImg.data[idx + 2] = clampByte(b);
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.62 + band1 * 0.1 + mineral * 0.12 - pore * 0.58) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((0.44 + (1 - band1) * 0.12 + pore * 0.34) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1, 1),
  };
}

/** Generate Calacatta Viola marble: warm calcite ground + bold burgundy-plum & charcoal veins */
function buildCalacattaSet(): PBRTextureSet {
  const [albedoCanvas, aCtx] = makeCanvas();
  const [bumpCanvas, bCtx] = makeCanvas();
  const [roughCanvas, rCtx] = makeCanvas();

  const aImg = aCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const bImg = bCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const warp1 = createFbm(503, 4, 4);
  const warp2 = createFbm(521, 7, 4);
  const fine = createFbm(547, 14, 3);

  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;
      const w1 = warp1(u, v);
      const w2 = warp2(u * 1.4 + w1 * 0.45, v * 1.4 - w1 * 0.35);
      const f = fine(u * 2, v * 2);

      // Primary bold brecciated diagonal veins
      const diag1 = Math.sin((u * 2.1 + v * 1.35 + w1 * 1.65 + w2 * 0.55) * Math.PI * 2);
      const veinMain = Math.pow(1 - Math.abs(diag1), 7.0);

      // Secondary dramatic plum-burgundy flow
      const diag2 = Math.sin((u * 1.2 - v * 2.2 + w2 * 2.1) * Math.PI * 2);
      const veinBroad = Math.pow(1 - Math.abs(diag2), 4.5) * (0.45 + 0.55 * w1);

      // Hairline mineral cracks
      const diag3 = Math.sin((u * 4.4 + v * 2.8 + w2 * 2.6) * Math.PI * 2);
      const veinFine = Math.pow(1 - Math.abs(diag3), 16.0);

      // Warm cream-white calcite ground
      let r = lerp(225, 243, f * 0.65 + w1 * 0.35);
      let g = lerp(218, 237, f * 0.65 + w1 * 0.35);
      let b = lerp(210, 229, f * 0.65 + w1 * 0.35);

      // Soft warm grey-taupe clouding around veins
      const cloudAmt = Math.min(1, veinBroad * 0.85);
      r = lerp(r, 178, cloudAmt * 0.45);
      g = lerp(g, 162, cloudAmt * 0.48);
      b = lerp(b, 160, cloudAmt * 0.45);

      // Deep burgundy-plum Calacatta Viola main vein (#542732)
      const plumAmt = Math.min(1, veinMain * 1.15 + veinBroad * 0.35);
      r = lerp(r, 88, plumAmt * 0.82);
      g = lerp(g, 42, plumAmt * 0.86);
      b = lerp(b, 53, plumAmt * 0.84);

      // Charcoal-plum razor hairline core
      const coreAmt = Math.min(1, veinFine * 0.85 + Math.pow(veinMain, 2.2) * 0.7);
      r = lerp(r, 48, coreAmt * 0.75);
      g = lerp(g, 28, coreAmt * 0.78);
      b = lerp(b, 35, coreAmt * 0.75);

      const idx = (y * TEX_SIZE + x) * 4;
      aImg.data[idx] = clampByte(r);
      aImg.data[idx + 1] = clampByte(g);
      aImg.data[idx + 2] = clampByte(b);
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.55 + f * 0.08 - veinMain * 0.14 - veinFine * 0.22) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((0.24 + (1 - f) * 0.06 + plumAmt * 0.14) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1, 1),
  };
}

/** Generate Nero Marquina: velvety deep black marble with crisp lightning white mineral veins */
function buildNeroMarquinaSet(): PBRTextureSet {
  const [albedoCanvas, aCtx] = makeCanvas();
  const [bumpCanvas, bCtx] = makeCanvas();
  const [roughCanvas, rCtx] = makeCanvas();

  const aImg = aCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const bImg = bCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const warp1 = createFbm(607, 4, 4);
  const warp2 = createFbm(631, 8, 4);
  const cloud = createFbm(653, 5, 3);

  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;
      const w1 = warp1(u, v);
      const w2 = warp2(u * 1.6 + w1 * 0.35, v * 1.6);
      const c = cloud(u, v);

      // Sharp lightning calcite veins
      const d1 = Math.sin((u * 1.65 + v * 1.9 + w1 * 1.45 + w2 * 0.65) * Math.PI * 2);
      const sharpVein = Math.pow(1 - Math.abs(d1), 22.0);

      const d2 = Math.sin((u * 3.1 - v * 1.5 + w2 * 2.1) * Math.PI * 2);
      const branchVein = Math.pow(1 - Math.abs(d2), 28.0) * 0.72;

      const d3 = Math.sin((u * 1.1 + v * 2.7 + w1 * 1.9) * Math.PI * 2);
      const ghostVein = Math.pow(1 - Math.abs(d3), 10.0) * 0.24;

      // Deep velvety charcoal-black ground (#101011 -> #1C1B1B)
      let r = lerp(15, 29, c);
      let g = lerp(15, 28, c);
      let b = lerp(16, 29, c);

      // Subtle silver-grey mineral haze
      r = lerp(r, 118, ghostVein);
      g = lerp(g, 115, ghostVein);
      b = lerp(b, 112, ghostVein);

      // Crisp warm-white calcite lightning veins
      const whiteAmt = Math.min(1, sharpVein * 1.25 + branchVein);
      r = lerp(r, 232, whiteAmt * 0.92);
      g = lerp(g, 228, whiteAmt * 0.90);
      b = lerp(b, 222, whiteAmt * 0.88);

      const idx = (y * TEX_SIZE + x) * 4;
      aImg.data[idx] = clampByte(r);
      aImg.data[idx + 1] = clampByte(g);
      aImg.data[idx + 2] = clampByte(b);
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.52 + c * 0.05 + whiteAmt * 0.14) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((0.18 + (1 - c) * 0.08 + whiteAmt * 0.16) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1, 1),
  };
}

/** Generate honed architectural dark slate / Belgian bluestone */
function buildSlateSet(): PBRTextureSet {
  const [albedoCanvas, aCtx] = makeCanvas();
  const [bumpCanvas, bCtx] = makeCanvas();
  const [roughCanvas, rCtx] = makeCanvas();

  const aImg = aCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const bImg = bCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);

  const cloud = createFbm(709, 5, 4);
  const cleft = createFbm(733, 12, 4);
  const fleck = createTileableNoise(128, 757);

  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;
      const c = cloud(u * 1.1, v * 1.6);
      const cl = cleft(u * 0.9 + c * 0.25, v * 2.2);
      const fl = fleck(u * 2.5, v * 2.5);

      const t = c * 0.58 + cl * 0.42;
      let r = lerp(42, 74, t);
      let g = lerp(44, 76, t);
      let b = lerp(47, 79, t);

      // Tiny quartz/mineral specks
      if (fl > 0.92) {
        const sp = (fl - 0.92) / 0.08;
        r = lerp(r, 125, sp * 0.35);
        g = lerp(g, 126, sp * 0.35);
        b = lerp(b, 128, sp * 0.35);
      }

      const idx = (y * TEX_SIZE + x) * 4;
      aImg.data[idx] = clampByte(r);
      aImg.data[idx + 1] = clampByte(g);
      aImg.data[idx + 2] = clampByte(b);
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.46 + cl * 0.36 + (fl - 0.5) * 0.1) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((0.52 + (1 - cl) * 0.18) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1, 1),
  };
}

/** Generate subtle architectural Venetian limewash microcement wall texture */
function buildWallMicrocementSet(): PBRTextureSet {
  const size = 256;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const trowel = createFbm(811, 3, 4);
  const grain = createTileableNoise(96, 839);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const t = trowel(u * 1.2, v * 1.2);
      const g = grain(u * 2, v * 2);

      // Warm dark obsidian-taupe plaster (#26221E -> #3D3731)
      const val = t * 0.78 + g * 0.22;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = clampByte(lerp(38, 62, val));
      aImg.data[idx + 1] = clampByte(lerp(34, 56, val));
      aImg.data[idx + 2] = clampByte(lerp(30, 50, val));
      aImg.data[idx + 3] = 255;

      const bump = clampByte((0.44 + t * 0.28 + g * 0.12) * 255);
      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rough = clampByte((0.78 + (1 - t) * 0.14) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoCanvas, true, 3, 2),
    bumpMap: finalizeTexture(bumpCanvas, false, 3, 2),
    roughnessMap: finalizeTexture(roughCanvas, false, 3, 2),
  };
}

/** Lazy-cached PBR texture lookup for the 5 cabinet facade finishes */
export function getFacadeTextures(id: FacadeId): PBRTextureSet {
  const existing = facadeCache.get(id);
  if (existing) return existing;

  let set: PBRTextureSet;
  switch (id) {
    case 'smoked-oak':
      set = buildWoodTextureSet({
        seed: 101,
        baseRGB: [72, 57, 46],
        darkRGB: [38, 30, 24],
        highlightRGB: [104, 84, 67],
        poreStrength: 0.36,
        ringFreq: 5.5,
        roughMin: 0.54,
        roughMax: 0.76,
      });
      break;
    case 'natural-oak':
      set = buildWoodTextureSet({
        seed: 149,
        baseRGB: [184, 150, 112],
        darkRGB: [134, 104, 72],
        highlightRGB: [212, 182, 144],
        poreStrength: 0.28,
        ringFreq: 5.2,
        roughMin: 0.52,
        roughMax: 0.74,
      });
      break;
    case 'walnut':
      set = buildWoodTextureSet({
        seed: 197,
        baseRGB: [102, 70, 50],
        darkRGB: [56, 36, 25],
        highlightRGB: [138, 98, 72],
        poreStrength: 0.26,
        ringFreq: 4.4,
        roughMin: 0.36,
        roughMax: 0.56,
      });
      break;
    case 'sage':
      set = buildLacquerTextureSet({
        seed: 251,
        baseRGB: [108, 118, 102],
        roughBase: 0.72,
        variation: 9,
      });
      break;
    case 'clay':
      set = buildLacquerTextureSet({
        seed: 307,
        baseRGB: [170, 126, 102],
        roughBase: 0.74,
        variation: 11,
      });
      break;
  }

  facadeCache.set(id, set);
  return set;
}

/** Lazy-cached PBR texture lookup for the 4 architectural stone slabs */
export function getStoneTextures(id: StoneId): PBRTextureSet {
  const existing = stoneCache.get(id);
  if (existing) return existing;

  let set: PBRTextureSet;
  switch (id) {
    case 'travertine':
      set = buildTravertineSet();
      break;
    case 'calacatta':
      set = buildCalacattaSet();
      break;
    case 'nero-marquina':
      set = buildNeroMarquinaSet();
      break;
    case 'slate':
      set = buildSlateSet();
      break;
  }

  stoneCache.set(id, set);
  return set;
}

/** Wide-plank smoked architectural oak gallery floor */
export function getRoomFloorTextures(): PBRTextureSet {
  if (floorCache) return floorCache;
  floorCache = buildWoodTextureSet({
    seed: 907,
    baseRGB: [44, 37, 32],
    darkRGB: [27, 22, 19],
    highlightRGB: [62, 52, 44],
    poreStrength: 0.22,
    ringFreq: 3.4,
    roughMin: 0.48,
    roughMax: 0.68,
    plankSeams: 6,
    repeatX: 4,
    repeatY: 3,
  });
  return floorCache;
}

/** Matte Venetian limewash microcement gallery walls */
export function getWallMicrocementTextures(): PBRTextureSet {
  if (wallCache) return wallCache;
  wallCache = buildWallMicrocementSet();
  return wallCache;
}

/** Warm solid European oak interior for open drawer boxes & dividers */
export function getOakInteriorTextures(): PBRTextureSet {
  if (oakInteriorCache) return oakInteriorCache;
  oakInteriorCache = buildWoodTextureSet({
    seed: 953,
    baseRGB: [192, 158, 118],
    darkRGB: [152, 119, 84],
    highlightRGB: [216, 188, 150],
    poreStrength: 0.18,
    ringFreq: 6.2,
    roughMin: 0.56,
    roughMax: 0.72,
  });
  return oakInteriorCache;
}
