import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import gsap from 'gsap';

function enableShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast && !child.userData.noShadow;
      child.receiveShadow = receive;
    }
  });
}

function createMullionedWindow(materials, width = 1.15, height = 2.3) {
  const win = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.28, height + 0.28, 0.22),
    materials.carvedStone
  );
  win.add(frame);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    materials.warmWindow
  );
  glass.position.z = 0.12;
  win.add(glass);

  const mullionV = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, height, 0.25),
    materials.carvedStone
  );
  win.add(mullionV);

  const mullionH = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.08, 0.25),
    materials.carvedStone
  );
  mullionH.position.y = height * 0.14;
  win.add(mullionH);

  return win;
}

function createDormer(materials, width = 1.3, height = 2.15) {
  const dormer = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 1.4),
    materials.carvedStone
  );
  body.position.y = height * 0.5;
  dormer.add(body);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.62, height * 0.68),
    materials.warmWindow
  );
  glass.position.set(0, height * 0.46, 0.72);
  dormer.add(glass);

  const gable = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.76, 1.7, 4),
    materials.carvedStone
  );
  gable.rotation.y = Math.PI / 4;
  gable.position.y = height + 0.82;
  dormer.add(gable);

  const finial = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.6, 8),
    materials.champagneGold
  );
  finial.position.y = height + 1.9;
  dormer.add(finial);

  return dormer;
}

function createChimney(materials, height = 3.6) {
  const chimney = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, height, 0.95),
    materials.carvedStone
  );
  shaft.position.y = height * 0.5;
  chimney.add(shaft);

  const brickInset = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, height * 0.55, 1.0),
    materials.brickChimney
  );
  brickInset.position.y = height * 0.52;
  chimney.add(brickInset);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.28, 1.15),
    materials.carvedStone
  );
  cap.position.y = height + 0.12;
  chimney.add(cap);

  return chimney;
}

function createLanternSconce(materials) {
  const group = new THREE.Group();
  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.45),
    materials.wroughtIron
  );
  arm.position.z = 0.2;
  group.add(arm);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.24, 6),
    materials.wroughtIron
  );
  cap.position.set(0, 0.22, 0.42);
  group.add(cap);

  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.34, 6),
    materials.warmWindow
  );
  glow.position.set(0, -0.02, 0.42);
  group.add(glow);

  return group;
}

/**
 * Builds a French Loire machicolated round tower with optional lantern cupola and stair turret.
 */
function createLoireTower(materials, options = {}) {
  const {
    radius = 3.5,
    height = 12.6,
    roofHeight = 7.6,
    hasLantern = false,
    hasSideTurret = false,
    roofMaterial = materials.slateRoof,
    windowAngles = [0]
  } = options;

  const group = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.07, radius * 1.14, 1.5, 28),
    materials.weatheredStone
  );
  plinth.position.y = 0.75;
  group.add(plinth);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.03, height, 28),
    materials.limestone
  );
  shaft.position.y = 1.5 + height * 0.5;
  group.add(shaft);

  for (const bandFactor of [0.22, 0.62]) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.025, 0.13, 8, 28),
      materials.carvedStone
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.5 + height * bandFactor;
    group.add(band);
  }

  const machicolationBaseY = 1.5 + height - 0.65;
  const corbelCount = 20;
  const corbelGeo = new THREE.BoxGeometry(0.4, 0.95, 0.58);
  for (let i = 0; i < corbelCount; i++) {
    const angle = (i / corbelCount) * Math.PI * 2;
    const corbel = new THREE.Mesh(corbelGeo, materials.carvedStone);
    corbel.userData.noShadow = true;
    corbel.position.set(
      Math.sin(angle) * (radius * 1.05),
      machicolationBaseY,
      Math.cos(angle) * (radius * 1.05)
    );
    corbel.rotation.y = angle;
    group.add(corbel);
  }

  const parapet = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.12, radius * 1.1, 1.75, 28),
    materials.limestone
  );
  parapet.position.y = 1.5 + height + 0.75;
  group.add(parapet);

  const cornice = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.13, 0.15, 8, 28),
    materials.carvedStone
  );
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 1.5 + height + 1.6;
  group.add(cornice);

  const roofBaseY = 1.5 + height + 1.55;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 1.2, roofHeight, 28),
    roofMaterial
  );
  roof.position.y = roofBaseY + roofHeight * 0.5;
  group.add(roof);

  let topY = roofBaseY + roofHeight;

  if (hasLantern) {
    const cupola = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.22, radius * 0.26, 1.5, 12),
      materials.carvedStone
    );
    cupola.position.y = topY - 0.3;
    group.add(cupola);

    const cupolaCap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.3, 1.4, 12),
      roofMaterial
    );
    cupolaCap.position.y = topY + 0.95;
    group.add(cupolaCap);

    topY += 1.55;
  }

  const finialStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 1.4, 8),
    materials.champagneGold
  );
  finialStem.position.y = topY + 0.5;
  group.add(finialStem);

  const finialOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    materials.champagneGold
  );
  finialOrb.position.y = topY + 0.9;
  group.add(finialOrb);

  if (hasSideTurret) {
    const stairTurret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 4.2, 16),
      materials.limestone
    );
    stairTurret.position.set(radius * 0.72, roofBaseY + 1.2, 0.2);
    group.add(stairTurret);

    const stairRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.02, 2.5, 16),
      roofMaterial
    );
    stairRoof.position.set(radius * 0.72, roofBaseY + 4.4, 0.2);
    group.add(stairRoof);
  }

  for (const angle of windowAngles) {
    for (const wy of [1.5 + height * 0.28, 1.5 + height * 0.72]) {
      const win = createMullionedWindow(materials, 1.05, 2.35);
      win.position.set(
        Math.sin(angle) * (radius + 0.04),
        wy,
        Math.cos(angle) * (radius + 0.04)
      );
      win.rotation.y = angle;
      group.add(win);
    }
  }

  return group;
}

/**
 * Builds a wing with true open ground-floor cloister archways (passable openings at
 * specified bay indices) plus upper floor masonry, dormers, and pitched slate roof.
 */
