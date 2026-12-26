/**
 * previewScene.js
 * Main orchestrator for the ÉLORIA interactive 3D château, openable portals,
 * architectural spotlights, collision-free routing, and atmospheric animations.
 */

import * as THREE from 'three';
import { isWebGLAvailable, createRenderer } from '../core/renderer.js';
import { createHybridCamera } from '../core/camera.js';
import { createLightingRig } from '../core/lighting.js';
import { createModelLoader } from '../core/modelLoader.js';
import { createChateauMaterials } from '../materials/chateauMaterials.js';
import { buildLoireChateau } from '../architecture/loireChateau.js';
import { buildEstateGrounds } from '../architecture/estateGrounds.js';
import { createAtmosphereParticles } from '../effects/atmosphereParticles.js';
import { createSceneNavigator } from './sceneNavigator.js';

const stage = document.getElementById('eloria-3d-stage');
const statusEl = document.getElementById('preview-status');
const moodButtons = document.querySelectorAll('[data-mood]');
const spotlightToggleBtn = document.getElementById('spotlight-toggle-btn');
const fxToggleBtn = document.getElementById('fx-toggle-btn');
const hotspotToggleBtn = document.getElementById('hotspot-toggle-btn');

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function showFallbackMessage(container, reason) {
  const notice = document.createElement('div');
  notice.className = 'webgl-fallback';
  notice.innerHTML = `
    <p class="eyebrow">3D Viewport Unavailable</p>
    <h2>Unable to initialise WebGL</h2>
    <p>${reason}</p>
  `;
  container.appendChild(notice);
}

function initPreview() {
  if (!stage) throw new Error('#eloria-3d-stage not found.');

  if (!isWebGLAvailable()) {
    setStatus('WebGL unavailable');
    showFallbackMessage(
      stage,
      'Your browser or graphics configuration does not currently support WebGL rendering.'
    );
    return;
  }

  const scene = new THREE.Scene();
  scene.background = null;

  const cameraRig = createHybridCamera(stage);
  const { renderer, dispose: disposeRenderer } = createRenderer(stage, cameraRig.camera);
  cameraRig.attachControls(renderer.domElement);

  const lightingRig = createLightingRig(scene, renderer);
  const modelLoader = createModelLoader();
  const materials = createChateauMaterials();
  const chateau = buildLoireChateau(materials);
  const grounds = buildEstateGrounds(materials);
  const particles = createAtmosphereParticles(130);

  scene.add(grounds.group);
  scene.add(chateau.group);
  scene.add(particles.points);

  materials.enhanceFromPhotos();
  lightingRig.applyMood('twilight', materials.warmWindow);

  moodButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const mood = button.getAttribute('data-mood');
      if (!mood) return;
      moodButtons.forEach((btn) => btn.classList.remove('is-active'));
      button.classList.add('is-active');
      lightingRig.applyMood(mood, materials.warmWindow);
    });
  });

  if (spotlightToggleBtn) {
    spotlightToggleBtn.addEventListener('click', () => {
      const next = lightingRig.setSpotlightsEnabled(!lightingRig.areSpotlightsEnabled());
      spotlightToggleBtn.classList.toggle('is-active', next);
      spotlightToggleBtn.textContent = next ? 'Spotlights: On' : 'Spotlights: Off';
    });
  }

  let particlesEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (fxToggleBtn) {
    fxToggleBtn.classList.toggle('is-active', particlesEnabled);
    fxToggleBtn.textContent = particlesEnabled ? '3D Motes: On' : '3D Motes: Off';

    fxToggleBtn.addEventListener('click', () => {
      particlesEnabled = !particlesEnabled;
      fxToggleBtn.classList.toggle('is-active', particlesEnabled);
      fxToggleBtn.textContent = particlesEnabled ? '3D Motes: On' : '3D Motes: Off';
    });
  }

  const navigator = createSceneNavigator({
    cameraRig,
    chateau,
    grounds,
    lightingRig,
    onStatusChange: setStatus
  });

  if (hotspotToggleBtn) {
    hotspotToggleBtn.addEventListener('click', () => {
      const next = navigator.setHotspotsEnabled(!navigator.areHotspotsEnabled());
      hotspotToggleBtn.classList.toggle('is-active', next);
      hotspotToggleBtn.textContent = next ? 'Markers: On' : 'Markers: Off';
    });
  }

  navigator.boot();

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const clock = new THREE.Clock();
  let frameId = 0;

  function animate() {
    frameId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    const showMotes = lightingRig.getCurrentMood() !== 'daylight' && particlesEnabled;

    if (!prefersReducedMotion) {
      chateau.update(elapsed);
      grounds.update(elapsed);
      lightingRig.update(elapsed);
      particles.update(elapsed, showMotes);
    } else {
      particles.points.visible = false;
    }

    modelLoader.updateMixers(delta);
    cameraRig.update(delta, elapsed, !prefersReducedMotion);
    navigator.updateHotspots();
    renderer.render(scene, cameraRig.camera);
  }

  animate();

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    navigator.dispose();
    particles.dispose();
    cameraRig.dispose();
    modelLoader.dispose();
    lightingRig.dispose();
    materials.dispose();
    disposeRenderer();
  });
}

initPreview();
