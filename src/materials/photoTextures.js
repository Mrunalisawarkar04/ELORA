import * as THREE from 'three';

const SIDE_VIEW_URL = new URL('../../assets/images/Château side view.jpg', import.meta.url).href;
const STONE_DETAIL_URL = new URL('../../assets/images/Stone architecture details.png', import.meta.url).href;
const RUSTIC_WALL_URL = new URL(
  '../../assets/textures/rustic_stone_wall_02_4k.blend/textures/rustic_stone_wall_02_diff_4k.jpg',
  import.meta.url
).href;
const ROCKY_TERRAIN_URL = new URL(
  '../../assets/textures/rocky_terrain_02_4k.blend/textures/rocky_terrain_02_diff_4k.jpg',
  import.meta.url
).href;
const DIRT_FLOOR_URL = new URL(
  '../../assets/textures/dirt_floor_4k.blend/textures/dirt_floor_diff_4k.jpg',
  import.meta.url
).href;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load texture image: ${url}`));
    img.src = url;
  });
}

function extractMirroredPatch(img, sxRatio, syRatio, swRatio, shRatio, outSize = 512) {
  const half = outSize / 2;
  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = outSize;
  patchCanvas.height = outSize;
  const ctx = patchCanvas.getContext('2d');

  const sx = Math.floor(img.naturalWidth * sxRatio);
  const sy = Math.floor(img.naturalHeight * syRatio);
  const sw = Math.max(32, Math.floor(img.naturalWidth * swRatio));
  const sh = Math.max(32, Math.floor(img.naturalHeight * shRatio));

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, half, half);

  ctx.save();
  ctx.translate(outSize, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, half, half);
  ctx.restore();

  ctx.save();
  ctx.translate(0, outSize);
  ctx.scale(1, -1);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, half, half);
  ctx.restore();

  ctx.save();
  ctx.translate(outSize, outSize);
  ctx.scale(-1, -1);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, half, half);
  ctx.restore();

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = outSize;
  bumpCanvas.height = outSize;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.drawImage(patchCanvas, 0, 0);

  const imgData = bCtx.getImageData(0, 0, outSize, outSize);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
    const boosted = Math.min(255, Math.max(0, Math.round((lum - 128) * 1.45 + 128)));
    data[i] = boosted;
    data[i + 1] = boosted;
    data[i + 2] = boosted;
  }
  bCtx.putImageData(imgData, 0, 0);

  return { patchCanvas, bumpCanvas };
}

function downsampleImage(img, size = 768) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  return canvas;
}

function makeRepeatTexture(canvas, repeatX, repeatY, isColor) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

/**
 * Loads photographic and PBR stone/terrain references asynchronously and upgrades
 * the château and estate materials without blocking initial render.
 */
export async function applyPhotoSampledTextures(materials) {
  const created = [];

  try {
    const [sideImg, detailImg] = await Promise.all([
      loadImage(SIDE_VIEW_URL),
      loadImage(STONE_DETAIL_URL)
    ]);

    const stonePatch = extractMirroredPatch(sideImg, 0.095, 0.52, 0.06, 0.14, 512);
    const stoneMap = makeRepeatTexture(stonePatch.patchCanvas, 2.5, 2.5, true);
    const stoneBump = makeRepeatTexture(stonePatch.bumpCanvas, 2.5, 2.5, false);
    materials.limestone.map = stoneMap;
    materials.limestone.bumpMap = stoneBump;
    materials.limestone.bumpScale = 0.065;
    materials.limestone.needsUpdate = true;

    const carvedPatch = extractMirroredPatch(detailImg, 0.52, 0.34, 0.14, 0.16, 512);
    const carvedMap = makeRepeatTexture(carvedPatch.patchCanvas, 1.5, 1.5, true);
    const carvedBump = makeRepeatTexture(carvedPatch.bumpCanvas, 1.5, 1.5, false);
    materials.carvedStone.map = carvedMap;
    materials.carvedStone.bumpMap = carvedBump;
    materials.carvedStone.bumpScale = 0.05;
    materials.carvedStone.needsUpdate = true;

    const slatePatch = extractMirroredPatch(sideImg, 0.39, 0.19, 0.065, 0.09, 512);
    const slateMap = makeRepeatTexture(slatePatch.patchCanvas, 3, 3, true);
    const slateBump = makeRepeatTexture(slatePatch.bumpCanvas, 3, 3, false);
    materials.slateRoof.map = slateMap;
    materials.slateRoof.bumpMap = slateBump;
    materials.slateRoof.bumpScale = 0.045;
    materials.slateRoof.needsUpdate = true;

    created.push(stoneMap, stoneBump, carvedMap, carvedBump, slateMap, slateBump);
  } catch (err) {
    console.warn('Photo stone sampling skipped:', err.message);
  }

  try {
    const [rusticImg, rockImg, dirtImg] = await Promise.all([
      loadImage(RUSTIC_WALL_URL),
      loadImage(ROCKY_TERRAIN_URL),
      loadImage(DIRT_FLOOR_URL)
    ]);

    const rusticTex = makeRepeatTexture(downsampleImage(rusticImg, 768), 4, 2, true);
    materials.weatheredStone.map = rusticTex;
    materials.weatheredStone.color.set('#d7cfc0');
    materials.weatheredStone.needsUpdate = true;

    const cliffTex = makeRepeatTexture(downsampleImage(rockImg, 768), 5, 3, true);
    materials.cliffRock.map = cliffTex;
    materials.cliffRock.color.set('#b9b1a3');
    materials.cliffRock.needsUpdate = true;

    const dirtTex = makeRepeatTexture(downsampleImage(dirtImg, 768), 5, 5, true);
    materials.gravel.map = dirtTex;
    materials.gravel.color.set('#e0d6c2');
    materials.gravel.needsUpdate = true;

    created.push(rusticTex, cliffTex, dirtTex);
  } catch (err) {
    console.warn('Terrain texture enhancement skipped:', err.message);
  }

  return created;
}