function createChateauWing(materials, options) {
  const {
    width = 16,
    height = 9.5,
    depth = 6.2,
    roofHeight = 5.2,
    windowCount = 4,
    hasDormers = true,
    hasLoggia = false,
    openBayIndices = [],
    roofMaterial = materials.slateRoof,
    chimneyOffsets = [-0.28, 0.28]
  } = options;

  const wing = new THREE.Group();
  const groundH = 4.6;
  const upperH = height + 1.15 - groundH;

  if (openBayIndices.length > 0) {
    // Upper continuous masonry floor above ground archways (y = groundH .. groundH + upperH)
    const upperMass = new THREE.Mesh(
      new THREE.BoxGeometry(width, upperH, depth),
      materials.limestone
    );
    upperMass.position.y = groundH + upperH * 0.5;
    wing.add(upperMass);

    // Build ground piers between bays, leaving open passable archways at openBayIndices
    const bayWidth = width / windowCount;
    for (let b = 0; b <= windowCount; b++) {
      const px = -width * 0.5 + b * bayWidth;
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, groundH, depth),
        materials.carvedStone
      );
      pier.position.set(THREE.MathUtils.clamp(px, -width * 0.5 + 0.48, width * 0.5 - 0.48), groundH * 0.5, 0);
      wing.add(pier);
    }

    for (let i = 0; i < windowCount; i++) {
      const bayCenter = -width * 0.5 + (i + 0.5) * bayWidth;
      if (!openBayIndices.includes(i)) {
        const fillWall = new THREE.Mesh(
          new THREE.BoxGeometry(bayWidth - 0.9, groundH, depth * 0.84),
          materials.limestone
        );
        fillWall.position.set(bayCenter, groundH * 0.5, 0);
        wing.add(fillWall);
      } else {
        // Framed stone arch opening
        const archFront = new THREE.Mesh(
          new THREE.TorusGeometry(1.45, 0.2, 8, 20, Math.PI),
          materials.carvedStone
        );
        archFront.position.set(bayCenter, groundH - 1.1, depth * 0.5 + 0.04);
        wing.add(archFront);

        const archBack = archFront.clone();
        archBack.position.z = -depth * 0.5 - 0.04;
        wing.add(archBack);
      }
    }
  } else {
    const basePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.35, 1.15, depth + 0.35),
      materials.weatheredStone
    );
    basePlinth.position.y = 0.575;
    wing.add(basePlinth);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      materials.limestone
    );
    wall.position.y = 1.15 + height * 0.5;
    wing.add(wall);
  }

  const frieze = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, 0.45, depth + 0.22),
    materials.carvedStone
  );
  frieze.position.y = 1.15 + height * 0.48;
  wing.add(frieze);

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.45, 0.45, depth + 0.45),
    materials.carvedStone
  );
  cornice.position.y = 1.15 + height;
  wing.add(cornice);

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-depth * 0.54, 0);
  roofShape.lineTo(0, roofHeight);
  roofShape.lineTo(depth * 0.54, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: width + 0.3,
    bevelEnabled: false
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(width + 0.3) * 0.5, 1.15 + height + 0.2, 0);

  const roof = new THREE.Mesh(roofGeo, roofMaterial);
  wing.add(roof);

  for (const factor of chimneyOffsets) {
    const ch = createChimney(materials, 3.3);
    ch.position.set(width * factor, 1.15 + height + roofHeight - 1.2, 0);
    wing.add(ch);
  }

  for (let i = 0; i < windowCount; i++) {
    const bayWidth = width / windowCount;
    const t = openBayIndices.length > 0
      ? -width * 0.5 + (i + 0.5) * bayWidth
      : (windowCount === 1 ? 0 : (i / (windowCount - 1) - 0.5) * (width - 3.2));

    for (const side of [1, -1]) {
      const upperWin = createMullionedWindow(materials, 1.05, 2.15);
      upperWin.position.set(t, 1.15 + height * 0.72, side * (depth * 0.5 + 0.03));
      upperWin.rotation.y = side === 1 ? 0 : Math.PI;
      wing.add(upperWin);

      if (!openBayIndices.includes(i)) {
        if (hasLoggia && side === 1) {
          const archColL = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.22, 3.2, 10),
            materials.carvedStone
          );
          archColL.position.set(t - 1.1, 1.6, side * (depth * 0.5 + 0.28));
          wing.add(archColL);

          const archColR = archColL.clone();
          archColR.position.x = t + 1.1;
          wing.add(archColR);

          const archCap = new THREE.Mesh(
            new THREE.TorusGeometry(1.1, 0.16, 8, 18, Math.PI),
            materials.carvedStone
          );
          archCap.position.set(t, 3.2, side * (depth * 0.5 + 0.28));
          wing.add(archCap);

          const lowerWin = createMullionedWindow(materials, 1.05, 2.0);
          lowerWin.position.set(t, 2.35, side * (depth * 0.5 + 0.02));
          wing.add(lowerWin);
        } else {
          const lowerWin = createMullionedWindow(materials, 1.05, 1.95);
          lowerWin.position.set(t, 1.15 + height * 0.26, side * (depth * 0.5 + 0.03));
          lowerWin.rotation.y = side === 1 ? 0 : Math.PI;
          wing.add(lowerWin);
        }
      }

      if (hasDormers) {
        const dormer = createDormer(materials, 1.15, 1.85);
        dormer.position.set(t, 1.15 + height + 0.2, side * (depth * 0.42));
        dormer.rotation.y = side === 1 ? 0 : Math.PI;
        wing.add(dormer);
      }
    }
  }

  return wing;
}

/**
 * Builds the REAL open vaulted gatehouse archway, hinged twin oak gate doors,
 * and animated timber drawbridge across the moat.
 * Open tunnel spans X in [-1.7, +1.7], Y in [0, 4.7], Z in [8.5, 13.9].
 */
function createGatehouseBridge(materials) {
  const gate = new THREE.Group();

  // Left and right limestone archway piers framing the walkable tunnel
  for (const px of [-2.4, 2.4]) {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 5.0, 5.4),
      materials.limestone
    );
    pier.position.set(px, 2.5, 11.2);
    gate.add(pier);
  }

  // Cobblestone floor inside the gatehouse tunnel
  const tunnelFloor = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.18, 6.0),
    materials.carvedStone
  );
  tunnelFloor.position.set(0, 0.05, 11.2);
  gate.add(tunnelFloor);

  // Upper gatehouse chamber above the arch opening (y = 5.0 .. 13.8)
  const upperBridgeWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 8.8, 5.4),
    materials.limestone
  );
  upperBridgeWall.position.set(0, 9.4, 11.2);
  gate.add(upperBridgeWall);

  // Hipped slate roof
  const roofGeo = new THREE.CylinderGeometry(1.4, 4.5, 4.8, 4);
  roofGeo.rotateY(Math.PI / 4);
  const portalRoof = new THREE.Mesh(roofGeo, materials.slateRoof);
  portalRoof.position.set(0, 16.2, 11.0);
  gate.add(portalRoof);

  // Carved stone arches at front and courtyard exits of the tunnel
  for (const az of [13.86, 8.54]) {
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.26, 10, 24, Math.PI),
      materials.carvedStone
    );
    archRing.position.set(0, 3.4, az);
    gate.add(archRing);
  }

  const upperPortalWin = createMullionedWindow(materials, 1.45, 2.8);
  upperPortalWin.position.set(0, 8.4, 13.94);
  gate.add(upperPortalWin);

  // Hinged Oak Double Gate Doors (pivot at outer jambs so they swing cleanly open!)
  const gateLeftPivot = new THREE.Group();
  gateLeftPivot.position.set(-1.62, 0.1, 13.1);
  const leftDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 4.3, 0.2),
    materials.darkOak
  );
  leftDoor.position.set(0.79, 2.15, 0);
  gateLeftPivot.add(leftDoor);
  const leftHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.03, 6, 12),
    materials.champagneGold
  );
  leftHandle.position.set(1.32, 1.65, 0.14);
  gateLeftPivot.add(leftHandle);
  gate.add(gateLeftPivot);

  const gateRightPivot = new THREE.Group();
  gateRightPivot.position.set(1.62, 0.1, 13.1);
  const rightDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 4.3, 0.2),
    materials.darkOak
  );
  rightDoor.position.set(-0.79, 2.15, 0);
  gateRightPivot.add(rightDoor);
  const rightHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.03, 6, 12),
    materials.champagneGold
  );
  rightHandle.position.set(-1.32, 1.65, 0.14);
  gateRightPivot.add(rightHandle);
  gate.add(gateRightPivot);

  // Hinged Drawbridge Deck over the fosse (pivot at Z = 13.9)
  const drawbridgePivot = new THREE.Group();
  drawbridgePivot.position.set(0, 0.1, 13.9);

  const bridgeDeck = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.3, 9.2),
    materials.darkOak
  );
  bridgeDeck.position.set(0, 0.05, 4.6);
  drawbridgePivot.add(bridgeDeck);

  for (const rx of [-1.82, 1.82]) {
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 9.2),
      materials.darkOak
    );
    topRail.position.set(rx, 0.95, 4.6);
    drawbridgePivot.add(topRail);

    for (let p = 0; p < 5; p++) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.85, 0.14),
        materials.darkOak
      );
      post.position.set(rx, 0.52, 0.6 + p * 2.0);
      drawbridgePivot.add(post);
    }
  }
  gate.add(drawbridgePivot);

  // Drawbridge timber arms & iron chains
  for (const bx of [-1.5, 1.5]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 2.4),
      materials.darkOak
    );
    beam.position.set(bx, 6.2, 14.3);
    gate.add(beam);

    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 5.4, 6),
      materials.wroughtIron
    );
    chain.position.set(bx, 3.6, 15.4);
    gate.add(chain);
  }

  for (const lx of [-3.2, 3.2]) {
    const lantern = createLanternSconce(materials);
    lantern.position.set(lx, 4.2, 14.0);
    gate.add(lantern);
  }

  return {
    group: gate,
    gateLeftPivot,
    gateRightPivot,
    drawbridgePivot
  };
}

