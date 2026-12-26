import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  attribute float aKind; // 0 = gentle ambient mote, 1 = fountain mist droplet, 2 = lakeside/garden firefly
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 pos = position;

    if (aKind > 1.5) {
      // Garden & lakeside fireflies: organic figure-eight drift
      pos.x += sin(uTime * 0.55 + aPhase) * 1.15;
      pos.y += sin(uTime * 0.8 + aPhase * 1.7) * 0.55;
      pos.z += cos(uTime * 0.48 + aPhase * 1.2) * 1.15;
      vAlpha = 0.25 + 0.72 * (0.5 + 0.5 * sin(uTime * 2.1 + aPhase * 3.0));
    } else if (aKind > 0.5) {
      // Courtyard fountain mist & droplets rising and falling around (-1.5, 4.2, -2.2)
      float cycle = fract(uTime * 0.55 + aPhase);
      pos.y += cycle * 2.2 - cycle * cycle * 2.0;
      pos.x += sin(aPhase * 6.2831) * cycle * 1.1;
      pos.z += cos(aPhase * 6.2831) * cycle * 1.1;
      vAlpha = sin(cycle * 3.14159) * 0.65;
    } else {
      // Estate ambient golden motes
      pos.y += sin(uTime * 0.42 + aPhase) * 0.55;
      pos.x += cos(uTime * 0.30 + aPhase * 1.3) * 0.45;
      vAlpha = 0.3 + 0.5 * (0.5 + 0.5 * sin(uTime * 1.35 + aPhase * 2.1));
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (130.0 / max(-mvPosition.z, 1.0));
    vColor = aColor;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

/**
 * Pure-3D atmospheric particle system inside Three.js:
 * - Subtle champagne-gold motes around the château
 * - Courtyard fountain water mist & droplets
 * - Garden and lakeside fireflies
 */
export function createAtmosphereParticles(ambientCount = 130) {
  const fountainCount = 56;
  const fireflyCount = 70;
  const total = ambientCount + fountainCount + fireflyCount;

  const positions = new Float32Array(total * 3);
  const scales = new Float32Array(total);
  const phases = new Float32Array(total);
  const colors = new Float32Array(total * 3);
  const kinds = new Float32Array(total);

  const goldColor = new THREE.Color('#e6c98c');
  const mistColor = new THREE.Color('#b8dfea');
  const fireflyColor = new THREE.Color('#f4d87c');

  let idx = 0;

  // 1. Estate ambient golden motes
  for (let i = 0; i < ambientCount; i++, idx++) {
    positions[idx * 3] = (Math.random() - 0.5) * 66;
    positions[idx * 3 + 1] = 1.4 + Math.random() * 16;
    positions[idx * 3 + 2] = (Math.random() - 0.5) * 62 - 4;
    scales[idx] = 0.55 + Math.random() * 1.25;
    phases[idx] = Math.random() * Math.PI * 2;
    kinds[idx] = 0;
    colors[idx * 3] = goldColor.r;
    colors[idx * 3 + 1] = goldColor.g;
    colors[idx * 3 + 2] = goldColor.b;
  }

  // 2. Courtyard fountain water mist around (-1.5, 4.1, -2.2)
  for (let i = 0; i < fountainCount; i++, idx++) {
    positions[idx * 3] = -1.5 + (Math.random() - 0.5) * 0.4;
    positions[idx * 3 + 1] = 3.7 + Math.random() * 0.6;
    positions[idx * 3 + 2] = -2.2 + (Math.random() - 0.5) * 0.4;
    scales[idx] = 0.5 + Math.random() * 0.85;
    phases[idx] = Math.random();
    kinds[idx] = 1;
    colors[idx * 3] = mistColor.r;
    colors[idx * 3 + 1] = mistColor.g;
    colors[idx * 3 + 2] = mistColor.b;
  }

  // 3. Secret Garden & Lakeside fireflies
  for (let i = 0; i < fireflyCount; i++, idx++) {
    const isLakeside = i % 2 === 0;
    if (isLakeside) {
      positions[idx * 3] = -44 - Math.random() * 18;
      positions[idx * 3 + 1] = -6.8 + Math.random() * 3.8;
      positions[idx * 3 + 2] = -14 + Math.random() * 24;
    } else {
      positions[idx * 3] = -24 - Math.random() * 11;
      positions[idx * 3 + 1] = 0.8 + Math.random() * 3.0;
      positions[idx * 3 + 2] = -12 + Math.random() * 11;
    }
    scales[idx] = 0.75 + Math.random() * 1.2;
    phases[idx] = Math.random() * Math.PI * 2;
    kinds[idx] = 2;
    colors[idx * 3] = fireflyColor.r;
    colors[idx * 3 + 1] = fireflyColor.g;
    colors[idx * 3 + 2] = fireflyColor.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);

  return {
    points,
    update(elapsed, visible = true) {
      material.uniforms.uTime.value = elapsed;
      points.visible = visible;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    }
  };
}
