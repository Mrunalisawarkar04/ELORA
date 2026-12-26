/**
 * estateSimWorld.js
 * Exact collision-safe walkable world (with body-radius wall checks, bend/crouch gate passage,
 * extended East Conservatory, Secret Garden Wooden Gate, Library Mirror, Secret Key Chamber,
 * Reflecting Pool Gazebo, and Alpine Lake Pier), plus multi-step Royal Challenges.
 */

const IMG_GATE = new URL('../../assets/images/Grand entrance.png', import.meta.url).href;
const IMG_FOUNTAIN = new URL('../../assets/images/Fountain courtyard.png', import.meta.url).href;
const IMG_KEY = new URL('../../assets/images/a secret key.png', import.meta.url).href;
const IMG_LETTER = new URL('../../assets/images/Secret letter.png', import.meta.url).href;
const IMG_MIRROR = new URL('../../assets/images/Ornate_mirror.png', import.meta.url).href;
const IMG_GARDEN = new URL('../../assets/images/Secret garden.png', import.meta.url).href;
const IMG_BALCONY = new URL('../../assets/images/Balcony view.png', import.meta.url).href;
const IMG_LAKE = new URL('../../assets/images/Lake or waterside scenery.png', import.meta.url).href;
const IMG_POOL = new URL('../../assets/images/NIght-time chateau view.png', import.meta.url).href;
const IMG_STAIR = new URL('../../assets/images/Staircase interior.png', import.meta.url).href;

export const SIM_LOCATIONS = [
  {
    id: 'approach',
    index: '01',
    name: 'Approach Drive',
    subtitle: 'Beyond the Drawbridge',
    spawn: [0, 0.03, 29.5],
    facing: Math.PI
  },
  {
    id: 'gatehouse',
    index: '02',
    name: 'Grand Gatehouse',
    subtitle: 'Drawbridge & Twin Oak Doors',
    spawn: [0, 0.25, 17.5],
    facing: Math.PI,
    requires: { gateOpen: true }
  },
  {
    id: 'courtyard',
    index: '03',
    name: 'Inner Courtyard',
    subtitle: 'Tiered Fountain & Loggias',
    spawn: [3.4, 0.03, 1.2],
    facing: Math.PI * 0.8,
    requires: { gateOpen: true }
  },
  {
    id: 'grand-hall',
    index: '04',
    name: 'The Grand Hall',
    subtitle: 'Chandeliers, Hearth & Staircase',
    spawn: [-1.5, 0.16, -16.5],
    facing: Math.PI,
    requires: { gateOpen: true, palaceOpen: true }
  },
  {
    id: 'secret-room',
    index: '05',
    name: 'Secret Key Chamber',
    subtitle: 'Hidden Vault Behind Grand Hall',
    spawn: [10.0, 0.16, -32.2],
    facing: Math.PI,
    requires: { gateOpen: true, palaceOpen: true, secretRoomOpen: true }
  },
  {
    id: 'library',
    index: '06',
    name: 'Forgotten Library',
    subtitle: 'Sealed Letter & Ornate Mirror',
    spawn: [-20.8, 0.16, -7.5],
    facing: -Math.PI / 2,
    requires: { gateOpen: true, libraryOpen: true }
  },
  {
    id: 'secret-garden',
    index: '07',
    name: 'Secret Rose Garden',
    subtitle: 'Wooden Gate, Birdbath & Blooms',
    spawn: [-36.8, 0.1, -2.5],
    facing: Math.PI,
    requires: { gateOpen: true, lakeGateOpen: true }
  },
  {
    id: 'conservatory',
    index: '08',
    name: 'Royal Conservatory',
    subtitle: 'East Pavilion & Celestial Astrolabe',
    spawn: [22.2, 0.16, -2.5],
    facing: Math.PI / 2,
    requires: { gateOpen: true }
  },
  {
    id: 'balcony',
    index: '09',
    name: 'Balcony Overlook',
    subtitle: 'Cliffside Alpine Panorama',
    spawn: [-23.0, 5.65, 1.5],
    facing: -Math.PI / 2,
    requires: { gateOpen: true }
  },
  {
    id: 'waterside',
    index: '10',
    name: 'Alpine Lake Pier',
    subtitle: 'Cliff Promenade & Boathouse',
    spawn: [-55.5, -6.85, 0.8],
    facing: -Math.PI / 2,
    requires: { gateOpen: true }
  },
  {
    id: 'twilight-reflection',
    index: '11',
    name: 'Reflecting Pool & Gazebo',
    subtitle: 'North Parterre & Moonlight Shrine',
    spawn: [-1.5, 0.02, -45.0],
    facing: Math.PI,
    requires: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: true }
  }
];

