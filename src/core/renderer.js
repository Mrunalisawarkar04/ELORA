import * as THREE from 'three';

/**
 * Checks whether the current browser context supports WebGL rendering.
 * @returns {boolean} True when WebGL or WebGL2 is available.
 */
export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Creates a configured WebGLRenderer and attaches a responsive resize handler.
 * @param {HTMLElement} container - Target DOM mount element.
 * @param {THREE.PerspectiveCamera} camera - Active perspective camera to resize.
 * @returns {{ renderer: THREE.WebGLRenderer, dispose: () => void }}
 */
export function createRenderer(container, camera) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,               // transparent canvas so video layer shows through
    powerPreference: 'high-performance'
  });

  const maxRatio = width < 1024 ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(renderer.domElement);

  const handleResize = () => {
    const nextWidth = container.clientWidth || window.innerWidth;
    const nextHeight = container.clientHeight || window.innerHeight;
    const nextMaxRatio = nextWidth < 1024 ? 1.5 : 1.75;
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextMaxRatio));
    renderer.setSize(nextWidth, nextHeight);
  };

  window.addEventListener('resize', handleResize);

  return {
    renderer,
    dispose() {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    }
  };
}
