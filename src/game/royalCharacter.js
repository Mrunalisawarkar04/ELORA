import * as THREE from 'three';

export const ATTIRE_PALETTES = {
  sapphire: { primary: '#234268', secondary: '#162942', trim: '#d6b676', gem: '#6fb4ff' },
  crimson: { primary: '#7a2232', secondary: '#4d141e', trim: '#e0c080', gem: '#f27285' },
  emerald: { primary: '#225440', secondary: '#153629', trim: '#d6b676', gem: '#68d39b' },
  ivory: { primary: '#d8ccb8', secondary: '#a79880', trim: '#b49a69', gem: '#f7e5b7' }
};

/**
 * Builds an articulated 3D Prince or Princess character scaled to the ÉLORIA château (~1.85m tall).
 */
export function createRoyalCharacter({ role = 'prince', attire = 'sapphire' } = {}) {
  const root = new THREE.Group();
  const palette = ATTIRE_PALETTES[attire] || ATTIRE_PALETTES.sapphire;

  const materials = {
    fabricPrimary: new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.62,
      metalness: 0.08
    }),
    fabricSecondary: new THREE.MeshStandardMaterial({
      color: palette.secondary,
      roughness: 0.72,
      metalness: 0.06
    }),
    gold: new THREE.MeshStandardMaterial({
      color: palette.trim,
      roughness: 0.28,
      metalness: 0.84
    }),
    gem: new THREE.MeshStandardMaterial({
      color: palette.gem,
      emissive: palette.gem,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.2
    }),
    skin: new THREE.MeshStandardMaterial({
      color: '#efd1ba',
      roughness: 0.72,
      metalness: 0.02
    }),
    hair: new THREE.MeshStandardMaterial({
      color: role === 'princess' ? '#3d281c' : '#2a1d15',
      roughness: 0.78,
      metalness: 0.04
    }),
    boots: new THREE.MeshStandardMaterial({
      color: '#221914',
      roughness: 0.68,
      metalness: 0.08
    }),
    ring: new THREE.MeshBasicMaterial({
      color: '#d6ba84',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  };

  // Subtle golden footprint ring so the royal character stays legible in any mood
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.48, 32), materials.ring);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.03;
  root.add(auraRing);

  // Body pivot for bow/curtsy/breathing
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const upperBody = new THREE.Group();
  upperBody.position.y = 0.82;
  bodyPivot.add(upperBody);

  // Legs (visible for Prince, subtle stepping base for Princess)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.11, 0.8, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.11, 0.8, 0);

  if (role === 'prince') {
    for (const [legPivot] of [[leftLegPivot], [rightLegPivot]]) {
      const thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.072, 0.44, 10),
        materials.fabricSecondary
      );
      thigh.position.y = -0.22;
      legPivot.add(thigh);

      const boot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.078, 0.36, 10),
        materials.boots
      );
      boot.position.y = -0.58;
      legPivot.add(boot);

      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.08, 0.22),
        materials.boots
      );
      foot.position.set(0, -0.76, 0.04);
      legPivot.add(foot);
    }
    bodyPivot.add(leftLegPivot, rightLegPivot);
  } else {
    // Princess layered gown skirt
    const gownUnder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.44, 0.86, 20),
      materials.fabricSecondary
    );
    gownUnder.position.y = 0.44;
    bodyPivot.add(gownUnder);

    const gownOver = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.41, 0.8, 20, 1, false, 0.35, Math.PI * 1.65),
      materials.fabricPrimary
    );
    gownOver.position.y = 0.46;
    gownOver.rotation.y = Math.PI * 0.18;
    bodyPivot.add(gownOver);

    const hemTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.43, 0.022, 8, 28),
      materials.gold
    );
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.04;
    bodyPivot.add(hemTrim);

    // Small slippers peeking slightly
    for (const sx of [-0.1, 0.1]) {
      const slipper = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.06, 0.17),
        materials.gold
      );
      slipper.position.set(sx, 0.03, 0.12);
      bodyPivot.add(slipper);
    }
  }

  // Torso
  if (role === 'prince') {
    const tunic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.17, 0.56, 14),
      materials.fabricPrimary
    );
    tunic.position.y = 0.24;
    upperBody.add(tunic);

    const tunicSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.23, 0.24, 14),
      materials.fabricPrimary
    );
    tunicSkirt.position.y = -0.06;
    upperBody.add(tunicSkirt);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.182, 0.182, 0.06, 14),
      materials.gold
    );
    belt.position.y = 0.04;
    upperBody.add(belt);

    const sash = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.52, 0.31),
      materials.gold
    );
    sash.rotation.z = 0.48;
    sash.position.set(0, 0.26, 0.01);
    upperBody.add(sash);
  } else {
    const bodice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.135, 0.5, 16),
      materials.fabricPrimary
    );
    bodice.position.y = 0.24;
    upperBody.add(bodice);

    const waistRibbon = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.025, 8, 20),
      materials.gold
    );
    waistRibbon.rotation.x = Math.PI / 2;
    waistRibbon.position.y = 0.03;
    upperBody.add(waistRibbon);

    const collarGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.045, 0),
      materials.gem
    );
    collarGem.position.set(0, 0.42, 0.155);
    upperBody.add(collarGem);
  }

  // Flowing Royal Cape / Mantle
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.49, -0.13);
  const capeGeo = new THREE.BoxGeometry(role === 'prince' ? 0.44 : 0.48, 0.96, 0.035);
  capeGeo.translate(0, -0.48, -0.02);
  const capeMesh = new THREE.Mesh(capeGeo, materials.fabricSecondary);
  capePivot.add(capeMesh);

  const capeTrim = new THREE.Mesh(
    new THREE.BoxGeometry(role === 'prince' ? 0.45 : 0.49, 0.05, 0.042),
    materials.gold
  );
  capeTrim.position.set(0, -0.94, -0.02);
  capePivot.add(capeTrim);
  upperBody.add(capePivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.23, 0.46, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.23, 0.46, 0);

  for (const armPivot of [leftArmPivot, rightArmPivot]) {
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.052, 0.44, 10),
      materials.fabricPrimary
    );
    sleeve.position.y = -0.22;
    armPivot.add(sleeve);

    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.05, 10),
      materials.gold
    );
    cuff.position.y = -0.42;
    armPivot.add(cuff);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 10),
      materials.skin
    );
    hand.position.y = -0.48;
    armPivot.add(hand);
  }
  upperBody.add(leftArmPivot, rightArmPivot);

  // Neck & Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0);
  upperBody.add(headGroup);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.068, 0.12, 10),
    materials.skin
  );
  neck.position.y = 0.04;
  headGroup.add(neck);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 18, 16),
    materials.skin
  );
  head.position.y = 0.2;
  headGroup.add(head);

  // Hair & Royal Crown / Tiara
  if (role === 'prince') {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
      materials.hair
    );
    hairCap.position.set(0, 0.22, -0.015);
    hairCap.rotation.x = -0.18;
    headGroup.add(hairCap);

    const circlet = new THREE.Mesh(
      new THREE.TorusGeometry(0.135, 0.018, 8, 22),
      materials.gold
    );
    circlet.rotation.x = Math.PI / 2;
    circlet.position.y = 0.31;
    headGroup.add(circlet);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const point = new THREE.Mesh(
        new THREE.ConeGeometry(0.024, 0.075, 4),
        materials.gold
      );
      point.position.set(Math.sin(ang) * 0.13, 0.355, Math.cos(ang) * 0.13);
      headGroup.add(point);
    }
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.154, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68),
      materials.hair
    );
    hairCap.position.set(0, 0.21, -0.015);
    hairCap.rotation.x = -0.22;
    headGroup.add(hairCap);

    const chignon = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      materials.hair
    );
    chignon.position.set(0, 0.22, -0.15);
    headGroup.add(chignon);

    const tiaraBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.128, 0.014, 8, 22, Math.PI * 1.15),
      materials.gold
    );
    tiaraBand.rotation.x = Math.PI / 2;
    tiaraBand.rotation.z = -Math.PI * 0.075;
    tiaraBand.position.set(0, 0.315, 0.02);
    headGroup.add(tiaraBand);

    const tiaraSpire = new THREE.Mesh(
      new THREE.ConeGeometry(0.028, 0.09, 5),
      materials.gold
    );
    tiaraSpire.position.set(0, 0.365, 0.125);
    headGroup.add(tiaraSpire);

    const tiaraGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.024, 0),
      materials.gem
    );
    tiaraGem.position.set(0, 0.355, 0.145);
    headGroup.add(tiaraGem);
  }

  // Subtle expressive eyes facing +Z (forward in local character space)
  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      materials.boots
    );
    eye.position.set(ex, 0.21, 0.135);
    headGroup.add(eye);
  }

  // Shadows
  root.traverse((child) => {
    if (child.isMesh && child !== auraRing) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  // Emote state
  let emoteType = null;
  let emoteTimer = 0;
  let walkCycle = 0;

  function triggerEmote(type) {
    emoteType = type; // 'bow' | 'wave'
    emoteTimer = type === 'bow' ? 1.55 : 1.4;
  }

  function setAttire(nextAttire) {
    const p = ATTIRE_PALETTES[nextAttire] || ATTIRE_PALETTES.sapphire;
    materials.fabricPrimary.color.set(p.primary);
    materials.fabricSecondary.color.set(p.secondary);
    materials.gold.color.set(p.trim);
    materials.gem.color.set(p.gem);
    materials.gem.emissive.set(p.gem);
  }

  function update(delta, elapsed, { speed = 0, sprinting = false, airborne = false, crouching = false } = {}) {
    const isMoving = speed > 0.18;

    // Reset base transforms smoothly
    let targetUpperPitch = 0;
    let targetHeadPitch = 0;
    let targetBodyY = 0;
    let targetBodyScaleY = 1;
    let targetLeftArmX = 0;
    let targetRightArmX = 0;
    let targetRightArmZ = 0;
    let targetLeftArmZ = 0;
    let targetLeftLegX = 0;
    let targetRightLegX = 0;
    let targetCapePitch = 0.08;

    if (isMoving && !airborne) {
      const freq = crouching ? 6.2 : sprinting ? 11.5 : 7.5;
      walkCycle += delta * freq;
      const swing = Math.sin(walkCycle) * (crouching ? 0.28 : sprinting ? 0.62 : 0.42);
      targetLeftLegX = swing;
      targetRightLegX = -swing;
      targetLeftArmX = -swing * 0.78;
      targetRightArmX = swing * 0.78;
      targetBodyY = Math.abs(Math.sin(walkCycle)) * (crouching ? 0.02 : sprinting ? 0.055 : 0.03);
      targetUpperPitch = sprinting ? 0.09 : 0.04;
      targetCapePitch = (sprinting ? 0.42 : 0.24) + Math.sin(walkCycle * 2) * 0.04;
    } else if (airborne) {
      targetLeftLegX = -0.22;
      targetRightLegX = 0.18;
      targetLeftArmZ = -0.35;
      targetRightArmZ = 0.35;
      targetCapePitch = 0.36;
    } else {
      // Gentle idle breathing
      targetBodyY = Math.sin(elapsed * 2.1) * 0.012;
      targetCapePitch = 0.06 + Math.sin(elapsed * 1.7) * 0.025;
      targetLeftArmZ = -0.06;
      targetRightArmZ = 0.06;
    }

    // Bend / Crouch pose to slip underneath low gates
    if (crouching && !airborne) {
      targetBodyY -= 0.26;
      targetBodyScaleY = 0.74;
      targetUpperPitch = 0.66;
      targetHeadPitch = -0.45;
      targetLeftArmX += 0.25;
      targetRightArmX += 0.25;
      targetCapePitch = 0.32;
    }

    // Active royal emote overrides upper body
    if (emoteTimer > 0) {
      emoteTimer = Math.max(0, emoteTimer - delta);
      const progress = 1 - emoteTimer / (emoteType === 'bow' ? 1.55 : 1.4);
      const bell = Math.sin(progress * Math.PI);

      if (emoteType === 'bow') {
        if (role === 'prince') {
          targetUpperPitch = bell * 0.48;
          targetRightArmX = -bell * 0.75;
          targetRightArmZ = -bell * 0.55;
          targetLeftArmX = bell * 0.25;
        } else {
          // Graceful royal curtsy
          targetBodyY = -bell * 0.14;
          targetUpperPitch = bell * 0.22;
          targetLeftArmZ = -bell * 0.45;
          targetRightArmZ = bell * 0.45;
        }
      } else if (emoteType === 'wave') {
        targetRightArmX = -2.25 * Math.min(1, bell * 1.4);
        targetRightArmZ = 0.38 + Math.sin(progress * Math.PI * 6) * 0.26;
      }

      if (emoteTimer === 0) emoteType = null;
    }

    const lerpRate = Math.min(1, delta * 12);
    bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, targetBodyY, lerpRate);
    bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, targetBodyScaleY, lerpRate);
    upperBody.rotation.x = THREE.MathUtils.lerp(upperBody.rotation.x, targetUpperPitch, lerpRate);
    headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch, lerpRate);
    leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, targetLeftArmX, lerpRate);
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, targetRightArmX, lerpRate);
    leftArmPivot.rotation.z = THREE.MathUtils.lerp(leftArmPivot.rotation.z, targetLeftArmZ, lerpRate);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(rightArmPivot.rotation.z, targetRightArmZ, lerpRate);
    leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, targetLeftLegX, lerpRate);
    rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, targetRightLegX, lerpRate);
    capePivot.rotation.x = THREE.MathUtils.lerp(capePivot.rotation.x, targetCapePitch, lerpRate);

    // Subtle footprint ring pulse
    auraRing.material.opacity = 0.32 + Math.sin(elapsed * 2.5) * 0.08;
  }

  function dispose() {
    Object.values(materials).forEach((m) => m.dispose());
    root.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.dispose();
      }
    });
  }

  return {
    group: root,
    role,
    triggerEmote,
    setAttire,
    update,
    dispose
  };
}