function createGothicLancet(materials, width = 1.55, height = 4.8) {
  const group = new THREE.Group();

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    materials.stainedGlass
  );
  group.add(glass);

  const frameParts = [
    [0.16, height, 0.18, -width * 0.5, 0],
    [0.16, height, 0.18, width * 0.5, 0],
    [width + 0.18, 0.16, 0.18, 0, -height * 0.5],
    [width + 0.18, 0.16, 0.18, 0, height * 0.5]
  ];
  for (const [w, h, d, x, y] of frameParts) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      materials.carvedStone
    );
    frame.position.set(x, y, 0.02);
    group.add(frame);
  }

  for (const x of [-width * 0.25, width * 0.25]) {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, height * 0.86, 0.19),
      materials.carvedStone
    );
    mullion.position.set(x, -height * 0.07, 0.04);
    group.add(mullion);
  }

  const transom = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.09, 0.19),
    materials.carvedStone
  );
  transom.position.set(0, height * 0.08, 0.04);
  group.add(transom);

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(width * 0.48, 0.09, 8, 18, Math.PI),
    materials.carvedStone
  );
  arch.position.set(0, height * 0.5, 0.04);
  group.add(arch);

  return group;
}

function createWalnutBookcase(materials, width = 2.6, height = 4.2, depth = 0.6) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    materials.walnutWood
  );
  body.position.y = height * 0.5;
  group.add(body);

  const shelfCount = 5;
  for (let s = 0; s < shelfCount; s++) {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.12, 0.12, depth + 0.12),
      materials.champagneGold
    );
    shelf.position.set(0, 0.55 + s * (height - 0.75) / (shelfCount - 1), depth * 0.53);
    group.add(shelf);

    if (s < shelfCount - 1) {
      const rowHeight = (height - 0.9) / (shelfCount - 1);
      const bookCount = 9;
      for (let b = 0; b < bookCount; b++) {
        const bookHeight = rowHeight * (0.58 + ((b * 17 + s * 11) % 30) / 100);
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, bookHeight, 0.12),
          b % 3 === 0 ? materials.tapestry : materials.walnutWood
        );
        book.position.set(
          -width * 0.42 + b * (width * 0.84) / (bookCount - 1),
          0.67 + s * rowHeight + bookHeight * 0.5,
          depth * 0.61
        );
        group.add(book);
      }
    }
  }

  return group;
}

function createChandelier(materials, candleCount = 12, scale = 1) {
  const group = new THREE.Group();

  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 3.4 * scale, 8),
    materials.champagneGold
  );
  chain.position.y = -1.7 * scale;
  group.add(chain);

  const mainRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45 * scale, 0.08 * scale, 8, 24),
    materials.champagneGold
  );
  mainRing.rotation.x = Math.PI / 2;
  mainRing.position.y = -3.4 * scale;
  group.add(mainRing);

  const upperRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82 * scale, 0.06 * scale, 8, 20),
    materials.champagneGold
  );
  upperRing.rotation.x = Math.PI / 2;
  upperRing.position.y = -2.6 * scale;
  group.add(upperRing);

  for (let c = 0; c < candleCount; c++) {
    const ang = (c / candleCount) * Math.PI * 2;
    const radius = 1.45 * scale;
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04 * scale, 0.04 * scale, 0.28 * scale, 6),
      materials.parchment
    );
    candle.position.set(Math.cos(ang) * radius, -3.22 * scale, Math.sin(ang) * radius);
    group.add(candle);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 * scale, 8, 8),
      materials.candleFlame
    );
    flame.position.set(Math.cos(ang) * radius, -3.02 * scale, Math.sin(ang) * radius);
    group.add(flame);
  }

  return group;
}

