import * as THREE from 'three';
import gsap from 'gsap';

const LIQUID_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);

    float ripple = fbm(centered * 3.2 + vec2(uTime * 0.25, -uTime * 0.2));
    float radial = length(centered) * 0.72;
    float field = mix(ripple, radial, 0.42);

    // uProgress goes 0 -> 1 (covering), then 1 -> 0 (revealing)
    float threshold = uProgress * 1.32 - 0.14;
    float mask = smoothstep(threshold - 0.1, threshold + 0.04, field);
    float alpha = 1.0 - mask;

    float edgeBand = smoothstep(threshold - 0.09, threshold - 0.02, field) * mask;
    vec3 color = mix(uBaseColor, uAccentColor, edgeBand * 0.85);

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

/**
 * Fullscreen GLSL liquid-displacement transition overlay.
 * Only renders during active transitions so idle GPU overhead is zero.
 */
export function createLiquidTransition(canvasElement) {
  if (!canvasElement) {
    return {
      play: async (onMidpoint) => {
        if (onMidpoint) await onMidpoint();
      },
      dispose: () => {}
    };
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      alpha: true,
      antialias: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
  } catch {
    return {
      play: async (onMidpoint) => {
        if (onMidpoint) await onMidpoint();
      },
      dispose: () => {}
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uBaseColor: { value: new THREE.Color('#0b111d') },
    uAccentColor: { value: new THREE.Color('#c9ad76') }
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: LIQUID_VERTEX,
    fragmentShader: LIQUID_FRAGMENT,
    transparent: true,
    depthTest: false
  });

  scene.add(new THREE.Mesh(geometry, material));

  const handleResize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', handleResize);

  let isRunning = false;

  async function play(onMidpoint) {
    if (prefersReducedMotion) {
      if (onMidpoint) await onMidpoint();
      return;
    }

    if (isRunning) return;
    isRunning = true;
    canvasElement.classList.add('is-active');

    const startTime = performance.now();
    const state = { progress: 0 };

    const renderStep = () => {
      uniforms.uProgress.value = state.progress;
      uniforms.uTime.value = (performance.now() - startTime) * 0.001;
      renderer.render(scene, camera);
    };

    await new Promise((resolve) => {
      gsap.to(state, {
        progress: 1,
        duration: 0.55,
        ease: 'power2.inOut',
        onUpdate: renderStep,
        onComplete: resolve
      });
    });

    if (onMidpoint) {
      await onMidpoint();
    }

    await new Promise((resolve) => {
      gsap.to(state, {
        progress: 0,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: renderStep,
        onComplete: resolve
      });
    });

    canvasElement.classList.remove('is-active');
    isRunning = false;
  }

  function dispose() {
    window.removeEventListener('resize', handleResize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }

  return {
    play,
    dispose
  };
}
