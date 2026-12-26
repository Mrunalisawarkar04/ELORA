import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

/**
 * Connected architectural navigation graph across the ÉLORIA estate.
 * Every interior, courtyard, gatehouse, garden, balcony, and lakeside route passes
 * only through open portals, doorways, archways, paths, and staircases.
 */
export const ROUTE_NODES = {
  aerial: {
    label: 'Aerial Citadel',
    position: [-48, 36, 48],
    target: [-6, 2, -8]
  },
  sky_courtyard: {
    label: 'Courtyard Overlook',
    position: [-2, 24, 10],
    target: [-2, 4, -8]
  },
  facade: {
    label: 'West Wing and Turrets',
    position: [-24, 11.5, 36],
    target: [-6, 8.0, 4]
  },
  approach: {
    label: 'The Grand Entrance',
    position: [0, 4.4, 34],
    target: [0, 6.2, 11.2]
  },
  bridge_entry: {
    label: 'Drawbridge Crossing',
    position: [0, 2.4, 19.2],
    target: [0, 3.2, 11.2]
  },
  gatehouse_tunnel: {
    label: 'Gatehouse Archway',
    position: [0, 2.3, 11.2],
    target: [-1.5, 2.4, -2.2]
  },
  courtyard_south: {
    label: 'Courtyard Entry',
    position: [0, 2.8, 5.4],
    target: [-1.5, 2.6, -2.2]
  },
  courtyard: {
    label: 'The Inner Courtyard',
    position: [5.4, 4.6, 2.4],
    target: [-2.0, 3.8, -10.5]
  },
  courtyard_north_hub: {
    label: 'Palace Threshold Approach',
    position: [-1.5, 2.6, -8.5],
    target: [-1.5, 3.2, -17.4]
  },
  palace_threshold: {
    label: 'Grand Palace Portal',
    position: [-1.5, 2.6, -12.6],
    target: [-1.5, 4.2, -17.4]
  },
  grandHall: {
    label: 'The Grand Hall',
    position: [-1.5, 2.9, -15.4],
    target: [-1.5, 4.4, -19.2]
  },
  staircase: {
    label: 'The Ceremonial Staircase',
    position: [1.6, 3.1, -17.4],
    target: [9.8, 4.2, -17.4]
  },
  library: {
    label: 'Library, Stained Glass and Mirror',
    position: [-6.8, 2.7, -17.4],
    target: [-15.8, 2.8, -17.4]
  },
  rear_door_threshold: {
    label: 'Garden French Doors',
    position: [-1.5, 2.6, -31.2],
    target: [-1.5, 2.0, -40.5]
  },
  garden_stairs_foot: {
    label: 'Garden Terrace Steps',
    position: [-1.5, 2.8, -29.5],
    target: [-1.5, 4.0, -18.0]
  },
  gardenFacade: {
    label: 'Twilight Reflecting Pool',
    position: [-1.5, 8.2, -69.0],
    target: [-1.5, 6.0, -32.0]
  },
  courtyard_west_hub: {
    label: 'West Cloister Promenade',
    position: [-9.8, 2.6, -2.4],
    target: [-16.8, 2.5, -4.5]
  },
  cloister_garden_arch: {
    label: 'Garden Cloister Archway',
    position: [-16.8, 2.4, -6.5],
    target: [-29.8, 1.8, -6.5]
  },
  garden_gate_threshold: {
    label: 'Wrought-Iron Rose Gate',
    position: [-22.6, 2.2, -6.5],
    target: [-29.8, 1.8, -6.5]
  },
  secretGarden: {
    label: 'The Secret Garden',
    position: [-27.2, 2.3, -5.8],
    target: [-32.5, 1.4, -7.2]
  },
  cloister_balcony_arch: {
    label: 'Balcony Cloister Arch',
    position: [-16.8, 2.4, 1.5],
    target: [-21.4, 5.8, 1.5]
  },
  balcony_stair_mid: {
    label: 'Balcony Stone Stair',
    position: [-19.4, 4.8, 1.5],
    target: [-26.0, 2.5, -2.0]
  },
  balcony: {
    label: 'Balcony Overlook',
    position: [-23.6, 7.2, 1.5],
    target: [-56.0, -5.5, -6.0]
  },
  terrace_west_path: {
    label: 'West Cliff Walkway',
    position: [-24.5, 2.2, 4.2],
    target: [-36.0, 1.0, 4.2]
  },
  west_cliff_stairhead: {
    label: 'Cliff Stairway Head',
    position: [-34.8, 2.4, 4.2],
    target: [-46.5, -5.2, 1.5]
  },
  west_cliff_landing: {
    label: 'Mid-Cliff Overlook',
    position: [-42.2, -1.5, 5.8],
    target: [-50.5, -6.8, 0.5]
  },
  waterside: {
    label: 'Lake and Mountain Shore',
    position: [-45.5, -4.6, 2.4],
    target: [-70.0, -6.2, -12.0]
  }
};