function createLibraryWing(materials) {
  const group = new THREE.Group();
  const width = 10;
  const depth = 12;

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.2, depth),
    materials.marbleFloor
  );
  floor.position.y = 0.06;
  group.add(floor);

  const westWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 10.6, depth),
    materials.limestone
  );
  westWall.position.set(-width * 0.5, 5.3, 0);
  group.add(westWall);

  for (const z of [-depth * 0.5, depth * 0.5]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(width, 10.6, 0.75),
      materials.limestone
    );
    wall.position.set(0, 5.3, z);
    group.add(wall);
  }

  const doorWidth = 2.7;
  const eastWallTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 10.6 - 4.8, doorWidth),
    materials.limestone
  );
  eastWallTop.position.set(width * 0.5, 4.8 + (10.6 - 4.8) * 0.5, 0);
  group.add(eastWallTop);

  for (const z of [-depth * 0.5 + (depth - doorWidth) * 0.25, depth * 0.5 - (depth - doorWidth) * 0.25]) {
    const eastWallSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 4.8, (depth - doorWidth) * 0.5),
      materials.limestone
    );
    eastWallSide.position.set(width * 0.5, 2.4, z);
    group.add(eastWallSide);
  }

  const libraryDoorPivot = new THREE.Group();
  libraryDoorPivot.position.set(width * 0.5, 0.12, -doorWidth * 0.5);
  const libraryDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 4.4, doorWidth),
    materials.darkOak
  );
  libraryDoor.position.set(0, 2.2, doorWidth * 0.5);
  libraryDoorPivot.add(libraryDoor);
  group.add(libraryDoorPivot);

  for (const z of [-3.8, 0, 3.8]) {
    const lancet = createGothicLancet(materials);
    lancet.position.set(-width * 0.5 - 0.42, 5.4, z);
    lancet.rotation.y = -Math.PI / 2;
    group.add(lancet);
  }

  for (const z of [-4.8, 4.8]) {
    for (const x of [-2.7, 1.2]) {
      const bookcase = createWalnutBookcase(materials);
      bookcase.position.set(x, 0.16, z);
      bookcase.rotation.y = z > 0 ? Math.PI : 0;
      group.add(bookcase);
    }
  }

  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.14, 1.5),
    materials.walnutWood
  );
  tableTop.position.set(0, 1.1, 0);
  group.add(tableTop);

  for (const x of [-1.1, 1.1]) {
    for (const z of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.06, 1.05, 8),
        materials.walnutWood
      );
      leg.position.set(x, 0.55, z);
      group.add(leg);
    }
  }

  const letter = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.03, 0.34),
    materials.parchment
  );
  letter.position.set(-0.35, 1.19, 0.12);
  letter.rotation.y = 0.28;
  group.add(letter);

  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12),
    materials.waxSeal
  );
  seal.position.set(-0.30, 1.21, 0.15);
  group.add(seal);

  // Ornate Baroque Gilded Mirror with real planar reflection
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(-width * 0.5 + 0.5, 2.25, 0);

  const mirrorBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 3.1, 2.0),
    materials.walnutWood
  );
  mirrorBackdrop.position.x = -0.05;
  mirrorGroup.add(mirrorBackdrop);

  const mirrorFrame = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.13, 12, 32),
    materials.champagneGold
  );
  mirrorFrame.rotation.y = Math.PI / 2;
  mirrorFrame.scale.set(0.76, 1.28, 1);
  mirrorGroup.add(mirrorFrame);

  const mirrorInnerBead = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.045, 8, 28),
    materials.champagneGold
  );
  mirrorInnerBead.rotation.y = Math.PI / 2;
  mirrorInnerBead.scale.set(0.76, 1.28, 1);
  mirrorInnerBead.position.x = 0.04;
  mirrorGroup.add(mirrorInnerBead);

  const crownCrest = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.44, 6),
    materials.champagneGold
  );
  crownCrest.position.set(0.05, 1.52, 0);
  mirrorGroup.add(crownCrest);

  // Real Reflector surface facing +X into the Library
  const mirrorReflector = new Reflector(new THREE.CircleGeometry(0.9, 28), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0xb6c6d8
  });
  mirrorReflector.rotation.y = Math.PI / 2;
  mirrorReflector.scale.set(0.76, 1.28, 1);
  mirrorReflector.position.x = 0.05;
  mirrorReflector.userData.noShadow = true;
  mirrorGroup.add(mirrorReflector);

  // Twin glowing candle sconces flanking the Ornate Mirror
  for (const sz of [-1.2, 1.2]) {
    const sconce = createLanternSconce(materials);
    sconce.rotation.y = Math.PI / 2;
    sconce.position.set(0.08, 0.25, sz);
    mirrorGroup.add(sconce);
  }

  const mirrorLight = new THREE.PointLight('#ffe0a8', 6.5, 8.5, 1.5);
  mirrorLight.position.set(1.8, 0.8, 0);
  mirrorGroup.add(mirrorLight);

  group.add(mirrorGroup);

  // Table candelabra glow for the Wax-Sealed Letter
  const tableGlow = new THREE.PointLight('#ffcf86', 4.5, 6.0, 1.6);
  tableGlow.position.set(0, 2.0, 0);
  group.add(tableGlow);

  return { group, libraryDoorPivot, mirrorReflector };
}

const SECRET_CHAMBER_CENTER_X = 10;
const SECRET_CHAMBER_DOOR_WIDTH = 3.2;

function createSecretRoom(materials) {
  const group = new THREE.Group();
  const width = 10;
  const depth = 4.2;
  const doorWidth = SECRET_CHAMBER_DOOR_WIDTH;
  const darkStone = new THREE.MeshStandardMaterial({
    color: '#171513',
    roughness: 0.96,
    metalness: 0.02
  });
  const darkFloor = new THREE.MeshStandardMaterial({
    color: '#171717',
    roughness: 0.9,
    metalness: 0.02
  });

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.2, depth),
    darkFloor
  );
  floor.position.y = 0.06;
  group.add(floor);

  for (const x of [
    -(doorWidth * 0.5 + (width - doorWidth) * 0.25),
    doorWidth * 0.5 + (width - doorWidth) * 0.25
  ]) {
    const hallWallSide = new THREE.Mesh(
      new THREE.BoxGeometry((width - doorWidth) * 0.5, 8.2, 0.75),
      darkStone
    );
    hallWallSide.position.set(x, 4.1, depth * 0.5);
    group.add(hallWallSide);
  }

  const hallWallTop = new THREE.Mesh(
    new THREE.BoxGeometry(width, 8.2 - 4.8, 0.75),
    darkStone
  );
  hallWallTop.position.set(0, 4.8 + (8.2 - 4.8) * 0.5, depth * 0.5);
  group.add(hallWallTop);

  for (const x of [-width * 0.5, width * 0.5]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 8.2, depth),
      darkStone
    );
    sideWall.position.set(x, 4.1, 0);
    group.add(sideWall);
  }

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(width, 8.2, 0.75),
    darkStone
  );
  backWall.position.set(0, 4.1, -depth * 0.5);
  group.add(backWall);

  const secretDoorPivot = new THREE.Group();
  secretDoorPivot.position.set(-doorWidth * 0.5, 0.12, depth * 0.5);
  const secretDoor = new THREE.Mesh(
    new THREE.BoxGeometry(doorWidth, 4.4, 0.18),
    materials.darkOak
  );
  secretDoor.position.set(doorWidth * 0.5, 2.2, 0);
  secretDoorPivot.add(secretDoor);
  group.add(secretDoorPivot);

  const frameZ = depth * 0.5 + 0.43;
  const doorFrameMaterial = materials.champagneGold;
  for (const x of [-1.72, 1.72]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 4.7, 0.16),
      doorFrameMaterial
    );
    jamb.position.set(x, 2.35, frameZ);
    group.add(jamb);
  }
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(3.58, 0.16, 0.16),
    doorFrameMaterial
  );
  lintel.position.set(0, 4.77, frameZ);
  group.add(lintel);

  const doorSigil = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    materials.champagneGold
  );
  doorSigil.position.set(0, 5.18, frameZ);
  group.add(doorSigil);

  const doorLight = new THREE.PointLight('#ffd36a', 1.8, 5.5, 1.6);
  doorLight.position.set(0, 4.9, frameZ + 0.2);
  group.add(doorLight);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.85, 1.1, 16),
    materials.carvedStone
  );
  pedestal.position.set(0, 0.55, 0);
  group.add(pedestal);

  const holder = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.07, 10, 24),
    materials.champagneGold
  );
  holder.rotation.x = Math.PI / 2;
  holder.position.set(0, 1.35, 0);
  group.add(holder);

  const keyBow = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.035, 8, 16),
    materials.champagneGold
  );
  keyBow.position.set(0, 1.55, 0);
  group.add(keyBow);

  const keyShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8),
    materials.champagneGold
  );
  keyShaft.rotation.z = Math.PI / 2;
  keyShaft.position.set(0.38, 1.55, 0);
  group.add(keyShaft);

  const glow = new THREE.PointLight('#ffd36a', 7, 5.5, 1.5);
  glow.position.set(0, 1.8, 0);
  group.add(glow);

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.68, 32),
    new THREE.MeshBasicMaterial({
      color: '#ffd36a',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  glowRing.position.set(0, 1.35, 0);
  group.add(glowRing);

  return { group, secretDoorPivot };
}

function createGrandCeremonialStaircase(materials, centerX, rearZ) {
  const stairGroup = new THREE.Group();
  stairGroup.position.set(centerX, 0, rearZ);

  for (let s = 0; s < 12; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.26, 0.62),
      materials.carvedStone
    );
    step.position.set(0, 0.24 + s * 0.24, 8.5 - s * 0.45);
    stairGroup.add(step);
  }

  const midLanding = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.42, 3.2),
    materials.carvedStone
  );
  midLanding.position.set(0, 3.0, 3.0);
  stairGroup.add(midLanding);

  for (const dir of [-1, 1]) {
    for (let u = 0; u < 8; u++) {
      const upperStep = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.28, 2.3),
        materials.carvedStone
      );
      upperStep.position.set(dir * (0.55 + u * 0.48), 3.05 + u * 0.28, 1.5);
      stairGroup.add(upperStep);
    }

    const upperRail = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.12, 0.12),
      materials.champagneGold
    );
    upperRail.position.set(dir * 2.25, 4.15, 2.74);
    upperRail.rotation.z = dir * Math.atan2(2.36, 3.5);
    stairGroup.add(upperRail);

    const lowerRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 6.2),
      materials.champagneGold
    );
    lowerRail.position.set(dir * 4.0, 1.72, 6.0);
    lowerRail.rotation.x = Math.atan2(2.84, 5.5);
    stairGroup.add(lowerRail);
  }

  const gallery = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.34, 2.2),
    materials.carvedStone
  );
  gallery.position.set(0, 5.36, 0);
  stairGroup.add(gallery);

  const galleryRail = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 0.12, 0.12),
    materials.champagneGold
  );
  galleryRail.position.set(0, 5.82, -1.15);
  stairGroup.add(galleryRail);

  for (let x = -5.8; x <= 5.8; x += 0.8) {
    const baluster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.065, 0.82, 8),
      materials.carvedStone
    );
    baluster.position.set(x, 5.57, -1.15);
    stairGroup.add(baluster);
  }

  return stairGroup;
}

