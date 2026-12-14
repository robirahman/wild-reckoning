import type { StorylineDefinition } from '../../types/storyline';
import { StatId } from '../../types/stats';

export const DECISION_ARC_STORYLINES: StorylineDefinition[] = [
  // ── The Wounded Stranger (all species) ──
  // An injured animal of your own kind draws curiosity and caution, not
  // care: animals don't nurse unrelated strangers. Going closer only means
  // its scent is known, so later it is a familiar animal nearby.
  {
    id: 'wounded-stranger',
    name: 'The Wounded Stranger',
    speciesIds: [],
    startConditions: [
      { type: 'age_range', min: 6 },
    ],
    startChance: 0.10,
    tags: ['social'],
    steps: [
      // Step 0: Discovery — active choice
      {
        id: 'wounded-stranger-discover',
        delayMin: 0,
        delayMax: 0,
        narrativeText: 'One of your kind, ahead, lying still where it should be moving. Its body heaves and twitches. The smell coming off it is sour and wrong.',
        statEffects: [],
        consequences: [],
        completionFlag: 'storyline-wounded-stranger-discovered',
        choices: [
          {
            id: 'help',
            label: 'Go closer',
            description: 'Close in and take its smell.',
            narrativeResult: 'You edge in until its smell fills your head: blood, fear, something sour. It jerks, and you jump back. After that you keep your distance and watch it heave.',
            statEffects: [
              { stat: StatId.ADV, amount: -3, duration: 6, label: '-ADV (reduced vigilance)' },
              { stat: StatId.HEA, amount: -3, duration: 4, label: '-HEA (time not feeding)' },
            ],
            consequences: [],
            revocable: false,
            style: 'default',
          },
          {
            id: 'ignore',
            label: 'Keep away',
            description: 'Give it a wide berth.',
            narrativeResult: 'You circle wide of it and keep going. Behind you the sounds of it grow fainter, and then you cannot hear it at all.',
            statEffects: [
              { stat: StatId.ADV, amount: 3, duration: 4, label: '+ADV (self-preservation)' },
            ],
            consequences: [],
            revocable: false,
            style: 'default',
          },
        ],
        branchMap: { 'help': 2, 'ignore': 1 },
      },
      // Step 1: Keep-away conclusion (branch target for 'ignore')
      {
        id: 'wounded-stranger-forgotten',
        delayMin: 2,
        delayMax: 4,
        narrativeText: 'You pass near that place again. The smell there is old and faint. Nothing is lying there now.',
        statEffects: [],
        consequences: [],
        completionFlag: 'storyline-wounded-stranger-ignore',
      },
      // Step 2: Go-closer conclusion (branch target for 'help'): its scent is now familiar
      {
        id: 'wounded-stranger-reunion',
        delayMin: 3,
        delayMax: 6,
        narrativeText: 'A smell you know, on a trail you use often: the one that was lying still. It is up and feeding now. It lifts its head, takes your scent, and goes back to feeding. Neither of you moves off.',
        statEffects: [
          { stat: StatId.ADV, amount: -5, duration: 8, label: '-ADV (familiar ally nearby)' },
        ],
        consequences: [
          { type: 'introduce_npc', npcType: 'ally' },
        ],
        completionFlag: 'storyline-wounded-stranger-complete',
      },
    ],
  },

  // ── The Territorial Dispute (territorial species) ──
  {
    id: 'territorial-dispute',
    name: 'The Territorial Dispute',
    speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant', 'polar-bear', 'common-octopus', 'poison-dart-frog'],
    startConditions: [
      { type: 'age_range', min: 6 },
      { type: 'has_flag', flag: 'territory-established' },
    ],
    startChance: 0.10,
    tags: ['social', 'danger'],
    steps: [
      // Step 0: Confrontation choice — active
      {
        id: 'territorial-dispute-start',
        delayMin: 0,
        delayMax: 0,
        narrativeText: 'Fresh scent marks overlay your own along the boundary, still sharp. A rival is pushing into your range, marking over your marks, each pass bolder than the last.',
        statEffects: [],
        consequences: [],
        completionFlag: 'storyline-territorial-dispute-started',
        choices: [
          {
            id: 'confront',
            label: 'Confront the rival',
            description: 'Charge. Drive it out.',
            narrativeResult: 'You rush the boundary. The rival does not retreat. Contact is sudden, hard, and loud. For several seconds neither of you gives ground.',
            statEffects: [
              { stat: StatId.ADV, amount: 5, duration: 4, label: '+ADV (territorial aggression)' },
            ],
            consequences: [],
            revocable: false,
            style: 'danger',
            deathChance: { probability: 0.02, cause: 'killed in territorial dispute' },
          },
          {
            id: 'yield',
            label: 'Yield ground',
            description: 'Pull back. Avoid contact.',
            narrativeResult: 'You move off the boundary. The rival marks over your scent within the hour. Your usable range contracts, but your body is intact.',
            statEffects: [
              { stat: StatId.HOM, amount: -3, duration: 4, label: '-HOM (lost ground)' },
            ],
            consequences: [
              { type: 'modify_territory', sizeChange: -10 },
            ],
            revocable: false,
            style: 'default',
          },
          {
            id: 'negotiate',
            label: 'Establish a shared boundary',
            description: 'Mark carefully. Hold position without charging.',
            narrativeResult: 'You approach the boundary and mark. Wait. The rival marks in return, holds position, does not advance. You repeat. A pattern forms: mark, pause, withdraw.',
            statEffects: [
              { stat: StatId.WIS, amount: 5, duration: 6, label: '+WIS (diplomatic instinct)' },
              { stat: StatId.NOV, amount: 3, duration: 4, label: '+NOV (novel strategy)' },
            ],
            consequences: [],
            revocable: false,
            style: 'default',
          },
        ],
        branchMap: { 'confront': 1, 'yield': 2, 'negotiate': 3 },
      },
      // Step 1: Confront result
      {
        id: 'territorial-dispute-confront',
        delayMin: 1,
        delayMax: 2,
        narrativeText: 'The rival\'s scent fades from the boundary over the following days. Your marks go unchallenged. The range is yours again.',
        statEffects: [],
        consequences: [
          { type: 'modify_territory', qualityChange: 10 },
        ],
        completionFlag: 'storyline-territorial-dispute-confront',
      },
      // Step 2: Yield result
      {
        id: 'territorial-dispute-yield',
        delayMin: 1,
        delayMax: 2,
        narrativeText: 'The rival patrols the lost ground openly. Your range is smaller now. Food and cover are harder to find in what remains.',
        statEffects: [],
        consequences: [],
        completionFlag: 'storyline-territorial-dispute-yield',
      },
      // Step 3: Negotiate result
      {
        id: 'territorial-dispute-negotiate',
        delayMin: 2,
        delayMax: 4,
        narrativeText: 'The boundary holds. You smell the rival on the far side; the rival smells you. Neither crosses. The range is smaller but the marking pattern is stable.',
        statEffects: [],
        consequences: [
          { type: 'modify_territory', qualityChange: 5 },
        ],
        completionFlag: 'storyline-territorial-dispute-negotiate',
      },
    ],
  },
];
