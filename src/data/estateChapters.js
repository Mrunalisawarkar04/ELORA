/**
 * Catalog of interactive 3D locations, spotlight coordinates, door triggers,
 * and hotspot positions across the ÉLORIA 3D estate.
 */

export const ESTATE_CHAPTERS = [
  {
    id: 'aerial',
    index: '01',
    title: 'Terraced Citadel',
    subtitle: 'Full Château Ridge and Alpine Lake',
    description:
      'Elevated stone bastions crown the valley cliff, uniting twin gatehouse towers, courtyards, gardens, and the western alpine lake.',
    cameraPreset: 'aerial',
    hotspotPos: [-2, 18, 2],
    spotlightPos: [-28, 30, 32],
    spotlightTarget: [-2, 6, -6],
    doors: { gateOpen: false, palaceOpen: false, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'gatehouse',
    index: '02',
    title: 'The Grand Entrance',
    subtitle: 'Drawbridge Lowering and Gate Opening',
    description:
      'Lowers the timber drawbridge and swings open the twin oak doors beneath machicolated limestone gatehouse towers.',
    cameraPreset: 'approach',
    hotspotPos: [0, 5.2, 13.5],
    spotlightPos: [0, 16, 26],
    spotlightTarget: [0, 4, 11.2],
    doors: { gateOpen: true, palaceOpen: false, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'courtyard',
    index: '03',
    title: 'The Inner Courtyard',
    subtitle: 'Open Vaulted Passage and Fountain',
    description:
      'Glides through the vaulted gatehouse tunnel into the stone courtyard, framed by open loggia arches and the tiered fountain.',
    cameraPreset: 'courtyard',
    hotspotPos: [-1.5, 4.9, -2.2],
    spotlightPos: [-1.5, 14, 5],
    spotlightTarget: [-1.5, 1.5, -2.2],
    doors: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: false, gardenGateOpen: true }
  },
  {
    id: 'grand-hall',
    index: '04',
    title: 'The Grand Hall',
    subtitle: 'Swaying Chandelier, Vaults and Hearth',
    description:
      'Passes through the carved palace doors into the marble hall beneath ribbed vaults, tapestries, hearth fire, and the gilt chandelier.',
    cameraPreset: 'grandHall',
    hotspotPos: [-1.5, 4.2, -17.4],
    spotlightPos: [-1.5, 9.8, -14.5],
    spotlightTarget: [-1.5, 2.0, -18.5],
    doors: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'staircase',
    index: '05',
    title: 'The Ceremonial Staircase',
    subtitle: 'Bifurcated Stone Steps to Upper Gallery',
    description:
      'Moves east inside the Grand Hall toward the double-flight limestone stair ascending to the upper state mezzanine.',
    cameraPreset: 'staircase',
    hotspotPos: [9.5, 3.6, -17.4],
    spotlightPos: [3.5, 8.5, -17.4],
    spotlightTarget: [10.6, 3.8, -17.4],
    doors: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'library',
    index: '06',
    title: 'Library, Stained Glass and Mirror',
    subtitle: 'Gothic Lancets, Secret Key and Sealed Letter',
    description:
      'Enters the western study where tall stained-glass windows illuminate walnut bookcases, the gilded mirror, key, and wax-sealed letter.',
    cameraPreset: 'library',
    hotspotPos: [-12.5, 2.6, -17.4],
    spotlightPos: [-8.0, 8.0, -17.4],
    spotlightTarget: [-14.5, 2.5, -17.4],
    doors: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'secret-garden',
    index: '07',
    title: 'The Secret Garden',
    subtitle: 'Cloister Arch and Wrought-Iron Rose Gate',
    description:
      'Walks out through the west cloister archway as the wrought-iron gate opens into rose borders, lavender, and the carved birdbath.',
    cameraPreset: 'secretGarden',
    hotspotPos: [-29.8, 2.5, -6.5],
    spotlightPos: [-23.0, 9.0, -4.0],
    spotlightTarget: [-30.0, 1.4, -6.5],
    doors: { gateOpen: true, palaceOpen: false, gardenDoorsOpen: false, gardenGateOpen: true }
  },
  {
    id: 'balcony',
    index: '08',
    title: 'Balcony Overlook',
    subtitle: 'Stone Staircase to Alpine Lake Panorama',
    description:
      'Ascends the exterior balcony stairs through the west archway to overlook the shimmering alpine lake, pier, and distant mountains.',
    cameraPreset: 'balcony',
    hotspotPos: [-21.4, 6.8, 1.5],
    spotlightPos: [-18.0, 11.5, 3.0],
    spotlightTarget: [-21.4, 5.8, 1.5],
    doors: { gateOpen: true, palaceOpen: false, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'waterside',
    index: '09',
    title: 'Lake and Mountain Shore',
    subtitle: 'Cliff Stone Stairway to Landing Pier',
    description:
      'Descends the lantern-lit stone terrace stairs along the western cliff down to the stone pier, moored rowboat, and open alpine water.',
    cameraPreset: 'waterside',
    hotspotPos: [-48.6, -5.2, 0.8],
    spotlightPos: [-41.0, 1.0, 6.5],
    spotlightTarget: [-50.5, -6.8, 0.2],
    doors: { gateOpen: true, palaceOpen: false, gardenDoorsOpen: false, gardenGateOpen: false }
  },
  {
    id: 'twilight-reflection',
    index: '10',
    title: 'Twilight Reflecting Pool',
    subtitle: 'French Garden Doors and Octagonal Basin',
    description:
      'Opens the rear garden doors and descends the terrace stairs to view the illuminated rear palace reflected in the garden basin.',
    cameraPreset: 'gardenFacade',
    hotspotPos: [-1.5, 2.2, -61.0],
    spotlightPos: [-15.0, 6.0, -55.0],
    spotlightTarget: [-1.5, 6.5, -32.2],
    doors: { gateOpen: true, palaceOpen: true, gardenDoorsOpen: true, gardenGateOpen: false }
  }
];