/**
 * Builds the enterable Rear Corps-de-Logis containing:
 * - Central Grand Hall with vaulted columns, marble checkerboard floor, and swaying Chandelier
 * - East Bifurcated Ceremonial Staircase ascending to an upper mezzanine gallery
 * - West Library & Stained-Glass Gallery with walnut bookcases, Gothic lancets,
 *   Ornate Mirror, Hearth Fire, Secret Key, and Wax-Sealed Letter
 * - Animated hinged courtyard portal doors + rear garden French doors
 */
function createEnterablePalace(materials) {
  const palace = new THREE.Group();
  const centerX = -1.5;
  const hallW = 44.0;
  const hallH = 10.6;
  const frontZ = -12.6;
  const rearZ = -34.6;
  const midZ = (frontZ + rearZ) * 0.5; // -17.4
  const hallDepth = Math.abs(rearZ - frontZ); // 9.6

  // Checkered marble Grand Hall floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(hallW, 0.2, hallDepth + 0.4),
    materials.marbleFloor
  );
  floor.position.set(centerX, 0.06, midZ);
  palace.add(floor);

  // Front courtyard facade (z = frontZ) with central open portal X in [-3.4, +0.4]
  const leftFrontW = 12.1; // -17.0 .. -4.9 -> adjust cleanly
  const portalLeft = -3.45;
  const portalRight = 0.45;
  const leftSpan = portalLeft - (centerX - hallW * 0.5);
  const rightSpan = (centerX + hallW * 0.5) - portalRight;

  const frontWallLeft = new THREE.Mesh(
    new THREE.BoxGeometry(leftSpan, hallH, 0.75),
    materials.limestone
  );
  frontWallLeft.position.set(centerX - hallW * 0.5 + leftSpan * 0.5, hallH * 0.5, frontZ);
  palace.add(frontWallLeft);

  const frontWallRight = new THREE.Mesh(
    new THREE.BoxGeometry(rightSpan, hallH, 0.75),
    materials.limestone
  );
  frontWallRight.position.set(portalRight + rightSpan * 0.5, hallH * 0.5, frontZ);
  palace.add(frontWallRight);

  const portalWidth = portalRight - portalLeft; // 3.9
  const frontLintel = new THREE.Mesh(
    new THREE.BoxGeometry(portalWidth + 0.2, hallH - 4.8, 0.78),
    materials.limestone
  );
  frontLintel.position.set((portalLeft + portalRight) * 0.5, 4.8 + (hallH - 4.8) * 0.5, frontZ);
  palace.add(frontLintel);

  const frontArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.22, 8, 22, Math.PI),
    materials.carvedStone
  );
  frontArch.position.set((portalLeft + portalRight) * 0.5, 3.6, frontZ + 0.36);
  palace.add(frontArch);

  // Hinged Palace Double Doors (courtyard entrance into Grand Hall)
  const palaceLeftPivot = new THREE.Group();
  palaceLeftPivot.position.set(portalLeft + 0.08, 0.12, frontZ);
  const pLeftDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 4.4, 0.18),
    materials.darkOak
  );
  pLeftDoor.position.set(0.925, 2.2, 0);
  palaceLeftPivot.add(pLeftDoor);
  palace.add(palaceLeftPivot);

  const palaceRightPivot = new THREE.Group();
  palaceRightPivot.position.set(portalRight - 0.08, 0.12, frontZ);
  const pRightDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 4.4, 0.18),
    materials.darkOak
  );
  pRightDoor.position.set(-0.925, 2.2, 0);
  palaceRightPivot.add(pRightDoor);
  palace.add(palaceRightPivot);

  // Rear garden wall (z = rearZ) with open French archway to Reflecting Pool
  const rearWallLeft = new THREE.Mesh(
    new THREE.BoxGeometry(leftSpan, hallH, 0.75),
    materials.limestone
  );
  rearWallLeft.position.set(centerX - hallW * 0.5 + leftSpan * 0.5, hallH * 0.5, rearZ);
  palace.add(rearWallLeft);

  const secretDoorLeftX = SECRET_CHAMBER_CENTER_X - SECRET_CHAMBER_DOOR_WIDTH * 0.5;
  const secretDoorRightX = SECRET_CHAMBER_CENTER_X + SECRET_CHAMBER_DOOR_WIDTH * 0.5;
  const rearWallRightSpan = secretDoorLeftX - portalRight;
  const rearWallRightOuterSpan = centerX + hallW * 0.5 - secretDoorRightX;

  const rearWallRight = new THREE.Mesh(
    new THREE.BoxGeometry(rearWallRightSpan, hallH, 0.75),
    materials.limestone
  );
  rearWallRight.position.set(
    portalRight + rearWallRightSpan * 0.5,
    hallH * 0.5,
    rearZ
  );
  palace.add(rearWallRight);

  const rearWallRightOuter = new THREE.Mesh(
    new THREE.BoxGeometry(rearWallRightOuterSpan, hallH, 0.75),
    materials.limestone
  );
  rearWallRightOuter.position.set(
    secretDoorRightX + rearWallRightOuterSpan * 0.5,
    hallH * 0.5,
    rearZ
  );
  palace.add(rearWallRightOuter);

  const secretDoorLintel = new THREE.Mesh(
    new THREE.BoxGeometry(SECRET_CHAMBER_DOOR_WIDTH + 0.2, hallH - 4.8, 0.78),
    materials.limestone
  );
  secretDoorLintel.position.set(
    SECRET_CHAMBER_CENTER_X,
    4.8 + (hallH - 4.8) * 0.5,
    rearZ
  );
  palace.add(secretDoorLintel);

  const rearLintel = new THREE.Mesh(
    new THREE.BoxGeometry(portalWidth + 0.2, hallH - 4.7, 0.78),
    materials.limestone
  );
  rearLintel.position.set((portalLeft + portalRight) * 0.5, 4.7 + (hallH - 4.7) * 0.5, rearZ);
  palace.add(rearLintel);

  const gardenDoorLeftPivot = new THREE.Group();
  gardenDoorLeftPivot.position.set(portalLeft + 0.08, 0.12, rearZ);
  const gLeftDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 4.3, 0.14),
    materials.darkOak
  );
  gLeftDoor.position.set(0.925, 2.15, 0);
  gardenDoorLeftPivot.add(gLeftDoor);
  palace.add(gardenDoorLeftPivot);

  const gardenDoorRightPivot = new THREE.Group();
  gardenDoorRightPivot.position.set(portalRight - 0.08, 0.12, rearZ);
  const gRightDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 4.3, 0.14),
    materials.darkOak
  );
  gRightDoor.position.set(-0.925, 2.15, 0);
  gardenDoorRightPivot.add(gRightDoor);
  palace.add(gardenDoorRightPivot);

  // End walls (West & East)
  for (const ex of [centerX - hallW * 0.5, centerX + hallW * 0.5]) {
    const endWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, hallH, hallDepth),
      materials.limestone
    );
    endWall.position.set(ex, hallH * 0.5, midZ);
    palace.add(endWall);
  }

  // Exterior windows, dormers, and pitched slate roof over the hollow Grand Hall
  const wingWindowXs = [-20.0, -16.0, -12.0, -8.0, 5.0, 9.0, 13.0, 17.0];
  for (const wx of wingWindowXs) {
    for (const wz of [frontZ - 0.39, rearZ + 0.39]) {
      const isFront = wz > midZ;
      if (
        !isFront &&
        wx >= SECRET_CHAMBER_CENTER_X - 5 &&
        wx <= SECRET_CHAMBER_CENTER_X + 5
      ) {
        continue;
      }
      const upperWin = createMullionedWindow(materials, 1.05, 2.25);
      upperWin.position.set(wx, 7.4, isFront ? frontZ + 0.39 : rearZ - 0.39);
      upperWin.rotation.y = isFront ? 0 : Math.PI;
      palace.add(upperWin);

      const lowerWin = createMullionedWindow(materials, 1.05, 2.2);
      lowerWin.position.set(wx, 2.6, isFront ? frontZ + 0.39 : rearZ - 0.39);
      lowerWin.rotation.y = isFront ? 0 : Math.PI;
      palace.add(lowerWin);

      const dormer = createDormer(materials, 1.2, 1.9);
      dormer.position.set(wx, hallH + 0.25, isFront ? frontZ + 0.7 : rearZ - 0.7);
      dormer.rotation.y = isFront ? 0 : Math.PI;
      palace.add(dormer);
    }
  }

  // Coffered / pitched roof enclosure
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 0.6, 0.45, hallDepth + 0.6),
    materials.carvedStone
  );
  cornice.position.set(centerX, hallH, midZ);
  palace.add(cornice);

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-(hallDepth + 0.8) * 0.52, 0);
  roofShape.lineTo(0, 5.8);
  roofShape.lineTo((hallDepth + 0.8) * 0.52, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: hallW + 0.6,
    bevelEnabled: false
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(centerX - (hallW + 0.6) * 0.5, hallH + 0.2, midZ);
  const palaceRoof = new THREE.Mesh(roofGeo, materials.slateRoof);
  palace.add(palaceRoof);

  for (const cx of [-15.0, 12.0]) {
    const ch = createChimney(materials, 3.6);
    ch.position.set(cx, hallH + 4.4, midZ);
    palace.add(ch);
  }

  // Interior Fluted Colonnade & Ribbed Stone Vault Arches (rear columns skip staircase bay)
  for (const cx of [-20.0, -15.0, -10.0, -5.0, 2.5, 7.5, 12.5, 17.0]) {
    for (const cz of [frontZ - 1.4, rearZ + 1.4]) {
      if (cz < midZ && (cx === -5.0 || cx === 2.5)) continue;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 7.8, 12),
        materials.carvedStone
      );
      col.position.set(cx, 3.9, cz);
      palace.add(col);
    }
    const vaultRib = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.18, 8, 18, Math.PI),
      materials.carvedStone
    );
    vaultRib.rotation.y = Math.PI / 2;
    vaultRib.position.set(cx, 7.6, midZ);
    palace.add(vaultRib);
  }

  // Tapestries along inner walls
  for (const tx of [-5.2, 2.2]) {
    const drape = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 3.8, 0.08),
      materials.tapestry
    );
    drape.position.set(tx, 5.2, rearZ + 0.44);
    palace.add(drape);
  }

  // Grand Hearth Fireplace & Flickering Flame (at x = -6.5, rear inner wall)
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(-6.5, 0.12, rearZ + 0.68);
  const mantel = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 2.6, 0.8),
    materials.carvedStone
  );
  mantel.position.y = 1.3;
  hearthGroup.add(mantel);
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.5, 0.6),
    materials.wroughtIron
  );
  firebox.position.set(0, 0.85, 0.16);
  hearthGroup.add(firebox);
  const hearthFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 0.95, 8),
    materials.candleFlame
  );
  hearthFlame.position.set(0, 0.65, 0.25);
  hearthGroup.add(hearthFlame);
  palace.add(hearthGroup);

  // Suspended Animated Gilt Chandeliers in the Grand Hall
  const chandelierPivot = new THREE.Group();
  chandelierPivot.position.set(centerX, 10.2, midZ);
  chandelierPivot.add(createChandelier(materials, 14, 1));
  palace.add(chandelierPivot);

  for (const side of [-1, 1]) {
    const sideChandelier = new THREE.Group();
    sideChandelier.position.set(centerX + side * 8.5, 9.7, midZ);
    sideChandelier.add(createChandelier(materials, 10, 0.72));
    palace.add(sideChandelier);
  }

  // Grand bifurcated ceremonial staircase at the rear center of the hall
  const stairGroup = createGrandCeremonialStaircase(materials, centerX, rearZ);
  palace.add(stairGroup);

  // Ground-floor Library entered directly from the left courtyard (clear of West Wing & Secret Garden)
  const library = createLibraryWing(materials);
  library.group.position.set(-24.5, 0, -7.5);
  palace.add(library.group);

  // Small dark secret chamber behind the Grand Hall, entered from the rear palace
  const secretRoom = createSecretRoom(materials);
  secretRoom.group.position.set(SECRET_CHAMBER_CENTER_X, 0, -36.5);
  palace.add(secretRoom.group);

  return {
    group: palace,
    palaceLeftPivot,
    palaceRightPivot,
    gardenDoorLeftPivot,
    gardenDoorRightPivot,
    libraryDoorPivot: library.libraryDoorPivot,
    secretDoorPivot: secretRoom.secretDoorPivot,
    mirrorReflector: library.mirrorReflector,
    chandelierPivot,
    hearthFlame
  };
}

