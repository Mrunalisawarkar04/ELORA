/**
 * sceneNavigator.js
 * Pure-3D estate navigation with collision-free architectural routes,
 * animated gate/door triggers, sweeping spotlight focus, and clickable 3D hotspots.
 */

import * as THREE from 'three';
import { ESTATE_CHAPTERS } from '../data/estateChapters.js';

export function createSceneNavigator({
  cameraRig,
  chateau,
  grounds,
  lightingRig,
  onStatusChange
}) {
  const hotspotLayer = document.getElementById('hotspot-layer');
  const hudContainer = document.getElementById('scene-hud');
  const hudIndex = document.getElementById('hud-index');
  const hudTitle = document.getElementById('hud-title');
  const hudSubtitle = document.getElementById('hud-subtitle');
  const hudDescription = document.getElementById('hud-description');
  const hudGatesBtn = document.getElementById('hud-gates-btn');
  const hudAerialBtn = document.getElementById('hud-aerial-btn');
  const stripBtns = Array.from(document.querySelectorAll('[data-chapter-id]'));

  let currentChapter = null;
  let hotspotsEnabled = true;
  let gatesManuallyOpen = false;
  const hotspotItems = [];
  const tempVec = new THREE.Vector3();

  // Build clickable 3D hotspot pins anchored to key estate landmarks
  if (hotspotLayer) {
    for (const chapter of ESTATE_CHAPTERS) {
      if (!chapter.hotspotPos) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'estate-hotspot';
      btn.setAttribute('aria-label', `Navigate to ${chapter.title}`);
      btn.innerHTML = `
        <span class="hotspot-dot"></span>
        <span class="hotspot-label">${chapter.index} ${chapter.title}</span>
      `;
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        activateChapter(chapter.id);
      });
      hotspotLayer.appendChild(btn);
      hotspotItems.push({
        chapter,
        btn,
        worldPos: new THREE.Vector3(...chapter.hotspotPos)
      });
    }
  }

  function syncGatesButton() {
    if (!hudGatesBtn) return;
    hudGatesBtn.textContent = gatesManuallyOpen ? 'Close Estate Gates' : 'Open Estate Gates';
  }

  function updateHUD(chapter) {
    if (!hudContainer) return;
    if (hudIndex) {
      hudIndex.textContent = `${chapter.index} / ${String(ESTATE_CHAPTERS.length).padStart(2, '0')}`;
    }
    if (hudTitle) hudTitle.textContent = chapter.title;
    if (hudSubtitle) hudSubtitle.textContent = chapter.subtitle;
    if (hudDescription) hudDescription.textContent = chapter.description;

    hudContainer.classList.add('hud-visible');
    syncGatesButton();
  }

  function updateStripSelection(chapterId) {
    stripBtns.forEach((btn) => {
      const active = btn.getAttribute('data-chapter-id') === chapterId;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  function openDoorsForWaypoint(waypointId) {
    if (waypointId === 'bridge_entry' || waypointId === 'gatehouse_tunnel') {
      chateau.setDoorState({ gateOpen: true });
      gatesManuallyOpen = true;
    }
    if (waypointId === 'courtyard_north_hub' || waypointId === 'palace_threshold') {
      chateau.setDoorState({ palaceOpen: true });
    }
    if (waypointId === 'rear_door_threshold') {
      chateau.setDoorState({ gardenDoorsOpen: true });
    }
    if (waypointId === 'cloister_garden_arch' || waypointId === 'garden_gate_threshold') {
      grounds.setGardenGateOpen(true);
    }
    syncGatesButton();
  }

  function activateChapter(id) {
    const chapter = ESTATE_CHAPTERS.find((item) => item.id === id);
    if (!chapter) return;

    currentChapter = chapter;
    updateStripSelection(id);
    updateHUD(chapter);

    if (onStatusChange) {
      onStatusChange(`Route to ${chapter.title}`);
    }

    // Apply destination door states and spotlight sweep
    if (chapter.doors) {
      chateau.setDoorState({
        gateOpen: chapter.doors.gateOpen,
        palaceOpen: chapter.doors.palaceOpen,
        gardenDoorsOpen: chapter.doors.gardenDoorsOpen
      });
      grounds.setGardenGateOpen(Boolean(chapter.doors.gardenGateOpen));
      gatesManuallyOpen = Boolean(chapter.doors.gateOpen);
      syncGatesButton();
    }

    lightingRig?.focusSpotlightTo(chapter.spotlightPos, chapter.spotlightTarget);

    cameraRig.flyToPreset(chapter.cameraPreset, {
      onWaypoint: (waypointId) => {
        openDoorsForWaypoint(waypointId);
      },
      onComplete: (arrived) => {
        if (onStatusChange) {
          onStatusChange(`${arrived.label}`);
        }
      }
    });
  }

  function updateHotspots() {
    if (!hotspotLayer) return;
    hotspotLayer.hidden = !hotspotsEnabled;
    if (!hotspotsEnabled) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const camera = cameraRig.camera;

    for (const item of hotspotItems) {
      if (currentChapter?.id === item.chapter.id) {
        item.btn.style.display = 'none';
        continue;
      }

      tempVec.copy(item.worldPos).project(camera);
      const isInFront = tempVec.z >= -1 && tempVec.z <= 1;
      const sx = (tempVec.x * 0.5 + 0.5) * width;
      const sy = (-tempVec.y * 0.5 + 0.5) * height;
      const onScreen = isInFront && sx > 40 && sx < width - 40 && sy > 70 && sy < height - 120;

      if (!onScreen) {
        item.btn.style.display = 'none';
      } else {
        item.btn.style.display = 'flex';
        item.btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      }
    }
  }

  function setHotspotsEnabled(enabled) {
    hotspotsEnabled = Boolean(enabled);
    updateHotspots();
    return hotspotsEnabled;
  }

  hudGatesBtn?.addEventListener('click', () => {
    gatesManuallyOpen = !gatesManuallyOpen;
    chateau.setDoorState({
      gateOpen: gatesManuallyOpen,
      palaceOpen: gatesManuallyOpen,
      gardenDoorsOpen: gatesManuallyOpen
    });
    grounds.setGardenGateOpen(gatesManuallyOpen);
    syncGatesButton();
  });

  hudAerialBtn?.addEventListener('click', () => {
    activateChapter('aerial');
  });

  stripBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-chapter-id');
      if (id) activateChapter(id);
    });
  });

  function stepChapter(direction) {
    if (!ESTATE_CHAPTERS.length) return;
    const currentIdx = currentChapter
      ? ESTATE_CHAPTERS.findIndex((c) => c.id === currentChapter.id)
      : 0;
    const nextIdx = (currentIdx + direction + ESTATE_CHAPTERS.length) % ESTATE_CHAPTERS.length;
    activateChapter(ESTATE_CHAPTERS[nextIdx].id);
  }

  const handleKeydown = (event) => {
    if (event.key === 'ArrowRight') stepChapter(1);
    if (event.key === 'ArrowLeft') stepChapter(-1);
  };
  document.addEventListener('keydown', handleKeydown);

  function boot() {
    if (!ESTATE_CHAPTERS.length) return;
    currentChapter = ESTATE_CHAPTERS[0];
    updateStripSelection(currentChapter.id);
    updateHUD(currentChapter);
    lightingRig?.focusSpotlightTo(currentChapter.spotlightPos, currentChapter.spotlightTarget);
    if (onStatusChange) {
      onStatusChange(currentChapter.title);
    }
  }

  function dispose() {
    document.removeEventListener('keydown', handleKeydown);
    if (hotspotLayer) hotspotLayer.innerHTML = '';
  }

  return {
    activateChapter,
    setHotspotsEnabled,
    areHotspotsEnabled: () => hotspotsEnabled,
    updateHotspots,
    boot,
    dispose
  };
}