export const CAMERA_PRESETS = ROUTE_NODES;

const ROUTE_EDGES = {
  aerial: ['facade', 'approach', 'sky_courtyard', 'gardenFacade', 'waterside'],
  sky_courtyard: ['aerial', 'courtyard'],
  facade: ['aerial', 'approach'],
  approach: ['aerial', 'facade', 'bridge_entry'],
  bridge_entry: ['approach', 'gatehouse_tunnel'],
  gatehouse_tunnel: ['bridge_entry', 'courtyard_south'],
  courtyard_south: ['gatehouse_tunnel', 'courtyard'],
  courtyard: ['courtyard_south', 'courtyard_north_hub', 'courtyard_west_hub', 'sky_courtyard'],
  courtyard_north_hub: ['courtyard', 'palace_threshold'],
  palace_threshold: ['courtyard_north_hub', 'grandHall'],
  grandHall: ['palace_threshold', 'staircase', 'library', 'rear_door_threshold'],
  staircase: ['grandHall'],
  library: ['grandHall'],
  rear_door_threshold: ['grandHall', 'garden_stairs_foot'],
  garden_stairs_foot: ['rear_door_threshold', 'gardenFacade'],
  gardenFacade: ['garden_stairs_foot', 'aerial'],
  courtyard_west_hub: ['courtyard', 'cloister_garden_arch', 'cloister_balcony_arch'],
  cloister_garden_arch: ['courtyard_west_hub', 'garden_gate_threshold'],
  garden_gate_threshold: ['cloister_garden_arch', 'secretGarden'],
  secretGarden: ['garden_gate_threshold'],
  cloister_balcony_arch: ['courtyard_west_hub', 'balcony_stair_mid', 'terrace_west_path'],
  balcony_stair_mid: ['cloister_balcony_arch', 'balcony'],
  balcony: ['balcony_stair_mid'],
  terrace_west_path: ['cloister_balcony_arch', 'west_cliff_stairhead'],
  west_cliff_stairhead: ['terrace_west_path', 'west_cliff_landing'],
  west_cliff_landing: ['west_cliff_stairhead', 'waterside'],
  waterside: ['west_cliff_landing', 'aerial']
};

