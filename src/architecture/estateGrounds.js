import * as THREE from 'three';
import gsap from 'gsap';

function enableShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function createEstateTree(materials, scale = 1, variant = 0) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.34 * scale, 2.7 * scale, 8),
    materials.darkOak
  );
  trunk.position.y = 1.35 * scale;
  tree.add(trunk);

  const foliageMat = variant % 2 === 0 ? materials.foliageDark : materials.foliageSage;
  const crownOffsets = [
    [0, 3.6, 0, 1.7],
    [-0.95, 3.05, 0.5, 1.2],
    [0.95, 3.1, -0.45, 1.25],
    [0.15, 4.8, 0.1, 1.15]
  ];

  for (const [cx, cy, cz, r] of crownOffsets) {
    const cluster = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * scale, 1),
      foliageMat
    );
    cluster.position.set(cx * scale, cy * scale, cz * scale);
    tree.add(cluster);
  }

  return tree;
}

/**
 * Builds the Secret Walled Garden at X in [-36.5, -23.0], Z in [-14.0, +1.0]
 * with a real hinged wrought-iron archway gate facing east toward the courtyard path!
 */
function createSecretGarden(materials) {
  const garden = new THREE.Group();
  // Local origin at (-29.8, 0, -6.5); east gate sits at local x = +6.8 (world x = -23.0, z = -6.5)

  const lawnPatch = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.24, 15.0),
    materials.lawn
  );
  lawnPatch.position.y = -0.04;
  garden.add(lawnPatch);

  // Mossed stone perimeter walls (low on west cliff edge so lake remains visible!)
  const northWall = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 3.1, 0.52),
    materials.weatheredStone
  );
  northWall.position.set(0, 1.55, -7.5);
  garden.add(northWall);

  const lakeGateWidth = 4;
  const southWallSpan = (13.6 - lakeGateWidth) * 0.5;
  for (const side of [-1, 1]) {
    const southWall = new THREE.Mesh(
      new THREE.BoxGeometry(southWallSpan, 2.8, 0.52),
      materials.weatheredStone
    );
    southWall.position.set(side * (lakeGateWidth * 0.5 + southWallSpan * 0.5), 1.4, 7.5);
    garden.add(southWall);
  }

  const lakeGateLintel = new THREE.Mesh(
    new THREE.BoxGeometry(lakeGateWidth, 0.8, 0.52),
    materials.weatheredStone
  );
  lakeGateLintel.position.set(0, 2.4, 7.5);
  garden.add(lakeGateLintel);

  const lakeGatePivot = new THREE.Group();
  lakeGatePivot.position.set(-1.8, 0.1, 7.5);
  for (const y of [0.2, 1.05, 1.9]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.14, 0.14),
      materials.darkOak
    );
    rail.position.set(1.8, y, 0);
    lakeGatePivot.add(rail);
  }
  for (let picket = 0; picket < 8; picket += 1) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 1.7, 0.12),
      materials.darkOak
    );
    slat.position.set(0.25 + picket * 0.45, 1.05, 0);
    lakeGatePivot.add(slat);
  }
  garden.add(lakeGatePivot);

  // Low carved balustrade along the west cliff overlooking the Alpine Lake
  const westBalustradeTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.2, 15.0),
    materials.carvedStone
  );
  westBalustradeTop.position.set(-6.7, 1.15, 0);
  garden.add(westBalustradeTop);
  for (let b = -6; b <= 6; b++) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.95, 8),
      materials.carvedStone
    );
    post.position.set(-6.7, 0.58, b * 1.12);
    garden.add(post);
  }

  // East entry wall with open stone archway at local z = 0 (world z = -6.5)
  for (const wz of [-4.9, 4.9]) {
    const wallSeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 3.1, 5.2),
      materials.weatheredStone
    );
    wallSeg.position.set(6.8, 1.55, wz);
    garden.add(wallSeg);
  }

  const gateArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.22, 8, 20, Math.PI),
    materials.carvedStone
  );
  gateArch.rotation.y = Math.PI / 2;
  gateArch.position.set(6.8, 3.05, 0);
  garden.add(gateArch);

  // Animated Hinged Wrought-Iron Garden Gate (pivots inward from north pier)
  const gardenGatePivot = new THREE.Group();
  gardenGatePivot.position.set(6.8, 0.1, -1.65);
  const ironDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.9, 3.2),
    materials.wroughtIron
  );
  ironDoor.position.set(0, 1.45, 1.6);
  gardenGatePivot.add(ironDoor);
  for (let bar = 0; bar < 6; bar++) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 2.9, 6),
      materials.champagneGold
    );
    rail.position.set(0, 1.45, 0.35 + bar * 0.5);
    gardenGatePivot.add(rail);
  }
  garden.add(gardenGatePivot);

  // Flagstone path running east-west from courtyard gate to central birdbath & overlook
  for (let i = 0; i < 8; i++) {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.9, 0.14, 7),
      materials.carvedStone
    );
    stone.position.set(6.2 - i * 1.6, 0.08, Math.sin(i * 0.5) * 0.45);
    stone.rotation.y = i * 0.7;
    garden.add(stone);
  }

  // Central carved stone birdbath
  const bathPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.35, 1.2, 12),
    materials.carvedStone
  );
  bathPedestal.position.set(-0.5, 0.65, 0);
  garden.add(bathPedestal);

  const bathBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.3, 0.25, 18),
    materials.carvedStone
  );
  bathBowl.position.set(-0.5, 1.32, 0);
  garden.add(bathBowl);

  // Rose bushes & lavender borders
  const flowerOffsets = [
    [3.8, -3.2], [1.2, -3.6], [-2.2, -3.4], [-4.5, -4.4],
    [3.6, 3.4], [1.0, 3.8], [-2.4, 3.5], [-4.6, 4.2]
  ];
  for (let i = 0; i < flowerOffsets.length; i++) {
    const [fx, fz] = flowerOffsets[i];
    const shrub = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.0, 1),
      i % 2 === 0 ? materials.foliageSage : materials.lavender
    );
    shrub.position.set(fx, 0.7, fz);
    garden.add(shrub);

    for (let b = 0; b < 3; b++) {
      const blossom = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        (i + b) % 2 === 0 ? materials.blossomRose : materials.blossomBlush
      );
      blossom.position.set(
        fx + (b - 1) * 0.38,
        1.12 + (b % 2) * 0.3,
        fz + (b % 2 ? 0.28 : -0.28)
      );
      garden.add(blossom);
    }
  }

  // 3 Rare Botanical Blooms inside Secret Garden (Rose, Lavender, White Camellia)
  const bloomSpecs = [
    { pos: [-4.2, 0.55, -4.6], color: materials.blossomRose },
    { pos: [4.2, 0.55, -4.8], color: materials.lavender },
    { pos: [-4.4, 0.55, 4.4], color: materials.blossomBlush }
  ];
  for (const spec of bloomSpecs) {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 0.45, 8),
      materials.carvedStone
    );
    ped.position.set(spec.pos[0], 0.22, spec.pos[2]);
    ped.userData.noShadow = true;
    garden.add(ped);

    const flower = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 0),
      spec.color
    );
    flower.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    flower.userData.noShadow = true;
    garden.add(flower);
  }

  const gardenTree = createEstateTree(materials, 0.95, 1);
  gardenTree.position.set(-4.2, 0, -5.2);
  garden.add(gardenTree);

  return { group: garden, gardenGatePivot, lakeGatePivot };
}

