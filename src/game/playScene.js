/**
 * playScene.js
 * 3D Royal Estate Simulator for ÉLORIA.
 * - Rigid 1:1 exact-offset follow camera (zero drift when Prince/Princess moves)
 * - Body-radius wall/tower/furniture collision + Bend/Crouch (X) to pass under Secret Garden gate
 * - Ctrl+G gate control + full keyboard-only playability alongside mobile/tablet touch controls
 * - Real reflective Ornate Gilded Mirror & 9 multi-step interactive Royal Challenges
 * - Live top-right Corner Mini-Map & Full Fast-Travel Estate Atlas
 */

import * as THREE from 'three';
import { isWebGLAvailable, createRenderer } from '../core/renderer.js';
import { createLightingRig } from '../core/lighting.js';
import { createChateauMaterials } from '../materials/chateauMaterials.js';
import { buildLoireChateau } from '../architecture/loireChateau.js';
import { buildEstateGrounds } from '../architecture/estateGrounds.js';
import { createAtmosphereParticles } from '../effects/atmosphereParticles.js';
import { createRoyalCharacter } from './royalCharacter.js';
import {
  SIM_LOCATIONS,
  ROYAL_CHALLENGES,
  INTERACTABLES,
  evaluateWalkable,
  findNearestInteractable
} from './estateSimWorld.js';
import { createEstateMiniMap } from './estateMiniMap.js';
import { createPuzzleController } from './challengePuzzles.js';
import { createRoyalAudio } from './royalAudio.js';

const STORAGE_KEY = 'eloria_royal_sim_profile';
const MOOD_ORDER = ['twilight', 'daylight', 'moonlight'];

function loadProfile() {
  const params = new URLSearchParams(window.location.search);
  let stored = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    stored = {};
  }

  const role = params.get('role') || stored.role || 'prince';
  const cleanRole = role === 'princess' ? 'princess' : 'prince';
  const defaultName = cleanRole === 'princess' ? 'Princess Elara' : 'Prince Julian';

  return {
    role: cleanRole,
    name: (params.get('name') || stored.name || defaultName).trim() || defaultName,
    attire: params.get('attire') || stored.attire || (cleanRole === 'princess' ? 'crimson' : 'sapphire'),
    mood: params.get('mood') || stored.mood || 'twilight',
    mode: params.get('mode') || stored.mode || 'chronicle'
  };
}

function showWebGLFallback(container) {
  const box = document.createElement('div');
  box.style.cssText =
    'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:32px;text-align:center;';
  box.innerHTML = `
    <p style="color:#b49a69;letter-spacing:0.18em;text-transform:uppercase;font-size:11px;margin-bottom:8px;">3D Simulator Unavailable</p>
    <h1 style="font-family:'Cormorant Garamond',serif;font-size:36px;font-weight:400;margin-bottom:10px;">WebGL Is Required</h1>
    <p style="max-width:420px;color:rgba(244,241,233,0.78);line-height:1.6;">Please enable hardware acceleration or use a WebGL-compatible browser to enter the 3D château.</p>
  `;
  container.appendChild(box);
}