/**
 * Builds the East Royal Conservatory / Orangerie Pavilion & Celestial Astrolabe
 * connected through the open East Courtyard Wing archway (X = +13.8, Z = -2.5).
 */
function createEastConservatory(materials) {
  const group = new THREE.Group();
  const centerX = 25.0;
  const centerZ = -2.5;
  group.position.set(centerX, 0, centerZ);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.22, 12.2),
    materials.marbleFloor
  );
  floor.position.y = 0.05;
  group.add(floor);

  // Corner carved stone piers & low perimeter balustrade
  for (const px of [-5.6, 5.6]) {
    for (const pz of [-5.6, 5.6]) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 6.2, 0.9),
        materials.carvedStone
      );
      pier.position.set(px, 3.1, pz);
      group.add(pier);
    }
  }

  // North & South stone-and-glass walls
  for (const pz of [-5.6, 5.6]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 1.35, 0.45),
      materials.limestone
    );
    wall.position.set(0, 0.7, pz);
    group.add(wall);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(10.2, 4.4),
      materials.warmWindow
    );
    glass.position.set(0, 3.55, pz);
    if (pz > 0) glass.rotation.y = Math.PI;
    glass.userData.noShadow = true;
    group.add(glass);
  }

  // East wall with tall stained-glass centerpiece
  const eastWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 1.35, 10.6),
    materials.limestone
  );
  eastWall.position.set(5.6, 0.7, 0);
  group.add(eastWall);

  const eastGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(10.0, 4.4),
    materials.stainedGlass
  );
  eastGlass.rotation.y = -Math.PI / 2;
  eastGlass.position.set(5.6, 3.55, 0);
  eastGlass.userData.noShadow = true;
  group.add(eastGlass);

  // Arched roof cornice & glass cupola
  const roofFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 6.8, 2.2, 4),
    materials.slateRoof
  );
  roofFrame.rotation.y = Math.PI / 4;
  roofFrame.position.y = 7.2;
  group.add(roofFrame);

  const cupola = new THREE.Mesh(
    new THREE.ConeGeometry(2.4, 2.6, 8),
    materials.champagneGold
  );
  cupola.position.y = 9.2;
  group.add(cupola);

  // 4 Citrus / Topiary Planters
  for (const px of [-3.6, 3.6]) {
    for (const pz of [-3.6, 3.6]) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.4, 0.75, 10),
        materials.carvedStone
      );
      pot.position.set(px, 0.45, pz);
      group.add(pot);

      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.7, 1),
        materials.foliageSage
      );
      bush.position.set(px, 1.3, pz);
      group.add(bush);
    }
  }

  // Central Gilded Celestial Astrolabe Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.75, 1.15, 12),
    materials.carvedStone
  );
  pedestal.position.y = 0.6;
  group.add(pedestal);

  const astrolabe = new THREE.Group();
  astrolabe.position.y = 1.9;
  for (const [rx, ry, r] of [
    [0, 0, 0.62],
    [Math.PI / 3, Math.PI / 5, 0.5],
    [-Math.PI / 4, Math.PI / 2, 0.38]
  ]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.035, 8, 24),
      materials.champagneGold
    );
    ring.rotation.set(rx, ry, 0);
    astrolabe.add(ring);
  }
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    materials.candleFlame
  );
  astrolabe.add(core);
  group.add(astrolabe);

  const astroLight = new THREE.PointLight('#ffd685', 8, 12, 1.5);
  astroLight.position.set(0, 3.4, 0);
  group.add(astroLight);

  return { group, astrolabe };
}