export const ROYAL_CHALLENGES = [
  {
    id: 'gatehouse',
    step: '01',
    title: 'Align the Gatehouse Seal',
    shortTitle: 'Gate Seal',
    puzzleType: 'seal-lock',
    hint: 'Walk to the Grand Gatehouse (E or Ctrl+G) and align the 3 royal crown rings to lower the drawbridge.',
    locationId: 'gatehouse',
    pos: [0, 0.25, 14.6],
    rewardPoise: 20,
    image: IMG_GATE,
    lore: 'The three heraldic crown rings click into place—lowering the oak drawbridge across the moat.'
  },
  {
    id: 'fountain',
    step: '02',
    title: 'Courtyard Fountain Melody',
    shortTitle: 'Fountain Chime',
    puzzleType: 'fountain-melody',
    hint: 'Approach the Courtyard Fountain (E) and repeat the 3-note golden water chime sequence.',
    locationId: 'courtyard',
    pos: [-1.5, 0.03, -2.2],
    rewardPoise: 20,
    image: IMG_FOUNTAIN,
    lore: 'Golden water chimes echo through the courtyard as the fountain blesses your journey.'
  },
  {
    id: 'key',
    step: '03',
    title: 'Unlock the Secret Key Vault',
    shortTitle: 'Secret Key',
    puzzleType: 'key-glyph',
    hint: 'Enter the Grand Hall, open the East Rear Secret Door (10, -34.4), and claim the Secret Key.',
    locationId: 'secret-room',
    pos: [10.0, 0.16, -36.5],
    rewardPoise: 25,
    image: IMG_KEY,
    lore: 'Inside the hidden dark chamber, the Secret Golden Key gleams upon its stone pedestal.'
  },
  {
    id: 'letter',
    step: '04',
    title: 'Decode the Wax-Sealed Letter',
    shortTitle: 'Sealed Letter',
    puzzleType: 'letter-cipher',
    hint: 'Open the West Library Door (-19.5, -7.5) and decode the Wax-Sealed Letter on the reading table.',
    locationId: 'library',
    pos: [-24.5, 0.16, -7.5],
    rewardPoise: 25,
    image: IMG_LETTER,
    lore: 'The decoded crimson parchment reads: "Bow before the Ornate Mirror, then pass the Wooden Garden Gate."'
  },
  {
    id: 'mirror',
    step: '05',
    title: 'Awaken the Ornate Mirror',
    shortTitle: 'Ornate Mirror',
    puzzleType: 'mirror-bow',
    hint: 'Stand before the reflective Ornate Mirror (-28.5, -7.5) and perform a Royal Bow/Curtsy (B) or press E.',
    locationId: 'library',
    pos: [-28.0, 0.16, -7.5],
    rewardPoise: 30,
    image: IMG_MIRROR,
    lore: 'Your reflection bows back inside the gilded frame, unlocking the ancient blessing of Éloria.'
  },
  {
    id: 'rose',
    step: '06',
    title: 'Secret Garden Wooden Gate & Blooms',
    shortTitle: 'Garden Blooms',
    puzzleType: 'garden-blooms',
    hint: 'Open the Wooden Gate at (-36.8, +1.0) with Ctrl+G/E OR Bend (X) to slip under it, then gather blooms!',
    locationId: 'secret-garden',
    pos: [-37.3, 0.1, -6.5],
    rewardPoise: 30,
    image: IMG_GARDEN,
    lore: 'Past the wooden garden gate, Crimson Rose, Moonlight Lavender, and White Camellia crown the birdbath.'
  },
  {
    id: 'conservatory',
    step: '07',
    title: 'Calibrate the East Astrolabe',
    shortTitle: 'Astrolabe',
    puzzleType: 'astrolabe',
    hint: 'Cross through the East Courtyard Archway into the Royal Conservatory and align the Celestial Astrolabe.',
    locationId: 'conservatory',
    pos: [25.0, 0.16, -2.5],
    rewardPoise: 25,
    image: IMG_STAIR,
    lore: 'Sun, Moon, and Star rings lock into celestial harmony beneath the Conservatory cupola.'
  },
  {
    id: 'lantern',
    step: '08',
    title: 'Balcony & Alpine Lake Pier',
    shortTitle: 'Lake Pier',
    puzzleType: 'pier-bell',
    hint: 'Visit the Balcony Overlook, then walk the West Cliff Promenade down to the Pier (-56, +0.8).',
    locationId: 'waterside',
    pos: [-56.2, -6.85, 0.8],
    rewardPoise: 25,
    image: IMG_LAKE,
    lore: 'The pier lantern bell rings softly across the alpine water beside the moored wooden rowboat.'
  },
  {
    id: 'pool',
    step: '09',
    title: 'Moonlight Gazebo Grand Finale',
    shortTitle: 'Gazebo Finale',
    puzzleType: 'gazebo-finale',
    hint: 'Exit the Grand Hall French Doors, walk around the Reflecting Pool to the North Gazebo (-1.5, -82.5).',
    locationId: 'twilight-reflection',
    pos: [-1.5, 0.12, -82.5],
    rewardPoise: 35,
    image: IMG_POOL,
    lore: 'Golden light crowns the Moonlight Gazebo, reflected in full splendour across Éloria.'
  }
];