function initGame() {
  const stage = document.getElementById('game-stage');
  if (!stage) return;

  if (!isWebGLAvailable()) {
    showWebGLFallback(stage);
    return;
  }

  const profile = loadProfile();
  const audio = createRoyalAudio();

  // HUD References
  const roleIconEl = document.getElementById('hud-role-icon');
  const charNameEl = document.getElementById('hud-character-name');
  const locationNameEl = document.getElementById('hud-location-name');
  const bowBtnLabel = document.getElementById('bow-btn-label');
  const statusPanel = document.getElementById('status-panel');
  const toggleChallengesBtn = document.getElementById('toggle-challenges-btn');
  const challengesPillCount = document.getElementById('challenges-pill-count');
  const activeChallengeTitleEl = document.getElementById('active-challenge-title');
  const questTextEl = document.getElementById('quest-text');
  const challengeListEl = document.getElementById('challenge-list');
  const wingsCountEl = document.getElementById('wings-count');
  const energyValueEl = document.getElementById('energy-value');
  const energyBarEl = document.getElementById('energy-bar');
  const poiseValueEl = document.getElementById('poise-value');
  const poiseBarEl = document.getElementById('poise-bar');

  const interactBtn = document.getElementById('interact-btn');
  const interactLabelEl = document.getElementById('interact-label');
  const masterGatesBtn = document.getElementById('master-gates-btn');
  const masterGatesLabel = document.getElementById('master-gates-label');
  const dpadSprintBtn = document.getElementById('dpad-sprint-btn');
  const bendBtn = document.getElementById('bend-btn');
  const bendBtnLabel = document.getElementById('bend-btn-label');
  const cameraModeBtn = document.getElementById('camera-mode-btn');
  const markersToggleBtn = document.getElementById('markers-toggle-btn');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const worldMarkersEl = document.getElementById('world-markers');
  const toastEl = document.getElementById('event-toast');
  const toastEyebrowEl = document.getElementById('toast-eyebrow');
  const toastMessageEl = document.getElementById('toast-message');
  const mapModal = document.getElementById('map-modal');
  const mapDestinationsEl = document.getElementById('map-destinations');
  const keysModal = document.getElementById('keys-modal');
  const miniMapCanvas = document.getElementById('mini-map-canvas');

  const challengeModal = document.getElementById('challenge-modal');
  const challengeModalImg = document.getElementById('challenge-modal-img');
  const challengeModalStep = document.getElementById('challenge-modal-step');
  const challengeModalReward = document.getElementById('challenge-modal-reward');
  const challengeModalTitle = document.getElementById('challenge-modal-title');
  const challengeModalLore = document.getElementById('challenge-modal-lore');
  const challengeModalClose = document.getElementById('challenge-modal-close');

  if (roleIconEl) roleIconEl.textContent = profile.role === 'princess' ? '♕' : '♛';
  if (charNameEl) charNameEl.textContent = profile.name;
  if (bowBtnLabel) bowBtnLabel.textContent = profile.role === 'princess' ? 'Curtsy' : 'Bow';

  // Collapse challenges drawer by default on mobile/tablet so viewport stays spacious
  const isCompactViewport = window.innerWidth < 960;
  if (statusPanel && toggleChallengesBtn) {
    statusPanel.hidden = isCompactViewport;
    toggleChallengesBtn.setAttribute('aria-expanded', isCompactViewport ? 'false' : 'true');
    toggleChallengesBtn.addEventListener('click', () => {
      const nextHidden = !statusPanel.hidden;
      statusPanel.hidden = nextHidden;
      toggleChallengesBtn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
    });
  }

  // Three.js Scene
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    48,
    (stage.clientWidth || window.innerWidth) / (stage.clientHeight || window.innerHeight),
    0.2,
    480
  );
  const { renderer, dispose: disposeRenderer } = createRenderer(stage, camera);

  const lightingRig = createLightingRig(scene, renderer);
  const materials = createChateauMaterials();
  const chateau = buildLoireChateau(materials);
  const grounds = buildEstateGrounds(materials);
  const particles = createAtmosphereParticles(120);

  scene.add(grounds.group);
  scene.add(chateau.group);
  scene.add(particles.points);

  materials.enhanceFromPhotos();
  lightingRig.applyMood(profile.mood, materials.warmWindow);

  // Mood buttons
  const moodBtns = document.querySelectorAll('[data-mood]');
  function setMood(nextMood) {
    if (!MOOD_ORDER.includes(nextMood)) return;
    moodBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-mood') === nextMood));
    lightingRig.applyMood(nextMood, materials.warmWindow);
  }
  moodBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-mood') === profile.mood);
    btn.addEventListener('click', () => {
      const nextMood = btn.getAttribute('data-mood');
      if (nextMood) setMood(nextMood);
    });
  });

  // Royal Character + Soft Character Illumination Light
  const character = createRoyalCharacter({ role: profile.role, attire: profile.attire });
  const initialLoc = SIM_LOCATIONS[0];
  const playerPos = new THREE.Vector3(...initialLoc.spawn);
  character.group.position.copy(playerPos);
  character.group.rotation.y = initialLoc.facing;
  scene.add(character.group);

  const charLight = new THREE.PointLight('#ffe5b4', 5.5, 9, 1.5);
  charLight.position.set(0, 2.3, 0.8);
  character.group.add(charLight);

  // 3D Challenge Beacons in World
  const challengeBeacons = new Map();
  const beaconGroup = new THREE.Group();
  const beaconGeo = new THREE.OctahedronGeometry(0.28, 0);
  const haloGeo = new THREE.RingGeometry(0.45, 0.62, 24);

  for (const ch of ROYAL_CHALLENGES) {
    const holder = new THREE.Group();
    holder.position.set(ch.pos[0], ch.pos[1], ch.pos[2]);

    const gemMat = new THREE.MeshStandardMaterial({
      color: '#ffd97d',
      emissive: '#ffb838',
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.4
    });
    const gem = new THREE.Mesh(beaconGeo, gemMat);
    gem.position.y = 1.65;
    holder.add(gem);

    const haloMat = new THREE.MeshBasicMaterial({
      color: '#ffd97d',
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.06;
    holder.add(halo);

    beaconGroup.add(holder);
    challengeBeacons.set(ch.id, { holder, gem, gemMat, haloMat });
  }
  scene.add(beaconGroup);

  // Rigid Exact-Offset Follow Camera (0.00 cm drift when character moves!)
  const cameraModes = [
    { id: 'follow', label: 'Cam: Follow', dist: 5.2, pitch: 0.34 },
    { id: 'close', label: 'Cam: Close', dist: 3.4, pitch: 0.24 },
    { id: 'aerial', label: 'Cam: Aerial', dist: 18.0, pitch: 0.68 }
  ];
  let cameraModeIdx = 0;

  const camState = {
    yaw: 0,
    pitch: cameraModes[0].pitch,
    dist: cameraModes[0].dist,
    targetHeight: 1.32
  };
  const camTargetVec = new THREE.Vector3();

  function updateLockedFollowCamera() {
    camTargetVec.set(playerPos.x, playerPos.y + camState.targetHeight, playerPos.z);
    const horiz = Math.cos(camState.pitch) * camState.dist;
    const vert = Math.sin(camState.pitch) * camState.dist;

    camera.position.set(
      camTargetVec.x + Math.sin(camState.yaw) * horiz,
      camTargetVec.y + vert,
      camTargetVec.z + Math.cos(camState.yaw) * horiz
    );
    camera.lookAt(camTargetVec);
  }
  updateLockedFollowCamera();

  // Touch / Mouse Drag-to-Orbit & Pinch/Wheel Zoom directly on #game-stage
  const activePointers = new Map();
  let lastPinchDist = null;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    renderer.domElement.setPointerCapture?.(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      camState.yaw -= dx * 0.0065;
      camState.pitch = THREE.MathUtils.clamp(camState.pitch + dy * 0.0055, 0.1, 1.15);
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist !== null) {
        const diff = lastPinchDist - dist;
        camState.dist = THREE.MathUtils.clamp(camState.dist + diff * 0.03, 2.8, 28);
      }
      lastPinchDist = dist;
    }
  });

  function releaseStagePointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
  }
  renderer.domElement.addEventListener('pointerup', releaseStagePointer);
  renderer.domElement.addEventListener('pointercancel', releaseStagePointer);

  renderer.domElement.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      camState.dist = THREE.MathUtils.clamp(camState.dist + e.deltaY * 0.006, 2.8, 28);
    },
    { passive: false }
  );

  // Door & Simulator State (all 7 estate portals wired cleanly!)
  const doorState = {
    gateOpen: false,
    palaceOpen: false,
    gardenDoorsOpen: false,
    libraryOpen: false,
    secretRoomOpen: false,
    lakeGateOpen: false,
    gardenGateOpen: false
  };

  function applyDoorState(partial) {
    Object.assign(doorState, partial);
    chateau.setDoorState({
      gateOpen: doorState.gateOpen,
      palaceOpen: doorState.palaceOpen,
      gardenDoorsOpen: doorState.gardenDoorsOpen,
      libraryOpen: doorState.libraryOpen,
      secretRoomOpen: doorState.secretRoomOpen
    });
    grounds.setGardenGateOpen(doorState.gardenGateOpen);
    grounds.setLakeGateOpen(doorState.lakeGateOpen);
    syncMasterGatesButton();
  }

  const simState = {
    energy: 100,
    poise: 20,
    sprinting: false,
    crouching: false,
    wasInWoodenGate: false,
    resting: false,
    currentZoneId: initialLoc.id,
    visitedZones: new Set([initialLoc.id]),
    completedChallenges: new Set(),
    markersEnabled: true
  };

  let toastTimer = null;
  function showToast(eyebrow, message, duration = 3600) {
    if (!toastEl) return;
    if (toastEyebrowEl) toastEyebrowEl.textContent = eyebrow;
    if (toastMessageEl) toastMessageEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, duration);
  }

  function getNextChallenge() {
    return ROYAL_CHALLENGES.find((c) => !simState.completedChallenges.has(c.id)) || null;
  }

  function findNearestDoorInteractable() {
    let best = null;
    let bestDist = Infinity;
    for (const item of INTERACTABLES) {
      if (item.type !== 'door') continue;
      const d = Math.hypot(playerPos.x - item.pos[0], playerPos.z - item.pos[2]);
      if (d <= item.radius + 1.4 && d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  function syncMasterGatesButton() {
    if (!masterGatesLabel) return;
    const nearDoor = findNearestDoorInteractable();
    if (nearDoor) {
      const isOpen = Boolean(doorState[nearDoor.doorKey]);
      masterGatesLabel.textContent = isOpen ? 'Close Gate' : 'Open Gate';
      return;
    }
    const anyClosed =
      !doorState.gateOpen ||
      !doorState.palaceOpen ||
      !doorState.gardenDoorsOpen ||
      !doorState.libraryOpen ||
      !doorState.secretRoomOpen ||
      !doorState.lakeGateOpen;
    masterGatesLabel.textContent = anyClosed ? 'Open Gates' : 'Close Gates';
  }

  function setCrouching(next, silent = false) {
    simState.crouching = Boolean(next);
    if (simState.crouching) {
      setSprint(false);
    }
    if (bendBtn) {
      bendBtn.classList.toggle('is-pressed', simState.crouching);
      bendBtn.setAttribute('aria-pressed', simState.crouching ? 'true' : 'false');
    }
    if (bendBtnLabel) {
      bendBtnLabel.textContent = simState.crouching ? 'Stand' : 'Bend';
    }
    if (!silent) {
      showToast(
        simState.crouching ? 'Bending Low' : 'Standing Upright',
        simState.crouching
          ? 'Ducking low — you can now pass through the Secret Garden wooden gate!'
          : 'Back to full royal posture.',
        2100
      );
    }
  }

  function renderChallengeList() {
    if (!challengeListEl) return;
    const next = getNextChallenge();
    challengeListEl.innerHTML = '';

    for (const ch of ROYAL_CHALLENGES) {
      const done = simState.completedChallenges.has(ch.id);
      const isNext = next && next.id === ch.id;
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `challenge-item ${done ? 'is-done' : isNext ? 'is-active' : ''}`;
      btn.innerHTML = `
        <span>${ch.step} · ${ch.shortTitle}</span>
        <span class="challenge-status">${done ? '✓' : isNext ? 'Next' : `+${ch.rewardPoise}`}</span>
      `;
      btn.addEventListener('click', () => {
        if (done) {
          openDiscoveryModal(ch, true);
        } else {
          showToast(`Challenge ${ch.step} · ${ch.title}`, ch.hint, 4200);
        }
      });
      li.appendChild(btn);
      challengeListEl.appendChild(li);
    }
  }

  function updateVitalsUI() {
    const energyPct = Math.round(THREE.MathUtils.clamp(simState.energy, 0, 100));
    if (energyValueEl) energyValueEl.textContent = `${energyPct}%`;
    if (energyBarEl) energyBarEl.style.width = `${energyPct}%`;

    const poiseVal = Math.round(simState.poise);
    if (poiseValueEl) poiseValueEl.textContent = String(poiseVal);
    if (poiseBarEl) poiseBarEl.style.width = `${Math.min(100, (poiseVal / 250) * 100)}%`;

    if (wingsCountEl) wingsCountEl.textContent = `${simState.visitedZones.size} / ${SIM_LOCATIONS.length} Wings`;
    if (challengesPillCount) {
      challengesPillCount.textContent = `${simState.completedChallenges.size} / ${ROYAL_CHALLENGES.length}`;
    }

    const next = getNextChallenge();
    if (activeChallengeTitleEl && questTextEl) {
      if (next) {
        activeChallengeTitleEl.textContent = `${next.step} · ${next.title}`;
        questTextEl.textContent = next.hint;
      } else {
        activeChallengeTitleEl.textContent = 'Royal Chronicle Complete!';
        questTextEl.textContent =
          'Every challenge, puzzle, and keepsake in Éloria is complete!';
      }
    }

    for (const ch of ROYAL_CHALLENGES) {
      const beacon = challengeBeacons.get(ch.id);
      if (!beacon) continue;
      const done = simState.completedChallenges.has(ch.id);
      beacon.holder.visible = !done;
      const isNext = next && next.id === ch.id;
      const color = isNext ? '#ffe17d' : '#6ee7b7';
      beacon.gemMat.color.set(color);
      beacon.gemMat.emissive.set(color);
      beacon.haloMat.color.set(color);
    }

    renderChallengeList();
  }

  function openDiscoveryModal(ch, replay = false) {
    if (!challengeModal || !ch) return;
    if (challengeModalImg) {
      challengeModalImg.src = ch.image;
      challengeModalImg.alt = ch.title;
    }
    if (challengeModalStep) {
      challengeModalStep.textContent = replay
        ? `Completed · Challenge ${ch.step}`
        : `Challenge ${ch.step} Complete`;
    }
    if (challengeModalReward) {
      challengeModalReward.textContent = replay
        ? 'Royal Archive Entry'
        : `+${ch.rewardPoise} Royal Poise Earned`;
    }
    if (challengeModalTitle) challengeModalTitle.textContent = ch.title;
    if (challengeModalLore) challengeModalLore.textContent = ch.lore;
    challengeModal.hidden = false;
  }

  challengeModalClose?.addEventListener('click', () => {
    if (challengeModal) challengeModal.hidden = true;
  });
  challengeModal?.addEventListener('click', (e) => {
    if (e.target === challengeModal) challengeModal.hidden = true;
  });

  function completeChallenge(challengeId) {
    const ch = ROYAL_CHALLENGES.find((c) => c.id === challengeId);
    if (!ch || simState.completedChallenges.has(challengeId)) return false;

    simState.completedChallenges.add(challengeId);
    simState.poise += ch.rewardPoise;
    audio.playKeepsakeChord();
    if (ch.id === 'gatehouse') {
      applyDoorState({ gateOpen: true });
    }
    updateVitalsUI();
    openDiscoveryModal(ch, false);
    return true;
  }

  const puzzles = createPuzzleController({
    audio,
    onSolved: (ch) => {
      completeChallenge(ch.id);
    }
  });

  // Projected 3D Markers
  const markerItems = [];
  if (worldMarkersEl) {
    for (const item of INTERACTABLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isChallenge = Boolean(item.challengeId);
      btn.className = `world-marker ${isChallenge ? 'is-challenge' : ''}`;
      btn.innerHTML = `<span class="world-marker-dot"></span><span>${item.title}</span>`;
      btn.addEventListener('click', () => {
        const dist = playerPos.distanceTo(new THREE.Vector3(...item.pos));
        if (item.type === 'door' && dist <= item.radius + 1.8) {
          operateDoor(item);
        } else {
          showToast(item.title, `${Math.round(dist)}m away — walk up and press E (or Ctrl+G for gates).`, 2600);
        }
      });
      worldMarkersEl.appendChild(btn);
      markerItems.push({
        item,
        btn,
        worldPos: new THREE.Vector3(item.pos[0], item.pos[1] + 2.25, item.pos[2])
      });
    }
  }

  // Locomotion & Camera Rotation Input State
  const moveInput = { forward: false, backward: false, left: false, right: false };
  const keyboardMove = { forward: false, backward: false, left: false, right: false };
  const camRotateInput = { left: false, right: false };
  let jumpVelocity = 0;
  let airborne = false;

  function triggerJump() {
    if (airborne) return;
    if (simState.crouching) setCrouching(false, true);
    jumpVelocity = 5.4;
    airborne = true;
    simState.resting = false;
    simState.energy = Math.max(0, simState.energy - 2);
    audio.playStep();
  }

  function setSprint(next) {
    simState.sprinting = Boolean(next) && simState.energy > 5 && !simState.crouching;
    if (dpadSprintBtn) {
      dpadSprintBtn.classList.toggle('is-pressed', simState.sprinting);
      dpadSprintBtn.setAttribute('aria-pressed', simState.sprinting ? 'true' : 'false');
      const span = dpadSprintBtn.querySelector('span');
      if (span) span.textContent = simState.sprinting ? 'Sprint' : 'Walk';
    }
  }

  function triggerEmote(type) {
    character.triggerEmote(type);
    simState.poise += 4;
    simState.resting = false;
    audio.playEmoteChord();

    // Bowing/Curtsying directly in front of the Ornate Gilded Mirror awakens Challenge 05!
    const distToMirror = Math.hypot(playerPos.x - -28.0, playerPos.z - -7.5);
    if (type === 'bow' && distToMirror <= 3.2 && !simState.completedChallenges.has('mirror')) {
      completeChallenge('mirror');
      return;
    }

    const label =
      type === 'bow'
        ? profile.role === 'princess'
          ? 'Royal Curtsy'
          : 'Royal Bow'
        : 'Royal Wave';
    showToast(label, `${profile.name} performs a ${label.toLowerCase()} (+4 Royal Poise).`, 2200);
    updateVitalsUI();
  }

  function operateDoor(doorItem) {
    if (!doorItem) return;
    // Gatehouse challenge uses the seal lock puzzle on first opening
    if (doorItem.challengeId === 'gatehouse' && !simState.completedChallenges.has('gatehouse') && !doorState.gateOpen) {
      const ch = ROYAL_CHALLENGES.find((c) => c.id === 'gatehouse');
      if (ch) {
        puzzles.open(ch);
        return;
      }
    }

    const nextOpen = !doorState[doorItem.doorKey];
    applyDoorState({ [doorItem.doorKey]: nextOpen });
    audio.playGateChime();
    showToast(
      doorItem.title,
      nextOpen ? `${doorItem.labelOpen} — passage is clear.` : `${doorItem.labelClose}.`,
      2600
    );
    updateVitalsUI();
  }

  function toggleGateShortcut() {
    const nearDoor = findNearestDoorInteractable();
    if (nearDoor) {
      operateDoor(nearDoor);
      return;
    }
    const anyClosed =
      !doorState.gateOpen ||
      !doorState.palaceOpen ||
      !doorState.gardenDoorsOpen ||
      !doorState.libraryOpen ||
      !doorState.secretRoomOpen ||
      !doorState.lakeGateOpen;
    applyDoorState({
      gateOpen: anyClosed,
      palaceOpen: anyClosed,
      gardenDoorsOpen: anyClosed,
      libraryOpen: anyClosed,
      secretRoomOpen: anyClosed,
      lakeGateOpen: anyClosed,
      gardenGateOpen: anyClosed
    });
    audio.playGateChime();
    if (anyClosed && !simState.completedChallenges.has('gatehouse')) {
      completeChallenge('gatehouse');
    } else {
      showToast(
        'Estate Gates & Doors',
        anyClosed ? 'All château gates, drawbridge, and garden wooden gate opened!' : 'All château gates and doors closed.',
        2500
      );
    }
    updateVitalsUI();
  }

  function handleInteract() {
    const target = findNearestInteractable(playerPos.x, playerPos.y, playerPos.z);
    if (!target) return;
    simState.resting = false;

    if (target.type === 'door') {
      operateDoor(target);
      return;
    }

    if (target.type === 'challenge') {
      if (target.energyDelta) {
        simState.energy = Math.min(100, simState.energy + target.energyDelta);
      }
      const ch = ROYAL_CHALLENGES.find((c) => c.id === target.challengeId);
      if (!ch) return;
      if (!simState.completedChallenges.has(ch.id)) {
        puzzles.open(ch);
      } else {
        audio.playEmoteChord();
        openDiscoveryModal(ch, true);
      }
      updateVitalsUI();
      return;
    }

    if (target.type === 'activity') {
      if (target.energyDelta) simState.energy = Math.min(100, simState.energy + target.energyDelta);
      if (target.poiseDelta) simState.poise += target.poiseDelta;
      audio.playKeepsakeChord();
      showToast(target.title, target.message, 3200);
      updateVitalsUI();
    }
  }

  // Smooth Finger-Slide & Multi-Button Navigation Pad
  const navPad = document.getElementById('nav-pad');
  const dpadButtons = Array.from(document.querySelectorAll('[data-move]'));
  const padPointerDirs = new Map();

  function syncMoveFromPad() {
    const activeDirs = new Set(padPointerDirs.values());
    for (const dir of ['forward', 'backward', 'left', 'right']) {
      const pressed = activeDirs.has(dir);
      moveInput[dir] = pressed || keyboardMove[dir];
      const btn = dpadButtons.find((b) => b.getAttribute('data-move') === dir);
      btn?.classList.toggle('is-pressed', activeDirs.has(dir));
    }
  }

  function dirAtPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    const btn = el?.closest?.('[data-move]');
    return btn ? btn.getAttribute('data-move') : null;
  }

  if (navPad) {
    navPad.addEventListener('pointerdown', (e) => {
      const dir = dirAtPoint(e.clientX, e.clientY);
      if (!dir) return;
      e.preventDefault();
      simState.resting = false;
      padPointerDirs.set(e.pointerId, dir);
      navPad.setPointerCapture?.(e.pointerId);
      syncMoveFromPad();
    });

    navPad.addEventListener('pointermove', (e) => {
      if (!padPointerDirs.has(e.pointerId)) return;
      const dir = dirAtPoint(e.clientX, e.clientY);
      if (dir) {
        padPointerDirs.set(e.pointerId, dir);
        syncMoveFromPad();
      }
    });

    const releasePad = (e) => {
      if (!padPointerDirs.has(e.pointerId)) return;
      padPointerDirs.delete(e.pointerId);
      syncMoveFromPad();
    };
    navPad.addEventListener('pointerup', releasePad);
    navPad.addEventListener('pointercancel', releasePad);
  }

  function bindHoldButton(btn, onChange) {
    if (!btn) return;
    const start = (e) => {
      e.preventDefault();
      btn.classList.add('is-pressed');
      onChange(true);
    };
    const stop = () => {
      btn.classList.remove('is-pressed');
      onChange(false);
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
  }
  bindHoldButton(document.getElementById('cam-rot-left-btn'), (v) => (camRotateInput.left = v));
  bindHoldButton(document.getElementById('cam-rot-right-btn'), (v) => (camRotateInput.right = v));

  bendBtn?.addEventListener('click', () => setCrouching(!simState.crouching));
  dpadSprintBtn?.addEventListener('click', () => setSprint(!simState.sprinting));
  document.getElementById('jump-btn')?.addEventListener('click', triggerJump);
  document.getElementById('rest-btn')?.addEventListener('click', () => {
    simState.resting = true;
    showToast('Royal Breather', 'Resting steadily restores your Energy.', 2200);
  });
  interactBtn?.addEventListener('click', handleInteract);
  document.getElementById('emote-bow-btn')?.addEventListener('click', () => triggerEmote('bow'));
  document.getElementById('emote-wave-btn')?.addEventListener('click', () => triggerEmote('wave'));
  masterGatesBtn?.addEventListener('click', toggleGateShortcut);

  // Topbar Toggles
  function cycleCameraMode() {
    cameraModeIdx = (cameraModeIdx + 1) % cameraModes.length;
    const mode = cameraModes[cameraModeIdx];
    if (cameraModeBtn) cameraModeBtn.textContent = mode.label;
    camState.dist = mode.dist;
    camState.pitch = mode.pitch;
    updateLockedFollowCamera();
  }
  cameraModeBtn?.addEventListener('click', cycleCameraMode);

  markersToggleBtn?.addEventListener('click', () => {
    simState.markersEnabled = !simState.markersEnabled;
    markersToggleBtn.classList.toggle('is-active', simState.markersEnabled);
    markersToggleBtn.textContent = simState.markersEnabled ? 'Markers: On' : 'Markers: Off';
    if (worldMarkersEl) worldMarkersEl.hidden = !simState.markersEnabled;
  });

  function toggleAudio() {
    const next = audio.setEnabled(!audio.isEnabled());
    if (audioToggleBtn) {
      audioToggleBtn.classList.toggle('is-active', next);
      audioToggleBtn.textContent = next ? 'Sound: On' : 'Sound: Off';
    }
  }
  audioToggleBtn?.addEventListener('click', toggleAudio);

  // Keyboard Shortcuts Modal
  document.getElementById('keys-help-btn')?.addEventListener('click', () => {
    if (keysModal) keysModal.hidden = false;
  });
  document.getElementById('close-keys-btn')?.addEventListener('click', () => {
    if (keysModal) keysModal.hidden = true;
  });
  keysModal?.addEventListener('click', (e) => {
    if (e.target === keysModal) keysModal.hidden = true;
  });

  // Fast Travel Estate Atlas
  function teleportToLocation(loc) {
    if (!loc) return;
    if (loc.requires) applyDoorState(loc.requires);
    playerPos.set(...loc.spawn);
    character.group.position.copy(playerPos);
    character.group.rotation.y = loc.facing;
    camState.yaw = loc.facing + Math.PI;
    jumpVelocity = 0;
    airborne = false;
    setCrouching(false, true);
    updateLockedFollowCamera();

    if (!simState.visitedZones.has(loc.id)) {
      simState.visitedZones.add(loc.id);
      simState.poise += 10;
    }
    simState.currentZoneId = loc.id;
    if (locationNameEl) locationNameEl.textContent = loc.name;
    audio.playGateChime();
    showToast(`${loc.index} / ${loc.name}`, loc.subtitle, 2600);
    updateVitalsUI();
    renderMapDirectory();
  }

  function renderMapDirectory() {
    if (!mapDestinationsEl) return;
    mapDestinationsEl.innerHTML = '';
    SIM_LOCATIONS.forEach((loc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isCurrent = simState.currentZoneId === loc.id;
      const visited = simState.visitedZones.has(loc.id);
      const keyHint = idx < 9 ? String(idx + 1) : idx === 9 ? '0' : '-';
      btn.className = `map-dest-btn ${isCurrent ? 'is-current' : ''}`;
      btn.innerHTML = `
        <div>
          <span class="map-dest-index">${loc.index} ${keyHint !== '-' ? `[Key ${keyHint}]` : ''}</span>
          <strong class="map-dest-title">${loc.name}</strong>
          <span class="map-dest-sub">${loc.subtitle}</span>
        </div>
        <span class="map-dest-badge">${isCurrent ? 'Here' : visited ? 'Visited' : 'Travel'}</span>
      `;
      btn.addEventListener('click', () => {
        teleportToLocation(loc);
        if (mapModal) mapModal.hidden = true;
      });
      mapDestinationsEl.appendChild(btn);
    });
  }

  document.getElementById('open-map-btn')?.addEventListener('click', () => {
    renderMapDirectory();
    if (mapModal) mapModal.hidden = false;
  });
  document.getElementById('close-map-btn')?.addEventListener('click', () => {
    if (mapModal) mapModal.hidden = true;
  });
  mapModal?.addEventListener('click', (e) => {
    if (e.target === mapModal) mapModal.hidden = true;
  });

  // ── Full Keyboard-Only Control Handler ───────────────────────────────────
  const handleKeyDown = (event) => {
    const k = event.key.toLowerCase();
    const hasCtrl = event.ctrlKey || event.metaKey;

    // Prevent browser default shortcuts when playing with Ctrl combos
    if (hasCtrl && ['g', 's', 'm', 'r', 'l', 'k', 'h', 'b', 'v', 'd'].includes(k)) {
      event.preventDefault();
    }

    // If a puzzle modal is open, let puzzle controller handle 1-6 / Enter / Esc
    if (puzzles.isOpen()) {
      return;
    }

    // If Discovery Modal is open, Enter/Space/Esc closes it cleanly
    if (challengeModal && !challengeModal.hidden) {
      if (['escape', 'enter', ' '].includes(k)) {
        event.preventDefault();
        challengeModal.hidden = true;
      }
      return;
    }

    // If Keys Help modal is open
    if (keysModal && !keysModal.hidden) {
      if (['escape', 'enter', '?'].includes(k) || event.key === 'F1') {
        event.preventDefault();
        keysModal.hidden = true;
      }
      return;
    }

    // If Estate Map modal is open, allow 1-9, 0 fast travel and Esc/M to close
    if (mapModal && !mapModal.hidden) {
      if (k === 'escape' || k === 'm') {
        event.preventDefault();
        mapModal.hidden = true;
        return;
      }
      if (/^[0-9]$/.test(k)) {
        event.preventDefault();
        const idx = k === '0' ? 9 : Number(k) - 1;
        if (SIM_LOCATIONS[idx]) {
          teleportToLocation(SIM_LOCATIONS[idx]);
          mapModal.hidden = true;
        }
        return;
      }
    }

    // Ctrl + G: Open / Close Nearest Gate (or all gates)
    if (hasCtrl && k === 'g') {
      toggleGateShortcut();
      return;
    }
    if (hasCtrl && k === 's') {
      toggleAudio();
      return;
    }
    if (hasCtrl && k === 'l') {
      const activeBtn = document.querySelector('.seg-btn.is-active');
      const cur = activeBtn?.getAttribute('data-mood') || 'twilight';
      const next = MOOD_ORDER[(MOOD_ORDER.indexOf(cur) + 1) % MOOD_ORDER.length];
      setMood(next);
      showToast('Atmosphere', `Switched lighting to ${next}.`, 1800);
      return;
    }
    if (hasCtrl && k === 'k') {
      cycleCameraMode();
      return;
    }
    if (hasCtrl && k === 'h') {
      toggleChallengesBtn?.click();
      return;
    }
    if (hasCtrl && k === 'b') {
      triggerEmote('bow');
      return;
    }
    if (hasCtrl && k === 'v') {
      triggerEmote('wave');
      return;
    }
    if (hasCtrl && k === 'r') {
      simState.resting = true;
      showToast('Royal Breather', 'Resting steadily restores your Energy.', 2000);
      return;
    }
    if (hasCtrl && k === 'm') {
      renderMapDirectory();
      if (mapModal) mapModal.hidden = false;
      return;
    }
    if (hasCtrl && event.key === 'ArrowLeft') {
      event.preventDefault();
      camRotateInput.left = true;
      return;
    }
    if (hasCtrl && event.key === 'ArrowRight') {
      event.preventDefault();
      camRotateInput.right = true;
      return;
    }

    if (event.repeat && ['e', 'b', 'v', 'k', 'm', 'x', 'h', 'l', 'enter'].includes(k)) {
      return;
    }

    switch (k) {
      case 'w':
      case 'arrowup':
        keyboardMove.forward = true;
        simState.resting = false;
        syncMoveFromPad();
        break;
      case 's':
      case 'arrowdown':
        keyboardMove.backward = true;
        simState.resting = false;
        syncMoveFromPad();
        break;
      case 'a':
      case 'arrowleft':
        keyboardMove.left = true;
        simState.resting = false;
        syncMoveFromPad();
        break;
      case 'd':
      case 'arrowright':
        keyboardMove.right = true;
        simState.resting = false;
        syncMoveFromPad();
        break;
      case 'q':
        camRotateInput.left = true;
        break;
      case 'u':
      case 't':
        camRotateInput.right = true;
        break;
      case 'shift':
        setSprint(true);
        break;
      case ' ':
        event.preventDefault();
        triggerJump();
        break;
      case 'x':
        setCrouching(!simState.crouching);
        break;
      case 'e':
      case 'enter':
        event.preventDefault();
        handleInteract();
        break;
      case 'b':
        triggerEmote('bow');
        break;
      case 'v':
        triggerEmote('wave');
        break;
      case 'r':
        simState.resting = true;
        showToast('Royal Breather', 'Resting steadily restores your Energy.', 2000);
        break;
      case 'k':
      case 'c':
        cycleCameraMode();
        break;
      case 'l': {
        const activeBtn = document.querySelector('.seg-btn.is-active');
        const cur = activeBtn?.getAttribute('data-mood') || 'twilight';
        const next = MOOD_ORDER[(MOOD_ORDER.indexOf(cur) + 1) % MOOD_ORDER.length];
        setMood(next);
        showToast('Atmosphere', `Switched lighting to ${next}.`, 1800);
        break;
      }
      case 'h':
        toggleChallengesBtn?.click();
        break;
      case 'm':
        if (mapModal) {
          renderMapDirectory();
          mapModal.hidden = false;
        }
        break;
      case '?':
      case 'f1':
        event.preventDefault();
        if (keysModal) keysModal.hidden = false;
        break;
    }
  };

  const handleKeyUp = (event) => {
    const k = event.key.toLowerCase();
    switch (k) {
      case 'w':
      case 'arrowup':
        keyboardMove.forward = false;
        syncMoveFromPad();
        break;
      case 's':
      case 'arrowdown':
        keyboardMove.backward = false;
        syncMoveFromPad();
        break;
      case 'a':
      case 'arrowleft':
        keyboardMove.left = false;
        camRotateInput.left = false;
        syncMoveFromPad();
        break;
      case 'd':
      case 'arrowright':
        keyboardMove.right = false;
        camRotateInput.right = false;
        syncMoveFromPad();
        break;
      case 'q':
        camRotateInput.left = false;
        break;
      case 'u':
      case 't':
        camRotateInput.right = false;
        break;
      case 'shift':
        setSprint(false);
        break;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  const miniMap = createEstateMiniMap(miniMapCanvas);
  updateVitalsUI();
  syncMasterGatesButton();
  showToast(
    profile.role === 'princess' ? 'Welcome, Princess' : 'Welcome, Prince',
    'Walk with WASD/Pad, press E to solve challenges, Ctrl+G for gates, or X to bend under wooden gates.',
    5000
  );

  // Frame Loop State
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const desiredMove = new THREE.Vector3();
  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();

  let velX = 0;
  let velZ = 0;
  let frameId = 0;
  let stepAudioTimer = 0;
  let uiSyncTimer = 0;

  function animate() {
    frameId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // 1. Optional Look L / Look R rotation
    if (camRotateInput.left) camState.yaw += 2.1 * delta;
    if (camRotateInput.right) camState.yaw -= 2.1 * delta;

    // 2. Smooth velocity-ramped movement relative to camera yaw
    const inForward = (moveInput.forward ? 1 : 0) - (moveInput.backward ? 1 : 0);
    const inRight = (moveInput.right ? 1 : 0) - (moveInput.left ? 1 : 0);

    camForward.set(-Math.sin(camState.yaw), 0, -Math.cos(camState.yaw));
    camRight.set(Math.cos(camState.yaw), 0, -Math.sin(camState.yaw));

    desiredMove.set(0, 0, 0);
    desiredMove.addScaledVector(camForward, inForward);
    desiredMove.addScaledVector(camRight, inRight);

    if (simState.sprinting && simState.energy <= 1) {
      setSprint(false);
    }
    const maxSpeed = simState.crouching ? 2.9 : simState.sprinting ? 8.2 : 4.7;

    if (desiredMove.lengthSq() > 0.0001) {
      desiredMove.normalize();
      const accel = Math.min(1, delta * 14);
      velX = THREE.MathUtils.lerp(velX, desiredMove.x * maxSpeed, accel);
      velZ = THREE.MathUtils.lerp(velZ, desiredMove.z * maxSpeed, accel);
    } else {
      const decel = Math.min(1, delta * 18);
      velX = THREE.MathUtils.lerp(velX, 0, decel);
      velZ = THREE.MathUtils.lerp(velZ, 0, decel);
    }

    const currentSpeed = Math.hypot(velX, velZ);

    if (currentSpeed > 0.08) {
      const stepX = velX * delta;
      const stepZ = velZ * delta;

      const tryBoth = evaluateWalkable(
        playerPos.x + stepX,
        playerPos.z + stepZ,
        playerPos.y,
        doorState,
        simState.crouching
      );
      if (tryBoth.walkable) {
        playerPos.x += stepX;
        playerPos.z += stepZ;
      } else {
        const tryX = evaluateWalkable(
          playerPos.x + stepX,
          playerPos.z,
          playerPos.y,
          doorState,
          simState.crouching
        );
        if (tryX.walkable) {
          playerPos.x += stepX;
        } else {
          const tryZ = evaluateWalkable(
            playerPos.x,
            playerPos.z + stepZ,
            playerPos.y,
            doorState,
            simState.crouching
          );
          if (tryZ.walkable) {
            playerPos.z += stepZ;
          }
        }
      }

      if (desiredMove.lengthSq() > 0.0001) {
        const targetYaw = Math.atan2(desiredMove.x, desiredMove.z);
        let diff = targetYaw - character.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        character.group.rotation.y += diff * Math.min(1, delta * 14);
      }

      stepAudioTimer -= delta;
      if (!airborne && stepAudioTimer <= 0) {
        audio.playStep();
        stepAudioTimer = simState.sprinting ? 0.28 : 0.42;
      }

      if (simState.sprinting) {
        simState.energy = Math.max(0, simState.energy - delta * 4.2);
      }
    } else {
      const regenRate = simState.resting ? 15 : 2.8;
      simState.energy = Math.min(100, simState.energy + delta * regenRate);
    }

    // Auto-stand up cleanly after bending through the Secret Garden Wooden Gate
    const inWoodenGateZone =
      playerPos.x >= -38.8 &&
      playerPos.x <= -34.8 &&
      playerPos.z >= 0.0 &&
      playerPos.z <= 1.85;
    if (simState.crouching && inWoodenGateZone) {
      simState.wasInWoodenGate = true;
    } else if (simState.wasInWoodenGate && !inWoodenGateZone) {
      simState.wasInWoodenGate = false;
      if (simState.crouching) {
        setCrouching(false, true);
        showToast('Secret Garden Gate Passed', 'Stood upright cleanly after passing the wooden gate.', 2200);
      }
    }

    // 3. Exact Terrain Height & Jump Physics
    const groundInfo = evaluateWalkable(
      playerPos.x,
      playerPos.z,
      playerPos.y,
      doorState,
      simState.crouching
    );
    const groundY = groundInfo.walkable ? groundInfo.y : playerPos.y;

    if (airborne) {
      playerPos.y += jumpVelocity * delta;
      jumpVelocity -= 15.5 * delta;
      if (playerPos.y <= groundY) {
        playerPos.y = groundY;
        jumpVelocity = 0;
        airborne = false;
      }
    } else {
      playerPos.y = groundY;
    }

    character.group.position.copy(playerPos);
    character.update(delta, elapsed, {
      speed: currentSpeed,
      sprinting: simState.sprinting,
      airborne,
      crouching: simState.crouching
    });

    // 4. Rigid 1:1 Camera Follow (0 cm drift)
    updateLockedFollowCamera();

    // 5. Only render Ornate Mirror Reflector when inside/near the Library for maximum FPS
    const nearLibraryMirror = playerPos.x < -17.5 && playerPos.z > -15.0 && playerPos.z < 0.0;
    chateau.setMirrorEnabled(nearLibraryMirror);

    // 6. Animate 3D Challenge Beacons
    for (const [, beacon] of challengeBeacons) {
      if (!beacon.holder.visible) continue;
      beacon.gem.rotation.y = elapsed * 1.9;
      beacon.gem.position.y = 1.65 + Math.sin(elapsed * 2.8) * 0.14;
      beacon.haloMat.opacity = 0.35 + 0.25 * Math.sin(elapsed * 3.2);
    }

    // 7. Wing Discovery & Context Interactable
    if (groundInfo.walkable && groundInfo.zoneId !== 'blocked' && groundInfo.zoneId !== simState.currentZoneId) {
      simState.currentZoneId = groundInfo.zoneId;
      const locMeta = SIM_LOCATIONS.find((l) => l.id === groundInfo.zoneId);
      if (locMeta && locationNameEl) locationNameEl.textContent = locMeta.name;
      if (locMeta && !simState.visitedZones.has(locMeta.id)) {
        simState.visitedZones.add(locMeta.id);
        simState.poise += 10;
        audio.playEmoteChord();
        showToast(`Discovered · ${locMeta.name}`, `${locMeta.subtitle} (+10 Royal Poise)`, 2800);
        updateVitalsUI();
      }
    }

    const nearest = findNearestInteractable(playerPos.x, playerPos.y, playerPos.z);
    if (interactBtn && interactLabelEl) {
      if (nearest) {
        interactBtn.disabled = false;
        if (nearest.type === 'door') {
          interactLabelEl.textContent = doorState[nearest.doorKey] ? nearest.labelClose : nearest.labelOpen;
        } else if (nearest.type === 'challenge') {
          interactLabelEl.textContent = simState.completedChallenges.has(nearest.challengeId)
            ? nearest.doneLabel
            : nearest.label;
        } else {
          interactLabelEl.textContent = nearest.label;
        }
      } else {
        interactBtn.disabled = true;
        const next = getNextChallenge();
        interactLabelEl.textContent = next
          ? `Next: ${next.shortTitle} (${Math.round(Math.hypot(playerPos.x - next.pos[0], playerPos.z - next.pos[2]))}m)`
          : 'Walk near doors, hearth, or landmarks to interact';
      }
    }

    // 8. Refresh Energy bar, Gate button & Live Corner Mini-Map
    uiSyncTimer += delta;
    if (uiSyncTimer >= 0.16) {
      uiSyncTimer = 0;
      const energyPct = Math.round(THREE.MathUtils.clamp(simState.energy, 0, 100));
      if (energyValueEl) energyValueEl.textContent = `${energyPct}%`;
      if (energyBarEl) energyBarEl.style.width = `${energyPct}%`;
      syncMasterGatesButton();
    }

    const nextCh = getNextChallenge();
    miniMap.update({
      playerPos,
      playerYaw: character.group.rotation.y,
      challenges: ROYAL_CHALLENGES,
      completedChallenges: simState.completedChallenges,
      nextChallengeId: nextCh?.id || null,
      elapsed
    });

    // 9. Projected 3D World Markers
    if (simState.markersEnabled && worldMarkersEl) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const m of markerItems) {
        if (m.item.challengeId && simState.completedChallenges.has(m.item.challengeId)) {
          m.btn.style.display = 'none';
          continue;
        }
        const dist = playerPos.distanceTo(m.worldPos);
        if (dist > 46 || dist < 2.2) {
          m.btn.style.display = 'none';
          continue;
        }
        projVec.copy(m.worldPos).project(camera);
        const inFront = projVec.z >= -1 && projVec.z <= 1;
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        if (!inFront || sx < 36 || sx > w - 36 || sy < 68 || sy > h - 140) {
          m.btn.style.display = 'none';
        } else {
          m.btn.style.display = 'inline-flex';
          m.btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        }
      }
    }

    // 10. Animate Château World
    chateau.update(elapsed);
    grounds.update(elapsed);
    lightingRig.update(elapsed);
    particles.update(elapsed, lightingRig.getCurrentMood() !== 'daylight');

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    character.dispose();
    particles.dispose();
    lightingRig.dispose();
    materials.dispose();
    disposeRenderer();
  });
}

initGame();