/**
 * Builds the Balcony Overlook projecting west over the cliff edge toward the Alpine Lake,
 * connected from the West Courtyard Balcony Archway (x = -16.8, z = +1.5) via an exterior stair!
 */
function createBalconyOverlook(materials) {
  const balcony = new THREE.Group();

  // Exterior stone stair climbing from West Wing Balcony Arch (x = -18.0, y = 0, z = +1.5) up to y = 5.4
  for (let s = 0; s < 14; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.38, 2.2),
      materials.carvedStone
    );
    step.position.set(3.2 - s * 0.26, -5.2 + s * 0.38, 0);
    balcony.add(step);
  }

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.5, 8.8),
    materials.carvedStone
  );
  slab.position.x = -2;
  balcony.add(slab);

  const railTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.18, 8.8),
    materials.carvedStone
  );
  railTop.position.set(-3.62, 1.15, 0);
  balcony.add(railTop);

  for (let i = -3; i <= 3; i++) {
    const baluster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.95, 8),
      materials.weatheredStone
    );
    baluster.position.set(-3.62, 0.65, i * 1.15);
    balcony.add(baluster);
  }

  return balcony;
}

/**
 * Builds the Scalloped Reflecting Pool & Garden Promenade behind the Grand Hall.
 */
function createReflectingPoolTerrace(materials) {
  const group = new THREE.Group();

  const gravelPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(54, 0.2, 31),
    materials.gravel
  );
  gravelPlaza.position.set(-1.5, -0.08, -61.5);
  group.add(gravelPlaza);

  const poolRim = new THREE.Mesh(
    new THREE.CylinderGeometry(12.6, 13.0, 0.45, 8),
    materials.carvedStone
  );
  poolRim.rotation.y = Math.PI / 8;
  poolRim.scale.set(1.3, 1, 0.98);
  poolRim.position.set(-1.5, 0.05, -62.5);
  group.add(poolRim);

  const poolSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(12.0, 12.0, 0.48, 8),
    materials.water
  );
  poolSurface.rotation.y = Math.PI / 8;
  poolSurface.scale.set(1.3, 1, 0.98);
  poolSurface.position.set(-1.5, 0.08, -62.5);
  group.add(poolSurface);

  for (const lx of [-20.0, 17.0]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.14, 3.8, 8),
      materials.wroughtIron
    );
    pole.position.set(lx, 1.9, -48.6);
    group.add(pole);

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      materials.warmWindow
    );
    lamp.position.set(lx, 3.9, -48.6);
    lamp.userData.noShadow = true;
    group.add(lamp);
  }

  // Extended North Parterre Walkway & Moonlight Crown Gazebo at Z = -80.5
  const northWalk = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.18, 10.5),
    materials.carvedStone
  );
  northWalk.position.set(-1.5, -0.02, -77.5);
  group.add(northWalk);

  const gazeboBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.5, 0.35, 8),
    materials.carvedStone
  );
  gazeboBase.position.set(-1.5, 0.12, -82.5);
  group.add(gazeboBase);

  for (let p = 0; p < 6; p++) {
    const ang = (p / 6) * Math.PI * 2;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 4.2, 8),
      materials.carvedStone
    );
    col.position.set(-1.5 + Math.cos(ang) * 3.4, 2.3, -82.5 + Math.sin(ang) * 3.4);
    group.add(col);
  }

  const gazeboDome = new THREE.Mesh(
    new THREE.ConeGeometry(4.3, 2.8, 8),
    materials.slateRoof
  );
  gazeboDome.position.set(-1.5, 5.7, -82.5);
  group.add(gazeboDome);

  const gazeboOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    materials.champagneGold
  );
  gazeboOrb.position.set(-1.5, 7.35, -82.5);
  group.add(gazeboOrb);

  return group;
}