export const INTERACTABLES = [
  {
    id: 'gatehouse-doors',
    type: 'door',
    doorKey: 'gateOpen',
    challengeId: 'gatehouse',
    pos: [0, 0.25, 14.6],
    radius: 3.8,
    labelOpen: 'Unlock & Lower Drawbridge',
    labelClose: 'Raise Drawbridge & Close Gates',
    title: 'Grand Gatehouse'
  },
  {
    id: 'fountain-wish',
    type: 'challenge',
    challengeId: 'fountain',
    pos: [-1.5, 0.03, -2.2],
    radius: 4.5,
    label: 'Play Courtyard Fountain Chime',
    doneLabel: 'Replay Fountain Melody (+Energy)',
    energyDelta: 25,
    title: 'Courtyard Fountain'
  },
  {
    id: 'palace-doors',
    type: 'door',
    doorKey: 'palaceOpen',
    pos: [-1.5, 0.16, -12.6],
    radius: 3.4,
    labelOpen: 'Open Grand Palace Doors',
    labelClose: 'Close Grand Palace Doors',
    title: 'Palace Portal'
  },
  {
    id: 'hearth-fire',
    type: 'activity',
    pos: [-6.5, 0.16, -33.0],
    radius: 3.2,
    label: 'Warm by the Grand Hearth',
    energyDelta: 50,
    poiseDelta: 8,
    title: 'Grand Hearth',
    message: 'Warmth from the crackling hearth restores your Energy beneath the stone vaults.'
  },
  {
    id: 'secret-room-door',
    type: 'door',
    doorKey: 'secretRoomOpen',
    pos: [10.0, 0.16, -34.4],
    radius: 3.0,
    labelOpen: 'Open Secret Chamber Door',
    labelClose: 'Close Secret Chamber Door',
    title: 'Secret Chamber Door'
  },
  {
    id: 'secret-key',
    type: 'challenge',
    challengeId: 'key',
    pos: [10.0, 0.16, -36.5],
    radius: 2.6,
    label: 'Claim the Secret Key',
    doneLabel: 'Inspect Secret Key',
    energyDelta: 15,
    title: 'Secret Golden Key'
  },
  {
    id: 'library-door',
    type: 'door',
    doorKey: 'libraryOpen',
    pos: [-19.5, 0.16, -7.5],
    radius: 3.2,
    labelOpen: 'Open Forgotten Library Door',
    labelClose: 'Close Forgotten Library Door',
    title: 'Library Door'
  },
  {
    id: 'sealed-letter',
    type: 'challenge',
    challengeId: 'letter',
    pos: [-24.5, 0.16, -7.5],
    radius: 2.8,
    label: 'Decode the Wax-Sealed Letter',
    doneLabel: 'Re-read Sealed Letter',
    energyDelta: 10,
    title: 'Wax-Sealed Letter'
  },
  {
    id: 'gilded-mirror',
    type: 'challenge',
    challengeId: 'mirror',
    pos: [-28.0, 0.16, -7.5],
    radius: 2.9,
    label: 'Awaken Ornate Mirror (Bow B or E)',
    doneLabel: 'Gaze into Ornate Mirror',
    energyDelta: 15,
    title: 'Ornate Gilded Mirror'
  },
  {
    id: 'garden-wooden-gate',
    type: 'door',
    doorKey: 'lakeGateOpen',
    pos: [-36.8, 0.1, 1.0],
    radius: 3.4,
    labelOpen: 'Open Secret Garden Wooden Gate (or Bend X)',
    labelClose: 'Close Secret Garden Wooden Gate',
    title: 'Secret Garden Wooden Gate'
  },
  {
    id: 'garden-rose',
    type: 'challenge',
    challengeId: 'rose',
    pos: [-37.3, 0.1, -6.5],
    radius: 3.6,
    label: 'Arrange 3 Garden Blooms at Birdbath',
    doneLabel: 'Rest by the Birdbath (+Energy)',
    energyDelta: 35,
    title: 'Secret Garden Birdbath'
  },
  {
    id: 'conservatory-astrolabe',
    type: 'challenge',
    challengeId: 'conservatory',
    pos: [25.0, 0.16, -2.5],
    radius: 3.4,
    label: 'Calibrate Celestial Astrolabe',
    doneLabel: 'Inspect Celestial Astrolabe',
    energyDelta: 20,
    title: 'Celestial Astrolabe'
  },
  {
    id: 'balcony-vista',
    type: 'activity',
    pos: [-23.2, 5.65, 1.5],
    radius: 3.2,
    label: 'Survey Alpine Lake from Balcony',
    energyDelta: 20,
    poiseDelta: 15,
    title: 'Balcony Overlook',
    message: 'Mountain air sweeps across the stone balustrade overlooking the crystal lake.'
  },
  {
    id: 'lake-lantern',
    type: 'challenge',
    challengeId: 'lantern',
    pos: [-56.2, -6.85, 0.8],
    radius: 3.8,
    label: 'Ring Lakeside Pier Bell',
    doneLabel: 'Watch Moored Rowboat',
    energyDelta: 25,
    title: 'Alpine Lake Pier'
  },
  {
    id: 'rear-garden-doors',
    type: 'door',
    doorKey: 'gardenDoorsOpen',
    pos: [-1.5, 0.2, -34.6],
    radius: 3.4,
    labelOpen: 'Open French Garden Doors',
    labelClose: 'Close French Garden Doors',
    title: 'French Garden Doors'
  },
  {
    id: 'moonlight-gazebo',
    type: 'challenge',
    challengeId: 'pool',
    pos: [-1.5, 0.12, -82.5],
    radius: 4.5,
    label: 'Ignite Moonlight Gazebo Finale',
    doneLabel: 'Admire Reflecting Pool',
    energyDelta: 30,
    title: 'Moonlight Crown Gazebo'
  }
];

