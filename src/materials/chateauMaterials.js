import * as THREE from 'three';
import { applyPhotoSampledTextures } from './photoTextures.js';

function createTiledCanvas(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function configureTexture(canvas, repeatX, repeatY, isColor = true) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  if (isColor) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  return texture;
}

function buildLimestoneMaps() {
  const size = 512;
  const color = createTiledCanvas(size);
  const bump = createTiledCanvas(size);

  color.ctx.fillStyle = '#d4cab5';
  color.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = '#c8c8c8';
  bump.ctx.fillRect(0, 0, size, size);

  const rows = 12;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = 6;
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const toneShift = ((r * 17 + c * 31) % 19) - 9;
      const baseR = Math.min(242, Math.max(188, 221 + toneShift));
      const baseG = Math.min(234, Math.max(178, 211 + toneShift));
      const baseB = Math.min(218, Math.max(156, 189 + toneShift));

      color.ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
      color.ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const bv = 195 + ((r * 13 + c * 7) % 30);
      bump.ctx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bump.ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }

    color.ctx.fillStyle = 'rgba(120, 108, 88, 0.35)';
    color.ctx.fillRect(0, y, size, 2);
    bump.ctx.fillStyle = '#5a5a5a';
    bump.ctx.fillRect(0, y, size, 2);
  }

  return {
    map: configureTexture(color.canvas, 3, 3, true),
    bumpMap: configureTexture(bump.canvas, 3, 3, false)
  };
}

function buildSlateMaps() {
  const size = 512;
  const color = createTiledCanvas(size);
  const bump = createTiledCanvas(size);

  color.ctx.fillStyle = '#303942';
  color.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = '#909090';
  bump.ctx.fillRect(0, 0, size, size);

  const rows = 16;
  const cols = 12;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const shift = ((r * 11 + c * 23) % 14) - 7;
      color.ctx.fillStyle = `rgb(${50 + shift}, ${59 + shift}, ${69 + shift})`;
      color.ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);

      const bv = 165 + ((r * 7 + c * 19) % 40);
      bump.ctx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bump.ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
    color.ctx.fillStyle = 'rgba(15, 20, 26, 0.42)';
    color.ctx.fillRect(0, y, size, 2);
    bump.ctx.fillStyle = '#404040';
    bump.ctx.fillRect(0, y, size, 2);
  }

  return {
    map: configureTexture(color.canvas, 4, 4, true),
    bumpMap: configureTexture(bump.canvas, 4, 4, false)
  };
}

function buildMarbleFloorMap() {
  const size = 512;
  const { canvas, ctx } = createTiledCanvas(size);
  const tiles = 8;
  const tileSize = size / tiles;

  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const isDark = (r + c) % 2 === 0;
      ctx.fillStyle = isDark ? '#24292e' : '#e4dccb';
      ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);

      ctx.strokeStyle = isDark ? 'rgba(180,154,105,0.22)' : 'rgba(120,108,88,0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(c * tileSize + 1, r * tileSize + 1, tileSize - 2, tileSize - 2);
    }
  }

  return configureTexture(canvas, 6, 3, true);
}

