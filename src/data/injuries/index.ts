import type { InjuryDefinition } from '../../types/health';
import { StatId } from '../../types/stats';

type GenericLevel = [description: string, healingWeeks: number, hea: number, hom: number];

const GENERIC_SEVERITIES = ['minor', 'moderate', 'severe', 'critical'] as const;

/** An injury with the four severities the harm simulation produces (0-3). */
function genericInjury(id: string, name: string, bodyParts: string[], levels: GenericLevel[]): InjuryDefinition {
  return {
    id,
    name,
    bodyParts,
    severityLevels: levels.map(([description, healingWeeks, hea, hom], i) => ({
      severity: GENERIC_SEVERITIES[i],
      description,
      statEffects: [
        { stat: StatId.HEA, amount: hea },
        { stat: StatId.HOM, amount: hom },
      ],
      baseHealingTime: healingWeeks,
      worseningChance: 0.08 + 0.04 * i,
      permanentDebuffChance: [0.01, 0.04, 0.1, 0.2][i],
    })),
  };
}

const ANY_PART = ['left shoulder', 'right shoulder', 'left flank', 'right flank', 'left haunch', 'right haunch'];
const LIMBS = ['front left leg', 'front right leg', 'hind left leg', 'hind right leg'];

/**
 * Wounds from the anatomy-based harm simulation (simulation/harm/converter.ts),
 * named for what happened rather than for one cause. The harm simulation
 * passes the body part, so bodyParts is only a fallback. Healing times are in
 * weekly turns.
 */
export const genericInjuryDefinitions: Record<string, InjuryDefinition> = {
  laceration: genericInjury('laceration', 'Laceration', ANY_PART, [
    ['A shallow tear through the skin. It stings when you move.', 4, -3, 5],
    ['A deep tear into the muscle. It pulls open when you run.', 8, -8, 12],
    ['A long, gaping tear that weeps and will not close.', 12, -14, 16],
    ['Torn wide open, deep into the muscle beneath.', 16, -20, 20],
  ]),
  'puncture-wound': genericInjury('puncture-wound', 'Puncture Wound', ANY_PART, [
    ['Small holes where teeth or a point went in. They look like little, but they go deep.', 4, -3, 5],
    ['Deep holes into the muscle, hot and swollen around the edges.', 8, -8, 12],
    ['Deep wounds that have begun to fester.', 12, -14, 16],
    ['Wounds driven deep into the body. Something inside is damaged.', 16, -20, 20],
  ]),
  'bleeding-wound': genericInjury('bleeding-wound', 'Bleeding Wound', ANY_PART, [
    ['A wound that bled freely before it crusted over.', 4, -4, 5],
    ['A wound that keeps reopening and bleeding.', 8, -9, 12],
    ['Heavy bleeding. You are light-headed and slow.', 12, -15, 16],
    ['You have lost a great deal of blood. Everything is far away.', 16, -22, 20],
  ]),
  bruising: genericInjury('bruising', 'Deep Bruising', ANY_PART, [
    ['A tender, swollen patch where you were struck.', 2, -2, 3],
    ['Deep bruising. The muscle beneath is stiff and sore.', 4, -5, 8],
    ['Heavy bruising into the muscle. You favour that side.', 6, -9, 12],
    ['Crushing damage under the skin. Every step hurts.', 8, -14, 16],
  ]),
  burn: genericInjury('burn', 'Burn', ANY_PART, [
    ['Singed hair and hot, reddened skin.', 4, -3, 5],
    ['Burned skin that cracks and weeps.', 8, -8, 12],
    ['A deep burn. The skin there is dead and leathery.', 14, -14, 16],
    ['Burns over a wide stretch of your body.', 20, -22, 20],
  ]),
  frostbite: genericInjury('frostbite', 'Frostbite', ['left ear', 'right ear', ...LIMBS], [
    ['Numb, pale skin where the cold got in.', 3, -2, 4],
    ['Frozen skin that has turned dark and blistered.', 6, -6, 10],
    ['Frozen tissue that is dying back.', 12, -12, 14],
    ['Dead tissue at the edges of you. It will not come back.', 18, -18, 18],
  ]),
  sprain: genericInjury('sprain', 'Sprain', LIMBS, [
    ['A wrenched joint, sore when you put weight on it.', 2, -2, 3],
    ['A swollen joint. You limp on it.', 4, -4, 6],
    ['A badly torn joint that gives way under you.', 6, -8, 10],
    ['The joint is torn through and will barely hold you.', 8, -12, 14],
  ]),
  dislocation: genericInjury('dislocation', 'Dislocated Joint', LIMBS, [
    ['The joint slipped out and back. It is weak and swollen.', 6, -4, 6],
    ['The joint sits wrong. You cannot run properly on it.', 10, -9, 10],
    ['The joint is out of place, and the leg hangs badly.', 16, -14, 16],
    ['The joint is wrecked. The leg is almost useless.', 24, -20, 20],
  ]),
  fracture: genericInjury('fracture', 'Broken Bone', LIMBS, [
    ['A cracked bone. It aches, but it holds.', 8, -3, 4],
    ['A broken bone. You cannot put your full weight on it.', 16, -10, 10],
    ['A badly broken bone. Every movement grinds.', 24, -20, 18],
    ['The bone is shattered.', 32, -26, 22],
  ]),
};

