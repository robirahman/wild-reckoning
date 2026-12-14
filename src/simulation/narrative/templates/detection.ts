import type { DetectionOpening } from './predator';

// ══════════════════════════════════════════════════
//  DETECTION OPENINGS FOR NON-PREDATOR ENTITIES
// ══════════════════════════════════════════════════
//
// How the animal first notices something that is not a predator. Like the
// canid, felid and human pools in predator.ts, these are what the senses
// pick up, never what the thing is called: an entity's actualIdentity
// ("single fragile fawn, poor viability") is a label for the debriefing.

// Worded to fit any of the animal's own kind: a rival, a mate, a newborn
export const CONSPECIFIC_DETECTIONS: DetectionOpening[] = [
  { sense: 'smell', text: 'The smell of your own kind, warm and close.' },
  { sense: 'smell', text: 'A smell you know as well as your own, close by.' },
  { sense: 'sound', text: 'A breath, a shuffle, close by. The sounds your own kind makes.' },
  { sense: 'sound', text: 'Steps nearby, unhurried. A rhythm you know.' },
  { sense: 'sight', text: 'Movement close by. The shape of your own kind.' },
  { sense: 'sight', text: 'Something stirs in the cover nearby. Your own kind.' },
  { sense: 'touch', text: 'Something warm moves against you.' },
];

export const VEHICLE_DETECTIONS: DetectionOpening[] = [
  { sense: 'sound', text: 'A rising roar, too steady for wind, too fast for anything alive.' },
  { sense: 'sight', text: 'Two lights side by side, growing. A roar behind them.' },
  { sense: 'sight', timeOfDay: 'night', text: 'Light floods your eyes and the dark goes white. A roar comes with it.' },
  { sense: 'vibration', text: 'The ground hums under you, then shakes. Something huge and fast is coming.' },
  { sense: 'smell', text: 'Burnt, oily air, thick and sudden. A roar under it.' },
];

export const TERRAIN_DETECTIONS: DetectionOpening[] = [
  { sense: 'sight', text: 'The ground ahead changes. You stop and look before you step.' },
  { sense: 'touch', text: 'The footing shifts under you. You stop, weight back.' },
  { sense: 'smell', text: 'Wet earth and rot. The ground ahead is not what it was.' },
  { sense: 'vibration', text: 'Something groans and settles underfoot. You go still.' },
];

export const WEATHER_DETECTIONS: DetectionOpening[] = [
  { sense: 'touch', text: 'The air changes against your skin. Colder, then moving.' },
  { sense: 'sound', text: 'A low rumble, far off. The air goes heavy.' },
  { sense: 'sight', text: 'The light goes flat and gray.' },
  { sense: 'smell', text: 'The smell of rain, before any falls.' },
];

export const UNKNOWN_DETECTIONS: DetectionOpening[] = [
  { sense: 'sight', text: 'Something moves above you, wide and silent. Your head snaps up.' },
  { sense: 'sound', text: 'A sound you cannot place. Your ears swing toward it and hold.' },
  { sense: 'smell', text: 'A smell you do not know, close.' },
  { sense: 'touch', text: 'Your skin twitches. Something is near.' },
  { sense: 'vibration', text: 'A tremor through the ground, one you do not know.' },
];

/** For any entity without a pool of its own: safe whatever the entity is */
export const GENERIC_DETECTIONS: DetectionOpening[] = [
  { sense: 'sight', text: 'Something is close. Every muscle goes still.' },
];