/**
 * Builds the separate West Cliffside Promenade & terraced stairway descending
 * from the West Plateau (x=-43, y=0, z=4.2) down to the Lakeside Pier & Boathouse (x=-54.5, y=-7.5).
 */
function createLakesideRouteAndPier(materials) {
  const group = new THREE.Group();

  // Separate Stone Cliffside Promenade from Courtyard Bay 1 (X = -19.5) to Cliff Stairhead (X = -43.5)
  const stairheadPath = new THREE.Mesh(
    new THREE.BoxGeometry(24.0, 0.22, 3.0),
    materials.carvedStone
  );
  stairheadPath.position.set(-31.5, 0.04, 4.2);
  group.add(stairheadPath);

  // Separate Secret Garden Link Path along Z = +3.1 and north connector to South Wooden Gate (-36.8, +1.0)
  const woodenGatePath = new THREE.Mesh(
    new THREE.BoxGeometry(18.5, 0.2, 2.0),
    materials.carvedStone
  );
  woodenGatePath.position.set(-28.0, 0.04, 3.1);
  group.add(woodenGatePath);

  const woodenGateSpur = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.2, 2.2),
    materials.carvedStone
  );
  woodenGateSpur.position.set(-36.8, 0.04, 1.9);
  group.add(woodenGateSpur);

  // Upper stair flight: (-43.2, 0, 4.2) -> (-48.5, -3.5, 6.2)
  const stepGeoUpper = new THREE.BoxGeometry(1.1, 0.34, 2.8);
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const step = new THREE.Mesh(stepGeoUpper, materials.carvedStone);
    step.userData.noShadow = true;
    step.position.set(-43.4 - t * 5.2, -0.15 - t * 3.5, 4.2 + t * 2.0);
    step.rotation.y = -0.32;
    group.add(step);
  }

  // Mid-cliff stone overlook landing
  const midLanding = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.7, 4.2),
    materials.weatheredStone
  );
  midLanding.position.set(-49.4, -3.85, 6.2);
  group.add(midLanding);

  // Lower stair flight turning toward the pier: (-50.0, -3.7, 4.5) -> (-54.2, -7.2, 1.2)
  const stepGeoLower = new THREE.BoxGeometry(2.8, 0.34, 1.05);
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const step = new THREE.Mesh(stepGeoLower, materials.carvedStone);
    step.userData.noShadow = true;
    step.position.set(-50.0 - t * 4.2, -3.8 - t * 3.35, 4.4 - t * 3.1);
    step.rotation.y = 0.65;
    group.add(step);
  }

  // Lakeside stone pier & boathouse pavilion at water level (y = -7.5)
  const pier = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 1.2, 4.6),
    materials.carvedStone
  );
  pier.position.set(-56.2, -7.45, 0.8);
  group.add(pier);

  const pierLampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 3.2, 8),
    materials.wroughtIron
  );
  pierLampPole.position.set(-59.5, -5.4, 2.5);
  group.add(pierLampPole);

  const pierLampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    materials.warmWindow
  );
  pierLampGlow.position.set(-59.5, -3.7, 2.5);
  pierLampGlow.userData.noShadow = true;
  group.add(pierLampGlow);

  // Moored wooden rowboat floating gently beside the pier
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.45, 4.1, 10),
    materials.darkOak
  );
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 0.62, 1.35);
  boat.add(hull);

  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.08, 1.3),
    materials.carvedStone
  );
  seat.position.y = 0.28;
  boat.add(seat);

  boat.position.set(-61.8, -7.35, -1.6);
  boat.rotation.y = 0.42;
  group.add(boat);

  return { group, boat };
}

