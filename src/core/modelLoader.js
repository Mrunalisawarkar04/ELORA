import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

/**
 * Reusable GLTF/GLB asset loader prepared for modular model integration.
 * Supports scaling, positioning, shadow configuration, animation mixers, and cloning.
 */
export function createModelLoader() {
  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);

  const cache = new Map();
  const mixers = [];

  /**
   * Loads a GLB/GLTF model or returns a cloned copy if already cached.
   * @param {string} url - Path to the GLB/GLTF asset.
   * @param {object} [options] - Transform and shadow options.
   * @returns {Promise<{ scene: THREE.Group, animations: THREE.AnimationClip[], mixer: THREE.AnimationMixer | null }>}
   */
  async function load(url, options = {}) {
    const {
      scale = 1,
      position = [0, 0, 0],
      rotation = [0, 0, 0],
      castShadow = true,
      receiveShadow = true,
      onProgress
    } = options;

    try {
      let baseGltf = cache.get(url);
      if (!baseGltf) {
        baseGltf = await gltfLoader.loadAsync(url, onProgress);
        cache.set(url, baseGltf);
      }

      const instance = baseGltf.scene.clone(true);
      instance.scale.setScalar(scale);
      instance.position.set(...position);
      instance.rotation.set(...rotation);

      instance.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = castShadow;
          node.receiveShadow = receiveShadow;
        }
      });

      let mixer = null;
      if (baseGltf.animations && baseGltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(instance);
        mixers.push(mixer);
      }

      return {
        scene: instance,
        animations: baseGltf.animations || [],
        mixer
      };
    } catch (error) {
      throw new Error(`Failed to load model at "${url}": ${error.message}`);
    }
  }

  function updateMixers(delta) {
    for (const mixer of mixers) {
      mixer.update(delta);
    }
  }

  function dispose() {
    dracoLoader.dispose();
    mixers.length = 0;
    cache.clear();
  }

  return {
    load,
    updateMixers,
    dispose
  };
}
