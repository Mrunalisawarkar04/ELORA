import * as THREE from 'three';
import gsap from 'gsap';

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform float uStarVisibility;
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    float h = clamp(vWorldDir.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uZenith, pow(h, 0.58));

    if (uStarVisibility > 0.01 && h > 0.08) {
      vec3 cell = floor(vWorldDir * 240.0);
      float s = hash(cell);
      if (s > 0.9965) {
        float twinkle = smoothstep(0.08, 0.35, h);
        col += vec3(0.95, 0.91, 0.82) * twinkle * uStarVisibility * 0.85;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MOOD_PROFILES = {
  twilight: {
    skyZenith: '#18243c',
    skyHorizon: '#425372',
    starVisibility: 0.45,
    fogColor: '#293b59',
    fogDensity: 0.0044,
    hemiSky: '#98add1',
    hemiGround: '#242b23',
    hemiIntensity: 1.15,
    sunColor: '#f5cfa0',
    sunIntensity: 2.0,
    sunPosition: [-44, 24, 34],
    fillColor: '#7691be',
    fillIntensity: 0.85,
    lanternIntensity: 22,
    spotIntensity: 85,
    focusIntensity: 135,
    beamOpacity: 0.08,
    windowEmissive: 1.25,
    exposure: 1.08
  },
  daylight: {
    skyZenith: '#7da8c9',
    skyHorizon: '#d7e6f0',
    starVisibility: 0.0,
    fogColor: '#cad9e4',
    fogDensity: 0.0036,
    hemiSky: '#eef5fa',
    hemiGround: '#4a5544',
    hemiIntensity: 1.5,
    sunColor: '#fff2dc',
    sunIntensity: 3.1,
    sunPosition: [-38, 46, 36],
    fillColor: '#a6c0d9',
    fillIntensity: 0.7,
    lanternIntensity: 3.0,
    spotIntensity: 24,
    focusIntensity: 48,
    beamOpacity: 0.015,
    windowEmissive: 0.14,
    exposure: 1.04
  },
  moonlight: {
    skyZenith: '#070d19',
    skyHorizon: '#162540',
    starVisibility: 0.95,
    fogColor: '#101c31',
    fogDensity: 0.0056,
    hemiSky: '#4e6791',
    hemiGround: '#161e1b',
    hemiIntensity: 0.74,
    sunColor: '#b9cff0',
    sunIntensity: 0.95,
    sunPosition: [30, 38, -42],
    fillColor: '#48608a',
    fillIntensity: 0.48,
    lanternIntensity: 34,
    spotIntensity: 115,
    focusIntensity: 165,
    beamOpacity: 0.11,
    windowEmissive: 1.7,
    exposure: 1.1
  }
};

/**
 * Sets up a pure-3D GLSL gradient sky dome with subtle stars, directional/lantern lighting,
 * architectural SpotLights with light-cone beams, and a sweeping focus spotlight.
 */
export function createLightingRig(scene, renderer) {
  const skyGeo = new THREE.SphereGeometry(400, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: new THREE.Color('#18243c') },
      uHorizon: { value: new THREE.Color('#425372') },
      uStarVisibility: { value: 0.45 }
    },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.renderOrder = -1;
  scene.add(skyMesh);

  const hemisphereLight = new THREE.HemisphereLight('#98add1', '#242b23', 1.15);
  scene.add(hemisphereLight);

  const sunLight = new THREE.DirectionalLight('#f5cfa0', 2.0);
  sunLight.position.set(-44, 24, 34);
  sunLight.castShadow = true;
  const shadowSize = window.innerWidth < 960 ? 1024 : 1536;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 175;
  sunLight.shadow.camera.left = -64;
  sunLight.shadow.camera.right = 64;
  sunLight.shadow.camera.top = 64;
  sunLight.shadow.camera.bottom = -64;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#7691be', 0.85);
  fillLight.position.set(40, 22, -36);
  scene.add(fillLight);

  const lanternLights = [];
  const lanternPositions = [
    [-3.2, 4.4, 14.4],
    [3.2, 4.4, 14.4],
    [-1.5, 6.2, -17.4],
    [-11.2, 3.6, -17.4],
    [9.8, 4.8, -17.4],
    [-1.5, 4.5, -26.5],
    [-29.8, 3.6, -6.5],
    [-51.4, -3.5, 2.4]
  ];

  for (const [x, y, z] of lanternPositions) {
    const pointLight = new THREE.PointLight('#f4c77b', 22, 26, 1.6);
    pointLight.position.set(x, y, z);
    scene.add(pointLight);
    lanternLights.push(pointLight);
  }

  const archSpots = [];
  const beamMeshes = [];
  const beamMaterial = new THREE.MeshBasicMaterial({
    color: '#f5d28e',
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });

  const spotSpecs = [
    { pos: [-8.5, 1.5, 20.5], target: [-5.1, 10.5, 11.2], color: '#f7d594', angle: 0.42 },
    { pos: [8.5, 1.5, 20.5], target: [5.1, 10.5, 11.2], color: '#f7d594', angle: 0.42 },
    { pos: [-1.5, 11.5, 4.0], target: [-1.5, 1.5, -2.2], color: '#ffe2ad', angle: 0.46 },
    { pos: [-1.5, 9.8, -17.4], target: [-1.5, 0.2, -17.4], color: '#ffcf7d', angle: 0.56 },
    { pos: [-16.5, 1.8, -32.0], target: [-1.5, 7.5, -22.2], color: '#f5cb86', angle: 0.48 },
    { pos: [-44.0, -1.0, 8.0], target: [-50.0, -7.2, 0.5], color: '#ffd996', angle: 0.5 }
  ];

  for (const spec of spotSpecs) {
    const spot = new THREE.SpotLight(spec.color, 85, 62, spec.angle, 0.55, 1.35);
    spot.position.set(...spec.pos);
    spot.target.position.set(...spec.target);
    scene.add(spot);
    scene.add(spot.target);
    archSpots.push(spot);

    const dist = new THREE.Vector3(...spec.pos).distanceTo(new THREE.Vector3(...spec.target));
    const coneLen = Math.min(dist * 0.72, 16);
    const radius = Math.tan(spec.angle * 0.45) * coneLen;
    const coneGeo = new THREE.ConeGeometry(radius, coneLen, 16, 1, true);
    coneGeo.translate(0, -coneLen * 0.5, 0);
    coneGeo.rotateX(Math.PI / 2);
    const cone = new THREE.Mesh(coneGeo, beamMaterial);
    cone.position.set(...spec.pos);
    cone.lookAt(...spec.target);
    scene.add(cone);
    beamMeshes.push(cone);
  }

  const focusSpot = new THREE.SpotLight('#ffe6b0', 135, 85, 0.4, 0.6, 1.25);
  focusSpot.position.set(0, 18, 28);
  focusSpot.target.position.set(0, 5, 11.2);
  scene.add(focusSpot);
  scene.add(focusSpot.target);

  let currentMood = 'twilight';
  let spotlightsEnabled = true;
  let lastWindowMaterial = null;

  function applyMood(moodName, windowMaterial = lastWindowMaterial) {
    const profile = MOOD_PROFILES[moodName] || MOOD_PROFILES.twilight;
    currentMood = moodName;
    if (windowMaterial) {
      lastWindowMaterial = windowMaterial;
    }

    skyMat.uniforms.uZenith.value.set(profile.skyZenith);
    skyMat.uniforms.uHorizon.value.set(profile.skyHorizon);
    skyMat.uniforms.uStarVisibility.value = profile.starVisibility;

    scene.fog = new THREE.FogExp2(profile.fogColor, profile.fogDensity);

    hemisphereLight.color.set(profile.hemiSky);
    hemisphereLight.groundColor.set(profile.hemiGround);
    hemisphereLight.intensity = profile.hemiIntensity;

    sunLight.color.set(profile.sunColor);
    sunLight.intensity = profile.sunIntensity;
    sunLight.position.set(...profile.sunPosition);

    fillLight.color.set(profile.fillColor);
    fillLight.intensity = profile.fillIntensity;

    for (const lantern of lanternLights) {
      lantern.intensity = profile.lanternIntensity;
    }

    for (const spot of archSpots) {
      spot.intensity = spotlightsEnabled ? profile.spotIntensity : 0;
    }
    focusSpot.intensity = spotlightsEnabled ? profile.focusIntensity : 0;
    beamMaterial.opacity = spotlightsEnabled ? profile.beamOpacity : 0;

    if (windowMaterial) {
      windowMaterial.emissiveIntensity = profile.windowEmissive;
    }

    if (renderer) {
      renderer.toneMappingExposure = profile.exposure;
    }
  }

  function setSpotlightsEnabled(enabled) {
    spotlightsEnabled = Boolean(enabled);
    applyMood(currentMood, lastWindowMaterial);
    return spotlightsEnabled;
  }

  function focusSpotlightTo(spotPos, targetPos) {
    if (!spotPos || !targetPos) return;
    gsap.to(focusSpot.position, {
      x: spotPos[0],
      y: spotPos[1],
      z: spotPos[2],
      duration: 1.8,
      ease: 'power2.inOut'
    });
    gsap.to(focusSpot.target.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 1.8,
      ease: 'power2.inOut'
    });
  }

  function update(elapsed) {
    skyMesh.rotation.y = elapsed * 0.0025;
  }

  function dispose() {
    skyGeo.dispose();
    skyMat.dispose();
    beamMaterial.dispose();
    beamMeshes.forEach((m) => m.geometry.dispose());
  }

  applyMood('twilight');

  return {
    applyMood,
    setSpotlightsEnabled,
    areSpotlightsEnabled: () => spotlightsEnabled,
    focusSpotlightTo,
    update,
    dispose,
    getCurrentMood: () => currentMood
  };
}