export const injuryDefinitions: Record<string, InjuryDefinition> = {
  ...genericInjuryDefinitions,
  'antler-wound': {
    id: 'antler-wound',
    name: 'Antler Wound',
    bodyParts: [
      'right shoulder',
      'left shoulder',
      'left flank',
      'right flank',
      'right haunch',
      'left haunch',
    ],
    severityLevels: [
      {
        severity: 'minor',
        description: 'A shallow puncture wound from antler tines during a rut competition.',
        statEffects: [
          { stat: StatId.HEA, amount: -3 },
          { stat: StatId.HOM, amount: 5 },
        ],
        baseHealingTime: 6,
        worseningChance: 0.08,
        permanentDebuffChance: 0.01,
      },
      {
        severity: 'moderate',
        description: 'A deep antler wound that tore muscle tissue. Movement is painful.',
        statEffects: [
          { stat: StatId.HEA, amount: -8 },
          { stat: StatId.HOM, amount: 12 },
        ],
        baseHealingTime: 12,
        worseningChance: 0.12,
        permanentDebuffChance: 0.05,
      },
    ],
  },
  'leg-fracture': {
    id: 'leg-fracture',
    name: 'Leg Fracture',
    bodyParts: [
      'front left ulna',
      'front right ulna',
      'hind left tibia',
      'hind right tibia',
    ],
    severityLevels: [
      {
        severity: 'minor',
        description: 'A minor fracture that does not interfere with ordinary activities, but may worsen if not rested.',
        statEffects: [
          { stat: StatId.HEA, amount: -3 },
          { stat: StatId.HOM, amount: 4 },
        ],
        baseHealingTime: 8,
        worseningChance: 0.10,
        permanentDebuffChance: 0.02,
      },
      {
        severity: 'moderate',
        description: 'A significant fracture causing a visible limp. Running is painful and slow.',
        statEffects: [
          { stat: StatId.HEA, amount: -10 },
          { stat: StatId.HOM, amount: 10 },
          { stat: StatId.ADV, amount: 5 },
        ],
        baseHealingTime: 16,
        worseningChance: 0.15,
        permanentDebuffChance: 0.08,
      },
      {
        severity: 'severe',
        description: 'A compound fracture. You can barely put weight on the limb. Predators will notice.',
        statEffects: [
          { stat: StatId.HEA, amount: -20 },
          { stat: StatId.HOM, amount: 18 },
          { stat: StatId.ADV, amount: 12 },
        ],
        baseHealingTime: 24,
        worseningChance: 0.20,
        permanentDebuffChance: 0.20,
      },
    ],
  },
};