function buildStainedGlassMap() {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, w, h);

  const palette = ['#c99446', '#9b2c35', '#2a5a8c', '#2d6b4f', '#dfbc74'];
  const rows = 10;
  const cols = 4;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const color = palette[(r * 3 + c * 5) % palette.length];
      ctx.fillStyle = color;
      ctx.fillRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);

      ctx.fillStyle = 'rgba(255, 244, 215, 0.28)';
      ctx.beginPath();
      ctx.arc(c * cw + cw * 0.5, r * ch + ch * 0.5, cw * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Upper rose medallion
  ctx.fillStyle = '#181c24';
  ctx.beginPath();
  ctx.arc(w * 0.5, 72, 58, 0, Math.PI * 2);
  ctx.fill();

  for (let p = 0; p < 8; p++) {
    const ang = (p / 8) * Math.PI * 2;
    ctx.fillStyle = palette[p % palette.length];
    ctx.beginPath();
    ctx.arc(w * 0.5 + Math.cos(ang) * 30, 72 + Math.sin(ang) * 30, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f5d284';
  ctx.beginPath();
  ctx.arc(w * 0.5, 72, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildWaterNormalRippleMap() {
  const size = 256;
  const { canvas, ctx } = createTiledCanvas(size);
  ctx.fillStyle = '#20495b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    const x = (i * 47) % size;
    const y = (i * 83) % size;
    const w = 28 + (i % 4) * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 196, 214, 0.16)' : 'rgba(18, 42, 56, 0.25)';
    ctx.fillRect(x, y, w, 3);
  }
  return configureTexture(canvas, 14, 14, true);
}

/**
 * Builds the shared material library for the château, interiors, gardens, and visible alpine lake.
 */
export function createChateauMaterials() {
  const limestoneMaps = buildLimestoneMaps();
  const slateMaps = buildSlateMaps();
  const marbleFloorMap = buildMarbleFloorMap();
  const stainedGlassMap = buildStainedGlassMap();
  const lakeWaterMap = buildWaterNormalRippleMap();

  const limestone = new THREE.MeshStandardMaterial({
    map: limestoneMaps.map,
    bumpMap: limestoneMaps.bumpMap,
    bumpScale: 0.055,
    roughness: 0.86,
    metalness: 0.02
  });

  const carvedStone = new THREE.MeshStandardMaterial({
    color: '#cfc3aa',
    roughness: 0.8,
    metalness: 0.03
  });

  const weatheredStone = new THREE.MeshStandardMaterial({
    color: '#9e9583',
    roughness: 0.92,
    metalness: 0.02
  });

  const cliffRock = new THREE.MeshStandardMaterial({
    color: '#766e5e',
    roughness: 0.95,
    metalness: 0.01
  });

  const slateRoof = new THREE.MeshStandardMaterial({
    map: slateMaps.map,
    bumpMap: slateMaps.bumpMap,
    bumpScale: 0.04,
    roughness: 0.66,
    metalness: 0.14
  });

  const weatheredSlate = new THREE.MeshStandardMaterial({
    color: '#5a636b',
    roughness: 0.74,
    metalness: 0.08
  });

  const brickChimney = new THREE.MeshStandardMaterial({
    color: '#9b6b56',
    roughness: 0.85,
    metalness: 0.02
  });

  const darkOak = new THREE.MeshStandardMaterial({
    color: '#463427',
    roughness: 0.78,
    metalness: 0.06
  });

  const walnutWood = new THREE.MeshStandardMaterial({
    color: '#342217',
    roughness: 0.68,
    metalness: 0.08
  });

  const champagneGold = new THREE.MeshStandardMaterial({
    color: '#c9ad76',
    roughness: 0.3,
    metalness: 0.84
  });

  const wroughtIron = new THREE.MeshStandardMaterial({
    color: '#20262b',
    roughness: 0.52,
    metalness: 0.68
  });

  const warmWindow = new THREE.MeshStandardMaterial({
    color: '#2d261d',
    emissive: '#f5b864',
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.15
  });

  const stainedGlass = new THREE.MeshStandardMaterial({
    map: stainedGlassMap,
    emissiveMap: stainedGlassMap,
    emissive: '#ffdca4',
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.1,
    side: THREE.DoubleSide
  });

  const marbleFloor = new THREE.MeshStandardMaterial({
    map: marbleFloorMap,
    roughness: 0.32,
    metalness: 0.1
  });

  const mirrorGlass = new THREE.MeshStandardMaterial({
    color: '#8899ab',
    roughness: 0.06,
    metalness: 0.92
  });

  const candleFlame = new THREE.MeshStandardMaterial({
    color: '#ffe099',
    emissive: '#ff9d3b',
    emissiveIntensity: 2.2,
    roughness: 0.2
  });

  const parchment = new THREE.MeshStandardMaterial({
    color: '#efe4cc',
    roughness: 0.9,
    metalness: 0.0
  });

  const waxSeal = new THREE.MeshStandardMaterial({
    color: '#8b2329',
    roughness: 0.45,
    metalness: 0.05
  });

  const tapestry = new THREE.MeshStandardMaterial({
    color: '#5a232b',
    roughness: 0.88,
    metalness: 0.04
  });

  const gravel = new THREE.MeshStandardMaterial({
    color: '#c4b8a1',
    roughness: 0.95,
    metalness: 0.0
  });

  const lawn = new THREE.MeshStandardMaterial({
    color: '#324a34',
    roughness: 0.93,
    metalness: 0.0
  });

  const foliageDark = new THREE.MeshStandardMaterial({
    color: '#1f3626',
    roughness: 0.9,
    metalness: 0.0
  });

  const foliageSage = new THREE.MeshStandardMaterial({
    color: '#3f5741',
    roughness: 0.88,
    metalness: 0.0
  });

  const blossomRose = new THREE.MeshStandardMaterial({
    color: '#a8475a',
    roughness: 0.8,
    metalness: 0.0
  });

  const blossomBlush = new THREE.MeshStandardMaterial({
    color: '#e5cbd0',
    roughness: 0.82,
    metalness: 0.0
  });

  const lavender = new THREE.MeshStandardMaterial({
    color: '#6e5e8c',
    roughness: 0.85,
    metalness: 0.0
  });

  const water = new THREE.MeshStandardMaterial({
    map: lakeWaterMap,
    color: '#2c6478',
    roughness: 0.14,
    metalness: 0.56
  });

  const fountainWater = new THREE.MeshStandardMaterial({
    color: '#a8d5e2',
    transparent: true,
    opacity: 0.78,
    roughness: 0.15,
    metalness: 0.12
  });

  const distantMountain = new THREE.MeshStandardMaterial({
    color: '#314155',
    roughness: 0.98,
    metalness: 0.0
  });

  const snowCap = new THREE.MeshStandardMaterial({
    color: '#dbe2ea',
    roughness: 0.85,
    metalness: 0.0
  });

  const extraTextures = [];
  const materialsObj = {
    limestone,
    carvedStone,
    weatheredStone,
    cliffRock,
    slateRoof,
    weatheredSlate,
    brickChimney,
    darkOak,
    walnutWood,
    champagneGold,
    wroughtIron,
    warmWindow,
    stainedGlass,
    marbleFloor,
    mirrorGlass,
    candleFlame,
    parchment,
    waxSeal,
    tapestry,
    gravel,
    lawn,
    foliageDark,
    foliageSage,
    blossomRose,
    blossomBlush,
    lavender,
    water,
    fountainWater,
    distantMountain,
    snowCap,
    lakeWaterMap,
    async enhanceFromPhotos() {
      const loaded = await applyPhotoSampledTextures(materialsObj);
      extraTextures.push(...loaded);
    },
    dispose() {
      [
        limestoneMaps.map,
        limestoneMaps.bumpMap,
        slateMaps.map,
        slateMaps.bumpMap,
        marbleFloorMap,
        stainedGlassMap,
        lakeWaterMap,
        ...extraTextures
      ].forEach((tex) => tex.dispose());

      [
        limestone,
        carvedStone,
        weatheredStone,
        cliffRock,
        slateRoof,
        weatheredSlate,
        brickChimney,
        darkOak,
        walnutWood,
        champagneGold,
        wroughtIron,
        warmWindow,
        stainedGlass,
        marbleFloor,
        mirrorGlass,
        candleFlame,
        parchment,
        waxSeal,
        tapestry,
        gravel,
        lawn,
        foliageDark,
        foliageSage,
        blossomRose,
        blossomBlush,
        lavender,
        water,
        fountainWater,
        distantMountain,
        snowCap
      ].forEach((mat) => mat.dispose());
    }
  };

  return materialsObj;
}