function findNodeRoute(fromId, toId) {
  if (!ROUTE_NODES[toId]) return [];
  if (!fromId || !ROUTE_NODES[fromId] || fromId === toId) {
    return [toId];
  }

  const queue = [[fromId]];
  const visited = new Set([fromId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const tail = path[path.length - 1];
    if (tail === toId) return path;

    const neighbors = ROUTE_EDGES[tail] || [];
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }

  return [toId];
}

/**
 * Creates a hybrid camera controller combining user OrbitControls with collision-free
 * architectural waypoint routing across gates, doorways, archways, and staircases.
 */
export function createHybridCamera(container) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.25, 500);
  const initial = ROUTE_NODES.aerial;
  camera.position.set(...initial.position);

  const controlsTarget = new THREE.Vector3(...initial.target);
  let currentZoneId = 'aerial';
  let controls = null;
  let activeTween = null;
  let userInteracting = false;
  let idleBlendFactor = 1;

  function attachControls(domElement) {
    controls = new OrbitControls(camera, domElement);
    controls.target.copy(controlsTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 1.8;
    controls.maxDistance = 165;
    controls.rotateSpeed = 0.65;
    controls.panSpeed = 0.6;
    controls.zoomSpeed = 0.85;

    controls.addEventListener('start', () => {
      userInteracting = true;
      idleBlendFactor = 0;
      if (activeTween) {
        activeTween.kill();
        activeTween = null;
      }
    });

    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    controls.update();
    return controls;
  }

  function flyToPreset(targetId, callbacks = {}) {
    const { onWaypoint, onComplete } =
      typeof callbacks === 'function' ? { onComplete: callbacks } : callbacks;

    const dest = ROUTE_NODES[targetId];
    if (!dest) return;

    if (activeTween) {
      activeTween.kill();
      activeTween = null;
    }

    const nodeRoute = findNodeRoute(currentZoneId, targetId);
    const posPoints = [camera.position.clone()];
    const targetPoints = [controls ? controls.target.clone() : controlsTarget.clone()];

    for (const nodeId of nodeRoute) {
      const node = ROUTE_NODES[nodeId];
      if (!node) continue;
      const nextPos = new THREE.Vector3(...node.position);
      if (posPoints[posPoints.length - 1].distanceTo(nextPos) > 0.35) {
        posPoints.push(nextPos);
        targetPoints.push(new THREE.Vector3(...node.target));
      }
    }

    if (posPoints.length < 2) {
      camera.position.set(...dest.position);
      controlsTarget.set(...dest.target);
      if (controls) {
        controls.target.copy(controlsTarget);
        controls.update();
      }
      currentZoneId = targetId;
      if (onComplete) onComplete(dest, nodeRoute);
      return;
    }

    const posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'catmullrom', 0.35);
    const targetCurve = new THREE.CatmullRomCurve3(targetPoints, false, 'catmullrom', 0.35);
    const duration = Math.min(4.8, Math.max(1.8, nodeRoute.length * 0.65));

    const notifiedWaypoints = new Set();
    const state = { progress: 0 };

    activeTween = gsap.to(state, {
      progress: 1,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = posCurve.getPoint(state.progress);
        const t = targetCurve.getPoint(state.progress);
        camera.position.copy(p);
        controlsTarget.copy(t);
        if (controls) {
          controls.target.copy(controlsTarget);
        }

        if (onWaypoint) {
          const stepIndex = Math.min(
            nodeRoute.length - 1,
            Math.floor(state.progress * nodeRoute.length)
          );
          const waypointId = nodeRoute[stepIndex];
          if (waypointId && !notifiedWaypoints.has(waypointId)) {
            notifiedWaypoints.add(waypointId);
            onWaypoint(waypointId);
          }
        }
      },
      onComplete: () => {
        activeTween = null;
        currentZoneId = targetId;
        if (onComplete) onComplete(dest, nodeRoute);
      }
    });

    return nodeRoute;
  }

  function update(delta, elapsed, enableGentleDrift = true) {
    if (!controls) return;

    if (enableGentleDrift && !userInteracting && !activeTween) {
      idleBlendFactor = Math.min(1, idleBlendFactor + delta * 0.2);
      const driftOffset = Math.sin(elapsed * 0.16) * 0.004 * idleBlendFactor;
      camera.position.x += driftOffset;
    }

    controls.update();
  }

  function dispose() {
    if (activeTween) {
      activeTween.kill();
    }
    if (controls) {
      controls.dispose();
    }
  }

  return {
    camera,
    attachControls,
    flyToPreset,
    getCurrentZoneId: () => currentZoneId,
    update,
    dispose
  };
}
