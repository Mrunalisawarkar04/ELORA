
import * as THREE from 'three';

const container = document.getElementById('eloria-3d');

if (!container) {
  throw new Error('3D container #eloria-3d was not found.');
}

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b8c4c0');
scene.fog = new THREE.Fog('#b8c4c0', 35, 100);

// Camera
const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  200
);

camera.position.set(18, 13, 25);
camera.lookAt(0, 5, 0);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

container.appendChild(renderer.domElement);

// Lighting
const ambient = new THREE.HemisphereLight('#e5eee8', '#626052', 2);
scene.add(ambient);

const sunlight = new THREE.DirectionalLight('#fff0d2', 3);
sunlight.position.set(-15, 25, 12);
sunlight.castShadow = true;
scene.add(sunlight);

// Materials
const stone = new THREE.MeshStandardMaterial({
  color: '#c7bba4',
  roughness: 0.88
});

const roofMaterial = new THREE.MeshStandardMaterial({
  color: '#35463e',
  roughness: 0.8
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: '#35413e',
  roughness: 0.9
});

const groundMaterial = new THREE.MeshStandardMaterial({
  color: '#53634d',
  roughness: 1
});

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(150, 150),
  groundMaterial
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;
ground.receiveShadow = true;
scene.add(ground);

// Castle building helper
function createBuilding(x, z, width, height, depth) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    stone
  );

  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  return building;
}

// Tower helper
function createTower(x, z, height, radius) {
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.15, height, 12),
    stone
  );

  tower.position.set(x, height / 2, z);
  tower.castShadow = true;
  tower.receiveShadow = true;
  scene.add(tower);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.35, height * 0.45, 12),
    roofMaterial
  );

  roof.position.set(x, height + height * 0.225, z);
  roof.castShadow = true;
  scene.add(roof);

  // Tower roof finial
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({ color: '#c6a56a', metalness: 0.7 })
  );

  finial.position.set(x, height + height * 0.45, z);
  scene.add(finial);
}

// Main château
createBuilding(0, 0, 12, 10, 9);

// Side wings
createBuilding(-9, 1, 7, 6, 8);
createBuilding(9, 1, 7, 6, 8);

// Central towers
createTower(-5.5, -3.8, 15, 1.7);
createTower(5.5, -3.8, 15, 1.7);

// Outer towers
createTower(-12.5, -3, 10, 1.4);
createTower(12.5, -3, 10, 1.4);

// Rear towers
createTower(-5.5, 4.5, 11, 1.3);
createTower(5.5, 4.5, 11, 1.3);

// Decorative entrance
const entrance = new THREE.Mesh(
  new THREE.BoxGeometry(2.8, 4.2, 0.4),
  darkMaterial
);

entrance.position.set(0, 2.1, -4.65);
scene.add(entrance);

// Main doorway arch suggestion
const arch = new THREE.Mesh(
  new THREE.TorusGeometry(1.4, 0.25, 12, 32, Math.PI),
  stone
);

arch.position.set(0, 4.2, -4.85);
scene.add(arch);

// Courtyard pathway
const path = new THREE.Mesh(
  new THREE.BoxGeometry(5, 0.12, 18),
  new THREE.MeshStandardMaterial({ color: '#b8aa91' })
);

path.position.set(0, 0.02, -15);
scene.add(path);

// Animation loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  // Gentle cinematic camera movement
  camera.position.x = 18 + Math.sin(time * 0.12) * 1.2;
  camera.lookAt(0, 5, 0);

  renderer.render(scene, camera);
}

animate();

// Responsive resizing
window.addEventListener('resize', () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});