/**
 * Builds the garden-facing illuminated facade stairs descending to the reflecting pool terrace.
 */
function createGardenFacadeExtension(materials) {
  const ext = new THREE.Group();

  const spireTower = createLoireTower(materials, {
    radius: 2.0,
    height: 14.2,
    roofHeight: 6.4,
    hasLantern: false,
    windowAngles: [Math.PI]
  });
  spireTower.position.set(-5.8, 0, -36.8);
  ext.add(spireTower);

  const spireTowerR = createLoireTower(materials, {
    radius: 2.0,
    height: 14.2,
    roofHeight: 6.4,
    hasLantern: false,
    windowAngles: [Math.PI]
  });
  spireTowerR.position.set(2.8, 0, -36.8);
  ext.add(spireTowerR);

  // Open grand terrace landing outside the French garden doors (z = -34.6 .. -38.4)
  const landing = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.35, 3.8),
    materials.carvedStone
  );
  landing.position.set(-1.5, 0.15, -36.5);
  ext.add(landing);

  for (let s = 0; s < 5; s++) {
    const stepW = 5.4 + s * 0.55;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepW, 0.18, 0.72),
      materials.carvedStone
    );
    step.userData.noShadow = true;
    step.position.set(-1.5, 0.25 - s * 0.06, -38.7 - s * 0.65);
    ext.add(step);
  }

  return ext;
}

/**
 * Builds the tiered courtyard limestone fountain with animated water plume.
 */
function createCourtyardFountain(materials) {
  const fountain = new THREE.Group();

  const outerRim = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.0, 0.65, 32),
    materials.carvedStone
  );
  outerRim.position.y = 0.32;
  fountain.add(outerRim);

  const basinWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 0.55, 32),
    materials.water
  );
  basinWater.position.y = 0.42;
  fountain.add(basinWater);

  const lowerPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.78, 1.75, 16),
    materials.carvedStone
  );
  lowerPedestal.position.y = 1.18;
  fountain.add(lowerPedestal);

  const lowerBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 0.62, 0.4, 24),
    materials.carvedStone
  );
  lowerBowl.position.y = 2.08;
  fountain.add(lowerBowl);

  const upperPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.44, 1.3, 16),
    materials.carvedStone
  );
  upperPedestal.position.y = 2.85;
  fountain.add(upperPedestal);

  const upperBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.34, 0.32, 24),
    materials.carvedStone
  );
  upperBowl.position.y = 3.55;
  fountain.add(upperBowl);

  const waterPlume = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.42, 1.35, 16),
    materials.fountainWater
  );
  waterPlume.position.y = 4.15;
  fountain.add(waterPlume);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 12),
    materials.champagneGold
  );
  finial.position.y = 4.7;
  fountain.add(finial);

  return { group: fountain, waterPlume, finial };
}

/**
 * Assembles the unified finely detailed Loire château with openable gates, open vaulted
 * passages, enterable interior Grand Hall / Staircase / Stained-Glass Library, and courtyard.
 */
