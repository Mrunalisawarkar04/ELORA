import * as THREE from 'three';

const WATER_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    // Gentle physical wave displacement across large surfaces
    float wave = sin(worldPosition.x * 0.18 + uTime * 0.85) * 0.06
               + cos(worldPosition.z * 0.22 - uTime * 0.68) * 0.05;
    worldPosition.y += wave;
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uSunStrength;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec2 p = vWorldPos.xz;

    // Multi-layered procedural ripple normals
    float r1 = sin(p.x * 0.65 + uTime * 0.9 + cos(p.y * 0.45 - uTime * 0.5));
    float r2 = cos(p.y * 0.78 - uTime * 0.72 + sin(p.x * 0.52 + uTime * 0.4));
    float r3 = sin((p.x + p.y) * 1.35 + uTime * 1.15);

    vec3 normal = normalize(vec3(
      (r1 * 0.045 + r3 * 0.025),
      1.0,
      (r2 * 0.045 - r3 * 0.025)
    ));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - clamp(dot(viewDir, normal), 0.0, 1.0), 3.0);

    // Base deep-to-shallow water blend with subtle shore brightening near x = -40
    float shoreFactor = smoothstep(-75.0, -39.0, vWorldPos.x) * 0.55;
    vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(fresnel * 0.75 + shoreFactor, 0.0, 1.0));

    // Specular sunlight / moonlight shimmer path across the water
    vec3 sunDir = normalize(uSunDir);
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
    float broadGlint = pow(max(dot(normal, halfVec), 0.0), 18.0) * 0.18;
    waterCol += uSunColor * (spec * 1.45 + broadGlint) * uSunStrength;

    // Subtle crest highlight
    float crest = smoothstep(0.55, 0.98, (r1 + r2) * 0.5);
    waterCol += uShallowColor * crest * 0.14;

    // Exponential squared fog matching scene.fog
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
    waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(waterCol, 0.94);
  }
`;

/**
 * Creates a custom animated GLSL water ShaderMaterial with traveling ripples,
 * shoreline tint, and specular sun/moon glints synced to the lighting mood.
 */
export function createAnimatedWaterMaterial() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-44, 24, 34).normalize() },
      uSunColor: { value: new THREE.Color('#f5cfa0') },
      uDeepColor: { value: new THREE.Color('#132939') },
      uShallowColor: { value: new THREE.Color('#2c5c6e') },
      uFogColor: { value: new THREE.Color('#293b59') },
      uFogDensity: { value: 0.0044 },
      uSunStrength: { value: 0.9 }
    },
    vertexShader: WATER_VERTEX,
    fragmentShader: WATER_FRAGMENT,
    transparent: true
  });

  return material;
}