function inBox(x, z, xMin, xMax, zMin, zMax) {
  return x >= xMin && x <= xMax && z >= zMin && z <= zMax;
}

function dist2D(x1, z1, x2, z2) {
  return Math.hypot(x1 - x2, z1 - z2);
}

/**
 * Single-point walkability & exact elevation test.
 */
function evaluatePoint(x, z, currentY, doors, crouching = false) {
  // ── 1. Solid Architectural Pillars, Towers, Furniture & Water Obstacles ───
  // Courtyard fountain
  if (dist2D(x, z, -1.5, -2.2) < 3.05) return { walkable: false, y: currentY, zoneId: 'blocked' };
  // Twin Gatehouse towers (radius 3.3 * 1.14 = 3.76)
  if (dist2D(x, z, -5.1, 11.2) < 3.82 || dist2D(x, z, 5.1, 11.2) < 3.82) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Far left & right front turrets + courtyard stair turret
  if (dist2D(x, z, -21.0, 8.2) < 3.3 || dist2D(x, z, 15.6, 8.8) < 3.1) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  if (dist2D(x, z, -13.8, -11.6) < 2.05) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Rear corner towers (-23.8, -34.6) and (20.8, -34.6)
  if (dist2D(x, z, -23.8, -34.6) < 3.8 || dist2D(x, z, 20.8, -34.6) < 3.8) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Garden facade spire towers (-5.8, -36.8) and (2.8, -36.8)
  if (dist2D(x, z, -5.8, -36.8) < 2.25 || dist2D(x, z, 2.8, -36.8) < 2.25) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Grand Hall interior colonnade columns (exact column radius 0.34)
  for (const cx of [-20.0, -15.0, -10.0, -5.0, 2.5, 7.5, 12.5, 17.0]) {
    if (dist2D(x, z, cx, -14.0) < 0.36) {
      return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
    if (cx !== -5.0 && cx !== 2.5 && dist2D(x, z, cx, -33.2) < 0.36) {
      return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
  }
  // Grand Hearth firebox (-6.5, -33.9)
  if (inBox(x, z, -8.1, -4.9, -34.6, -33.1)) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Library reading table & bookcases (Library centered at -24.5, -7.5)
  if (inBox(x, z, -26.0, -23.0, -8.35, -6.65)) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  if (
    inBox(x, z, -28.0, -22.2, -13.2, -11.7) ||
    inBox(x, z, -28.0, -22.2, -3.3, -1.8)
  ) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Secret Garden Birdbath (-37.3, -6.5)
  if (dist2D(x, z, -37.3, -6.5) < 1.1) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }
  // Conservatory Astrolabe, planters & corner piers (center 25.0, -2.5)
  if (dist2D(x, z, 25.0, -2.5) < 0.9) return { walkable: false, y: currentY, zoneId: 'blocked' };
  for (const px of [21.4, 28.6]) {
    for (const pz of [-6.1, 1.1]) {
      if (dist2D(x, z, px, pz) < 0.8) return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
  }
  for (const px of [19.4, 30.6]) {
    for (const pz of [-8.1, 3.1]) {
      if (dist2D(x, z, px, pz) < 0.65) return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
  }
  // Octagonal Reflecting Pool (-1.5, -62.5)
  const poolDx = (x + 1.5) / 16.4;
  const poolDz = (z + 62.5) / 12.6;
  if (poolDx * poolDx + poolDz * poolDz < 1.0) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }

  // ── 2. Elevated Balcony Overlook & Exterior Balcony Staircase ───────────
  // Balcony Slab at (-23.2, 5.4, 1.5), size 3.6 x 8.8 -> X in [-25.0, -21.0], Z in [-2.9, +5.9]
  if (currentY > 3.0 && inBox(x, z, -24.95, -21.0, -2.85, 5.85)) {
    return { walkable: true, y: 5.65, zoneId: 'balcony' };
  }
  // Balcony Stairs: X in [-21.9, -17.8], Z in [0.55, 2.15] (cleanly separated from Z >= 2.25 ground promenade)
  if (inBox(x, z, -21.9, -17.8, 0.55, 2.15) && (currentY > 0.8 || x > -19.5)) {
    const t = Math.min(1, Math.max(0, (-17.8 - x) / (-17.8 - -21.9)));
    const stairY = 0.1 + t * 5.55;
    if (Math.abs(stairY - currentY) < 2.4 || currentY > 2.2) {
      return { walkable: true, y: stairY, zoneId: 'balcony' };
    }
  }

  // ── 3. Grand Hall Bifurcated Ceremonial Staircase (-1.5, -34.6) ────────
  // Upper Gallery: X in [-7.6, +4.6], Z in [-34.3, -33.2] (only when high)
  if (currentY > 4.0 && inBox(x, z, -7.5, 4.5, -34.2, -33.1)) {
    return { walkable: true, y: 5.36, zoneId: 'grand-hall' };
  }
  // Twin upper flights: Z in [-33.6, -32.2], X in [-5.8, -1.9] or [+0.9, +2.8]
  if (
    currentY > 2.3 &&
    (inBox(x, z, -5.8, -1.8, -33.7, -32.0) || inBox(x, z, -1.2, 2.8, -33.7, -32.0))
  ) {
    const distFromCenter = Math.abs(x + 1.5);
    const t = Math.min(1, Math.max(0, (distFromCenter - 0.55) / 3.4));
    return { walkable: true, y: 3.0 + t * 2.36, zoneId: 'grand-hall' };
  }
  // Mid landing: X in [-5.5, +2.5], Z in [-33.1, -30.5]
  if (currentY > 1.8 && inBox(x, z, -5.5, 2.5, -33.1, -30.5)) {
    return { walkable: true, y: 3.0, zoneId: 'grand-hall' };
  }
  // Lower central flight: X in [-5.0, +2.0], Z in [-30.8, -26.0]
  if (currentY < 3.6 && inBox(x, z, -5.0, 2.0, -30.8, -26.0)) {
    const t = Math.min(1, Math.max(0, (-26.0 - z) / 4.8));
    return { walkable: true, y: 0.16 + t * 2.84, zoneId: 'grand-hall' };
  }

  // ── 4. Lakeside Cliff Stairway & Pier (West Cliff) ─────────────────────
  if (inBox(x, z, -60.4, -51.6, -1.4, 3.0)) {
    return { walkable: true, y: -6.85, zoneId: 'waterside' };
  }
  if (inBox(x, z, -55.0, -49.2, 0.5, 4.9)) {
    const t = Math.min(1, Math.max(0, (-49.2 - x) / 5.8));
    return { walkable: true, y: -3.5 - t * 3.35, zoneId: 'waterside' };
  }
  if (inBox(x, z, -52.0, -46.8, 4.2, 8.2)) {
    return { walkable: true, y: -3.5, zoneId: 'waterside' };
  }
  if (inBox(x, z, -49.2, -42.8, 3.0, 7.4)) {
    const t = Math.min(1, Math.max(0, (-42.8 - x) / 6.4));
    return { walkable: true, y: 0.05 - t * 3.55, zoneId: 'waterside' };
  }

  if (currentY > 2.6) {
    return { walkable: false, y: currentY, zoneId: 'blocked' };
  }

  // ── 5. Ground-Level Connected Ways & Interiors ─────────────────────────
  // Front Approach Drive (outside moat)
  if (inBox(x, z, -4.4, 4.4, 23.0, 48.0)) {
    return { walkable: true, y: 0.03, zoneId: 'approach' };
  }

  // Drawbridge & Gatehouse Tunnel (only when gateOpen)
  if (doors.gateOpen && inBox(x, z, -1.55, 1.55, 13.2, 23.8)) {
    return { walkable: true, y: 0.25, zoneId: 'gatehouse' };
  }
  if (doors.gateOpen && inBox(x, z, -1.55, 1.55, 6.8, 14.3)) {
    return { walkable: true, y: 0.14, zoneId: 'gatehouse' };
  }

  // Inner Courtyard (strictly inside East/West/North/Front wing walls!)
  if (inBox(x, z, -14.1, 11.1, -12.15, 7.4)) {
    return { walkable: true, y: 0.03, zoneId: 'courtyard' };
  }

  // East Courtyard Archway (Bay 2 at Z = -2.5) -> East Promenade -> Royal Conservatory
  if (inBox(x, z, 10.5, 20.2, -4.0, -1.0)) {
    return { walkable: true, y: 0.06, zoneId: 'conservatory' };
  }
  if (inBox(x, z, 19.4, 30.5, -8.0, 3.0)) {
    return { walkable: true, y: 0.16, zoneId: 'conservatory' };
  }

  // West Cloister Bay 3 (Z = -6.5..-7.5) -> Library East Door Threshold
  if (inBox(x, z, -19.6, -13.6, -8.6, -5.4)) {
    return { walkable: true, y: 0.06, zoneId: 'courtyard' };
  }
  if (doors.libraryOpen && inBox(x, z, -20.5, -18.7, -8.7, -6.3)) {
    return { walkable: true, y: 0.14, zoneId: 'library' };
  }
  // Forgotten Library Interior (-29.5..-19.5, -13.5..-1.5)
  if (inBox(x, z, -29.1, -19.8, -13.1, -1.9)) {
    return { walkable: true, y: 0.16, zoneId: 'library' };
  }

  // West Cloister Bay 1 (Z = +1.5) -> Three Separate West Paths
  if (inBox(x, z, -20.5, -13.6, 0.3, 3.0)) {
    return { walkable: true, y: 0.06, zoneId: 'courtyard' };
  }
  // Separate Ground Promenade (Z in [2.25, 4.75]) -> branches to Wooden Gate (-36.8, +1.0) & Cliff Stair (-43.2)
  if (inBox(x, z, -44.0, -18.6, 2.25, 4.75)) {
    return { walkable: true, y: 0.06, zoneId: x < -38.0 ? 'waterside' : 'courtyard' };
  }
  // North spur from Promenade up to Secret Garden Wooden Gate (-36.8, +1.0)
  if (inBox(x, z, -38.8, -34.8, 1.1, 3.1)) {
    return { walkable: true, y: 0.06, zoneId: 'courtyard' };
  }

  // Secret Garden Wooden Gate Threshold (X in [-38.5, -35.1], Z in [0.2, 1.7])
  // Passable if gate is open OR player is bending/crouching (X) underneath!
  if ((doors.lakeGateOpen || crouching) && inBox(x, z, -38.5, -35.1, 0.2, 1.7)) {
    return { walkable: true, y: 0.09, zoneId: 'secret-garden' };
  }

  // Secret Garden Interior (X in [-43.2, -30.4], Z in [-13.6, +0.6])
  if (inBox(x, z, -43.2, -30.4, -13.6, 0.6)) {
    return { walkable: true, y: 0.1, zoneId: 'secret-garden' };
  }

  // Grand Palace Portal (Z in [-13.6, -11.6])
  if (doors.palaceOpen && inBox(x, z, -3.15, 0.15, -13.6, -11.6)) {
    return { walkable: true, y: 0.16, zoneId: 'grand-hall' };
  }

  // Grand Hall Interior (X in [-23.1, +20.1], Z in [-34.25, -13.0])
  if (inBox(x, z, -23.1, 20.1, -34.25, -13.0)) {
    return { walkable: true, y: 0.16, zoneId: 'grand-hall' };
  }

  // Secret Key Chamber Door (X in [8.6, 11.4], Z in [-35.6, -33.6]) & Interior
  if (doors.secretRoomOpen && inBox(x, z, 8.6, 11.4, -35.6, -33.6)) {
    return { walkable: true, y: 0.16, zoneId: 'secret-room' };
  }
  if (inBox(x, z, 5.4, 14.6, -38.2, -34.8)) {
    return { walkable: true, y: 0.16, zoneId: 'secret-room' };
  }

  // Rear French Garden Doors (Z in [-35.6, -33.6])
  if (doors.gardenDoorsOpen && inBox(x, z, -3.15, 0.15, -35.6, -33.6)) {
    return { walkable: true, y: 0.28, zoneId: 'twilight-reflection' };
  }

  // Rear Terrace Landing & Steps (Z in [-41.8, -34.8])
  if (inBox(x, z, -4.4, 1.4, -38.4, -34.8)) {
    return { walkable: true, y: 0.32, zoneId: 'twilight-reflection' };
  }
  if (inBox(x, z, -4.2, 1.2, -41.8, -38.4)) {
    const t = Math.min(1, Math.max(0, (-38.4 - z) / 3.4));
    return { walkable: true, y: 0.32 - t * 0.3, zoneId: 'twilight-reflection' };
  }

  // Rear Reflecting Pool Plaza & Parterre Walkways (kept strictly north of rear towers & secret room!)
  if (inBox(x, z, -28.0, 25.0, -76.5, -40.8)) {
    // Keep out of Secret Room exterior shell
    if (inBox(x, z, 4.4, 15.6, -39.2, -34.4)) {
      return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
    return { walkable: true, y: 0.02, zoneId: 'twilight-reflection' };
  }
  // North Walkway to Moonlight Gazebo (-1.5, -82.5)
  if (inBox(x, z, -4.8, 1.8, -82.0, -76.0)) {
    return { walkable: true, y: 0.05, zoneId: 'twilight-reflection' };
  }
  if (dist2D(x, z, -1.5, -82.5) < 3.6) {
    return { walkable: true, y: 0.14, zoneId: 'twilight-reflection' };
  }

  return { walkable: false, y: currentY, zoneId: 'blocked' };
}

/**
 * Evaluates walkability using character body radius (R = 0.38) so the Prince/Princess
 * never clips shoulders or gown into walls, towers, or furniture.
 */
export function evaluateWalkable(x, z, currentY, doors, crouching = false) {
  const center = evaluatePoint(x, z, currentY, doors, crouching);
  if (!center.walkable) return center;

  const r = 0.36;
  const offsets = [
    [r, 0],
    [-r, 0],
    [0, r],
    [0, -r]
  ];
  for (const [ox, oz] of offsets) {
    const p = evaluatePoint(x + ox, z + oz, currentY, doors, crouching);
    if (!p.walkable) {
      return { walkable: false, y: currentY, zoneId: 'blocked' };
    }
  }

  return center;
}

/**
 * Finds the closest interactable within its trigger radius from (x, y, z).
 */
export function findNearestInteractable(x, y, z) {
  let best = null;
  let bestDist = Infinity;

  for (const item of INTERACTABLES) {
    const dy = Math.abs(y - item.pos[1]);
    if (dy > 2.5) continue;
    const d = Math.hypot(x - item.pos[0], z - item.pos[2]);
    if (d <= item.radius && d < bestDist) {
      bestDist = d;
      best = item;
    }
  }

  return best;
}