export function buildLoireChateau(materials) {
  const root = new THREE.Group();

  // Twin machicolated gatehouse towers flanking the open central portal
  const leftGateTower = createLoireTower(materials, {
    radius: 3.3,
    height: 12.6,
    roofHeight: 7.8,
    windowAngles: [0.18]
  });
  leftGateTower.position.set(-5.1, 0, 11.2);
  root.add(leftGateTower);

  const rightGateTower = createLoireTower(materials, {
    radius: 3.3,
    height: 12.6,
    roofHeight: 7.8,
    windowAngles: [-0.18]
  });
  rightGateTower.position.set(5.1, 0, 11.2);
  root.add(rightGateTower);

  for (const cx of [-6.6, 6.6]) {
    const gateChimney = createChimney(materials, 4.4);
    gateChimney.position.set(cx, 15.2, 9.8);
    root.add(gateChimney);
  }

  const gatehouse = createGatehouseBridge(materials);
  root.add(gatehouse.group);

  // Asymmetric left & right front wings
  const leftFrontWing = createChateauWing(materials, {
    width: 12.6,
    height: 9.4,
    depth: 5.2,
    roofHeight: 5.0,
    windowCount: 4,
    hasDormers: true,
    roofMaterial: materials.weatheredSlate
  });
  leftFrontWing.position.set(-14.2, 0, 9.4);
  leftFrontWing.rotation.y = 0.06;
  root.add(leftFrontWing);

  const farLeftTurret = createLoireTower(materials, {
    radius: 2.85,
    height: 13.6,
    roofHeight: 8.1,
    hasLantern: true,
    hasSideTurret: true,
    windowAngles: [-0.45, 1.3]
  });
  farLeftTurret.position.set(-21.0, 0, 8.2);
  root.add(farLeftTurret);

  const rightFrontWing = createChateauWing(materials, {
    width: 7.2,
    height: 8.2,
    depth: 5.0,
    roofHeight: 4.3,
    windowCount: 2,
    hasDormers: true,
    chimneyOffsets: [0]
  });
  rightFrontWing.position.set(11.6, 0, 9.4);
  rightFrontWing.rotation.y = -0.08;
  root.add(rightFrontWing);

  const farRightTurret = createLoireTower(materials, {
    radius: 2.7,
    height: 10.6,
    roofHeight: 6.3,
    hasLantern: false,
    windowAngles: [0.3]
  });
  farRightTurret.position.set(15.6, 0, 8.8);
  root.add(farRightTurret);

  // West Courtyard Wing (spanning z = +6.5 to -12.5, open archways at bay 1 (z = +1.5 Balcony) and bay 3 (z = -6.5 Garden))
  const westCourtyardWing = createChateauWing(materials, {
    width: 20.0,
    height: 9.8,
    depth: 5.2,
    roofHeight: 5.2,
    windowCount: 5,
    hasDormers: true,
    hasLoggia: true,
    openBayIndices: [1, 3],
    roofMaterial: materials.weatheredSlate
  });
  westCourtyardWing.rotation.y = Math.PI / 2;
  westCourtyardWing.position.set(-16.8, 0, -2.5);
  root.add(westCourtyardWing);

  // East Courtyard Wing with arched loggia and open central bay (Z = -2.5) to Conservatory
  const eastCourtyardWing = createChateauWing(materials, {
    width: 20.0,
    height: 9.8,
    depth: 5.2,
    roofHeight: 5.2,
    windowCount: 5,
    hasDormers: true,
    hasLoggia: true,
    openBayIndices: [2]
  });
  eastCourtyardWing.rotation.y = -Math.PI / 2;
  eastCourtyardWing.position.set(13.8, 0, -2.5);
  root.add(eastCourtyardWing);

  // East Royal Conservatory Pavilion
  const conservatory = createEastConservatory(materials);
  root.add(conservatory.group);

  // Octagonal courtyard stair turret
  const courtyardStairTurret = createLoireTower(materials, {
    radius: 1.8,
    height: 12.2,
    roofHeight: 5.8,
    windowAngles: [0.6, -0.6]
  });
  courtyardStairTurret.position.set(-13.8, 0, -11.6);
  root.add(courtyardStairTurret);

  // Enterable Rear Corps-de-Logis (Grand Hall, Ceremonial Staircase, Library)
  const palace = createEnterablePalace(materials);
  root.add(palace.group);

  // Rear corner towers flanking the garden facade (aligned with rearZ = -34.6)
  const rearLeftTower = createLoireTower(materials, {
    radius: 3.3,
    height: 13.8,
    roofHeight: 7.8,
    hasLantern: true,
    windowAngles: [Math.PI, -1.4]
  });
  rearLeftTower.position.set(-23.8, 0, -34.6);
  root.add(rearLeftTower);

  const rearRightTower = createLoireTower(materials, {
    radius: 3.3,
    height: 13.8,
    roofHeight: 7.8,
    hasLantern: false,
    windowAngles: [Math.PI, 1.4]
  });
  rearRightTower.position.set(20.8, 0, -34.6);
  root.add(rearRightTower);

  // Garden facade spires & terrace steps
  root.add(createGardenFacadeExtension(materials));

  // Courtyard centerpiece fountain
  const fountain = createCourtyardFountain(materials);
  fountain.group.position.set(-1.5, 0, -2.2);
  root.add(fountain.group);

  enableShadows(root, true, true);

  // Door & bridge animation state
  const doorState = {
    gateOpen: false,
    palaceOpen: false,
    gardenDoorsOpen: false,
    libraryOpen: false,
    secretRoomOpen: false
  };

  function setDoorState({
    gateOpen,
    palaceOpen,
    gardenDoorsOpen,
    libraryOpen,
    secretRoomOpen
  } = {}) {
    if (typeof gateOpen === 'boolean' && gateOpen !== doorState.gateOpen) {
      doorState.gateOpen = gateOpen;
      gsap.to(gatehouse.gateLeftPivot.rotation, {
        y: gateOpen ? 1.4 : 0,
        duration: 1.2,
        ease: 'power2.inOut'
      });
      gsap.to(gatehouse.gateRightPivot.rotation, {
        y: gateOpen ? -1.4 : 0,
        duration: 1.2,
        ease: 'power2.inOut'
      });
      gsap.to(gatehouse.drawbridgePivot.rotation, {
        x: gateOpen ? 0 : -0.26,
        duration: 1.1,
        ease: 'power2.out'
      });
    }

    if (typeof palaceOpen === 'boolean' && palaceOpen !== doorState.palaceOpen) {
      doorState.palaceOpen = palaceOpen;
      gsap.to(palace.palaceLeftPivot.rotation, {
        y: palaceOpen ? 1.42 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
      gsap.to(palace.palaceRightPivot.rotation, {
        y: palaceOpen ? -1.42 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
    }

    if (typeof gardenDoorsOpen === 'boolean' && gardenDoorsOpen !== doorState.gardenDoorsOpen) {
      doorState.gardenDoorsOpen = gardenDoorsOpen;
      gsap.to(palace.gardenDoorLeftPivot.rotation, {
        y: gardenDoorsOpen ? -1.35 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
      gsap.to(palace.gardenDoorRightPivot.rotation, {
        y: gardenDoorsOpen ? 1.35 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
    }

    if (typeof libraryOpen === 'boolean' && libraryOpen !== doorState.libraryOpen) {
      doorState.libraryOpen = libraryOpen;
      gsap.to(palace.libraryDoorPivot.rotation, {
        y: libraryOpen ? -1.35 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
    }

    if (typeof secretRoomOpen === 'boolean' && secretRoomOpen !== doorState.secretRoomOpen) {
      doorState.secretRoomOpen = secretRoomOpen;
      gsap.to(palace.secretDoorPivot.rotation, {
        y: secretRoomOpen ? 1.35 : 0,
        duration: 1.1,
        ease: 'power2.inOut'
      });
    }
  }

  // Open main drawbridge slightly raised on boot for dramatic reveal, open on arrival
  gatehouse.drawbridgePivot.rotation.x = -0.26;

  function update(elapsed) {
    const pulse = 1 + Math.sin(elapsed * 3.4) * 0.06;
    fountain.waterPlume.scale.set(pulse, 1 + Math.sin(elapsed * 4.2) * 0.05, pulse);
    fountain.finial.rotation.y = elapsed * 0.45;

    // Gentle chandelier pendulum sway & hearth fire flicker inside Grand Hall
    palace.chandelierPivot.rotation.z = Math.sin(elapsed * 0.85) * 0.025;
    palace.chandelierPivot.rotation.x = Math.cos(elapsed * 0.65) * 0.015;
    const flicker = 0.92 + Math.sin(elapsed * 11.0) * 0.14 + Math.cos(elapsed * 7.3) * 0.08;
    palace.hearthFlame.scale.set(1, flicker, 1);

    // Slowly rotate the East Conservatory Celestial Astrolabe
    conservatory.astrolabe.rotation.y = elapsed * 0.55;
    conservatory.astrolabe.rotation.x = Math.sin(elapsed * 0.4) * 0.12;
  }

  function setMirrorEnabled(enabled) {
    if (palace.mirrorReflector) {
      palace.mirrorReflector.visible = Boolean(enabled);
    }
  }

  return {
    group: root,
    setDoorState,
    setMirrorEnabled,
    getDoorState: () => ({ ...doorState }),
    update
  };
}