/**
 * Builds the elevated château plateau with a dramatic western stone cliff dropping
 * cleanly into a wide, crystal-clear Alpine Lake, connecting paths, gardens, and mountains.
 */
export function buildEstateGrounds(materials) {
  const grounds = new THREE.Group();

  // Sculpted Upper Château Plateau (bounded cleanly at X = -44 on the west & +38 on the east)
  const plateau = new THREE.Mesh(
    new THREE.BoxGeometry(82, 5.2, 146),
    materials.lawn
  );
  plateau.position.set(-3.0, -2.65, -26.0);
  grounds.add(plateau);

  // Upper & Lower Stone Retaining Bastion Cliffs
  const bastionUpper = new THREE.Mesh(
    new THREE.BoxGeometry(84, 4.4, 148),
    materials.weatheredStone
  );
  bastionUpper.position.set(-3.2, -4.4, -26.0);
  grounds.add(bastionUpper);

  const bastionLower = new THREE.Mesh(
    new THREE.BoxGeometry(90, 4.2, 152),
    materials.cliffRock
  );
  bastionLower.position.set(-3.6, -6.9, -25.0);
  grounds.add(bastionLower);

  // Inner courtyard cobble/gravel floor (Y = 0.02)
  const courtyardFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 22),
    materials.gravel
  );
  courtyardFloor.rotation.x = -Math.PI / 2;
  courtyardFloor.position.set(-1.5, 0.03, -2.0);
  grounds.add(courtyardFloor);

  // Cobble path connecting Courtyard -> West Cloister Archway (-16.8, -6.5) -> Library Door (-19.5, -7.5)
  const gardenLinkPath = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.4),
    materials.carvedStone
  );
  gardenLinkPath.rotation.x = -Math.PI / 2;
  gardenLinkPath.position.set(-17.0, 0.04, -6.8);
  grounds.add(gardenLinkPath);

  // Separate East Conservatory Promenade connecting Courtyard Bay 2 (13.8, -2.5) -> Conservatory (25.0, -2.5)
  const eastLinkPath = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 3.2),
    materials.carvedStone
  );
  eastLinkPath.rotation.x = -Math.PI / 2;
  eastLinkPath.position.set(15.5, 0.04, -2.5);
  grounds.add(eastLinkPath);

  // Gravel front approach drive leading up to the Drawbridge (Z = 23.1 .. 52)
  const approachDrive = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 29),
    materials.gravel
  );
  approachDrive.rotation.x = -Math.PI / 2;
  approachDrive.position.set(0, 0.02, 37.5);
  grounds.add(approachDrive);

  // Moat / green fosse depression beneath the drawbridge
  const fosse = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 9.6),
    materials.water
  );
  fosse.rotation.x = -Math.PI / 2;
  fosse.position.set(0, -0.55, 18.5);
  grounds.add(fosse);

  // Reflecting pool terrace behind the Grand Hall
  grounds.add(createReflectingPoolTerrace(materials));

  // Secret Walled Garden on west plateau (clear of Library Wing X in [-29.5, -19.5])
  const secretGarden = createSecretGarden(materials);
  secretGarden.group.position.set(-36.8, 0.02, -6.5);
  grounds.add(secretGarden.group);

  // Balcony Overlook jutting west over the lake cliff
  const balcony = createBalconyOverlook(materials);
  balcony.position.set(-21.2, 5.4, 1.5);
  grounds.add(balcony);

  // Lakeside staircase route, pier, and rowboat
  const lakeside = createLakesideRouteAndPier(materials);
  grounds.add(lakeside.group);

  // ── Prominent Crystal Alpine Lake & Winding River Valley (Y = -7.5) ──────
  // Covers the entire west & northwest basin cleanly outside the château cliff!
  const valleyGrass = new THREE.Mesh(
    new THREE.CircleGeometry(280, 48),
    materials.lawn
  );
  valleyGrass.rotation.x = -Math.PI / 2;
  valleyGrass.position.set(35, -8.2, -10);
  grounds.add(valleyGrass);

  // Wide expansive shimmering lake directly beside the west cliff, stretching to the mountain horizon
  const alpineLake = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 290),
    materials.water
  );
  alpineLake.rotation.x = -Math.PI / 2;
  alpineLake.position.set(-164, -7.55, -22);
  grounds.add(alpineLake);

  // Far northern & southern river bends so the water wraps visibly in aerial view
  const northRiverBend = new THREE.Mesh(
    new THREE.CircleGeometry(110, 36),
    materials.water
  );
  northRiverBend.rotation.x = -Math.PI / 2;
  northRiverBend.position.set(-80, -7.56, -110);
  grounds.add(northRiverBend);

  // Natural rocky shoreline boulders lining the lake edge below the cliff
  const boulderGeo = new THREE.DodecahedronGeometry(1.6, 0);
  for (let r = 0; r < 18; r++) {
    const rz = -62 + r * 6.8;
    const boulder = new THREE.Mesh(boulderGeo, materials.cliffRock);
    boulder.userData.noShadow = true;
    boulder.position.set(-48.5 - (r % 2) * 1.4, -7.25, rz);
    const s = 0.85 + (r % 3) * 0.3;
    boulder.scale.set(1.3 * s, 0.65 * s, 1.1 * s);
    grounds.add(boulder);
  }

  // Plateau trees framing the château (kept clear of Conservatory & Secret Garden)
  const plateauTrees = [
    [22.5, 13.5, 1.85, 0],
    [33.5, 6.2, 1.55, 1],
    [34.0, -6.0, 1.65, 0],
    [25.5, -20.0, 1.75, 1],
    [22.0, -34.0, 1.6, 0],
    [-26.0, 18.0, 1.45, 1],
    [-26.0, -28.0, 1.65, 0],
    [-16.0, -78.0, 1.5, 1],
    [14.0, -78.0, 1.55, 0]
  ];
  for (const [tx, tz, sc, variant] of plateauTrees) {
    const tree = createEstateTree(materials, sc, variant);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = tx * 0.41;
    grounds.add(tree);
  }

  // Instanced Valley & Far-Shore Forest Ring (reduces ~230 draw calls to 2!)
  const forestCoords = [];
  for (let i = 0; i < 46; i++) {
    const angle = (i / 46) * Math.PI * 2;
    const radius = 88 + ((i * 19) % 34);
    const fx = Math.cos(angle) * radius;
    const fz = Math.sin(angle) * radius - 14;
    if (fx < -44 && fx > -170 && fz > -120 && fz < 75) continue;
    forestCoords.push({ fx, fz, scale: 2.0 + (i % 3) * 0.45, angle });
  }
  const instTrunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.2, 0.36, 2.7, 7),
    materials.darkOak,
    forestCoords.length
  );
  const instCrown = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(2.0, 1),
    materials.foliageDark,
    forestCoords.length
  );
  const dummy = new THREE.Object3D();
  forestCoords.forEach((t, idx) => {
    dummy.position.set(t.fx, -7.9 + 1.35 * t.scale, t.fz);
    dummy.scale.set(t.scale, t.scale, t.scale);
    dummy.rotation.set(0, t.angle, 0);
    dummy.updateMatrix();
    instTrunk.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(t.fx, -7.9 + 3.8 * t.scale, t.fz);
    dummy.updateMatrix();
    instCrown.setMatrixAt(idx, dummy.matrix);
  });
  instTrunk.instanceMatrix.needsUpdate = true;
  instCrown.instanceMatrix.needsUpdate = true;
  grounds.add(instTrunk, instCrown);

  // Instanced Snow-Dusted Alpine Mountain Horizon Ring (40 draw calls -> 2!)
  const instPeaks = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1, 1, 6),
    materials.distantMountain,
    20
  );
  const instSnow = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.36, 0.34, 6),
    materials.snowCap,
    20
  );
  for (let m = 0; m < 20; m++) {
    const angle = (m / 20) * Math.PI * 2;
    const dist = 195 + (m % 3) * 22;
    const peakHeight = 40 + ((m * 17) % 30);
    const peakRadius = 30 + ((m * 11) % 14);
    const px = Math.cos(angle) * dist;
    const pz = Math.sin(angle) * dist;

    dummy.position.set(px, -8.5 + peakHeight * 0.45, pz);
    dummy.scale.set(peakRadius, peakHeight, peakRadius);
    dummy.rotation.set(0, m * 0.8, 0);
    dummy.updateMatrix();
    instPeaks.setMatrixAt(m, dummy.matrix);

    dummy.position.set(px, -8.5 + peakHeight * 0.78, pz);
    dummy.updateMatrix();
    instSnow.setMatrixAt(m, dummy.matrix);
  }
  instPeaks.instanceMatrix.needsUpdate = true;
  instSnow.instanceMatrix.needsUpdate = true;
  grounds.add(instPeaks, instSnow);

  grounds.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = !child.userData.noShadow && child !== instPeaks && child !== instSnow;
      child.receiveShadow = true;
    }
  });
  valleyGrass.castShadow = false;
  alpineLake.castShadow = false;
  northRiverBend.castShadow = false;
  courtyardFloor.castShadow = false;
  approachDrive.castShadow = false;

  const gardenGateState = { open: false };
  function setGardenGateOpen(open) {
    if (open === gardenGateState.open) return;
    gardenGateState.open = open;
    gsap.to(secretGarden.gardenGatePivot.rotation, {
      y: open ? -1.45 : 0,
      duration: 1.0,
      ease: 'power2.inOut'
    });
  }

  const lakeGateState = { open: false };
  function setLakeGateOpen(open) {
    if (open === lakeGateState.open) return;
    lakeGateState.open = open;
    gsap.to(secretGarden.lakeGatePivot.rotation, {
      y: open ? -1.42 : 0,
      duration: 1.0,
      ease: 'power2.inOut'
    });
  }

  function update(elapsed) {
    // Gentle lake water drift & moored rowboat bob
    if (materials.lakeWaterMap) {
      materials.lakeWaterMap.offset.x = elapsed * 0.008;
      materials.lakeWaterMap.offset.y = Math.sin(elapsed * 0.3) * 0.006;
    }
    lakeside.boat.position.y = -7.35 + Math.sin(elapsed * 1.6) * 0.06;
    lakeside.boat.rotation.z = Math.sin(elapsed * 1.2) * 0.03;
  }

  return {
    group: grounds,
    setGardenGateOpen,
    setLakeGateOpen,
    update
  };
}
