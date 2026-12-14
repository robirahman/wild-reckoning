import type { GameEvent } from '../../../types/events';
import { StatId } from '../../../types/stats';

// Weight effects (modify_weight) are in lb per 100 lb of body weight: for a
// species without a massType the engine multiplies them by weight / 100, so
// an amount of 2 is 2% of the frog's body mass.
// Death odds are literal (see predationVulnerability in config.ts); a frog's
// IMM offsets part of the toxin-reliant choices' risk, and the engine makes
// a frog under adversity up to 30% easier to kill. Froglets
// die far more often than adults; the hazards marked "young" below carry that
// extra risk until maturity at 10 months. No field estimate of froglet
// survival was found: assumed about a quarter of froglets reach maturity.

export const POISON_DART_FROG_EVENTS: GameEvent[] = [
  // ══════════════════════════════════════════════
  //  TADPOLE / METAMORPH PHASE (age 0-6)
  // ══════════════════════════════════════════════

  {
    id: 'frog-bromeliad-pool-life',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'Warm water surrounds you. Green walls curve up to a circle of white sky. Something wriggles past your tail.',
    statEffects: [
      { stat: StatId.NOV, amount: 5, label: '+NOV' },
      { stat: StatId.ADV, amount: 3, label: '+ADV' },
    ],
    conditions: [
      { type: 'age_range', max: 3 },
    ],
    weight: 20,
    cooldown: 2,
    tags: ['environmental', 'juvenile'],
  },

  {
    id: 'frog-mother-feeds-egg',
    foodSource: 'Mother\'s eggs',
    type: 'passive',
    category: 'foraging',
    narrativeText: 'The water shudders. Heavy vibrations travel up the plant wall. A shape appears at the rim and something round and soft drops into the pool beside you. Food.',
    statEffects: [
      { stat: StatId.HOM, amount: -5, label: '-HOM' },
    ],
    consequences: [
      { type: 'modify_weight', amount: 3 },
    ],
    conditions: [
      { type: 'age_range', max: 3 },
    ],
    weight: 18,
    cooldown: 2,
    tags: ['foraging', 'food', 'juvenile'],
  },

  {
    id: 'frog-metamorphosis',
    type: 'passive',
    category: 'seasonal',
    narrativeText: 'Your tail is shorter each day. New legs grip the plant wall. Air enters through a passage that was not there before. You climb over the rim and drop. Wet ground, open space, no walls.',
    statEffects: [
      { stat: StatId.NOV, amount: 10, label: '+NOV' },
      { stat: StatId.ADV, amount: -5, label: '-ADV' },
    ],
    consequences: [
      { type: 'set_flag', flag: 'metamorphosis-complete' },
    ],
    conditions: [
      { type: 'age_range', min: 3, max: 6 },
      { type: 'no_flag', flag: 'metamorphosis-complete' },
    ],
    weight: 30,
    tags: ['milestone', 'juvenile'],
  },

  // ══════════════════════════════════════════════
  //  FORAGING / TOXIN BUILDING
  // ══════════════════════════════════════════════

  {
    id: 'frog-ant-foraging',
    foodSource: 'Ants',
    type: 'active',
    category: 'foraging',
    narrativeText: 'A line of ants crosses the leaf litter. You detect their chemical traces through the pads of your feet. Each one carries compounds your skin needs.',
    narrativeVariants: [
      'Ants, a line of them, crossing the leaf litter. Their taste comes up through the pads of your feet. Your skin wants what they carry.',
      'A column of ants winds through the dead leaves. You feel them through your feet before you see them: sour, sharp. Each one is something your skin needs.',
      'Small, fast, sour: a trail of ants over the litter. The pads of your feet taste them. Your skin pulls you toward them.',
    ],
    statEffects: [
      { stat: StatId.WIS, amount: 3, label: '+WIS' },
    ],
    choices: [
      {
        id: 'gorge-ants',
        label: 'Gorge on the column',
        description: 'Eat as many as you can.',
        narrativeResult: 'Your tongue flicks and flicks. Ant after ant. A tingling heat spreads across the skin of your back as the compounds accumulate.',
        statEffects: [
          { stat: StatId.IMM, amount: -5, label: '-IMM (toxin boost)' },
        ],
        consequences: [
          { type: 'modify_weight', amount: 3 },
          { type: 'set_flag', flag: 'toxin-level-high' },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'selective-feeding',
        label: 'Feed selectively',
        description: 'Take a few and move on.',
        narrativeResult: 'You pick off a few of the largest ones and hop away. The tingling in your skin holds steady.',
        statEffects: [],
        consequences: [
          { type: 'modify_weight', amount: 1.5 },
        ],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 16,
    cooldown: 2,
    tags: ['foraging', 'food'],
  },

  {
    id: 'frog-mite-hunt',
    foodSource: 'Mites',
    type: 'active',
    category: 'foraging',
    narrativeText: 'Under a rotting log, mites cluster in the damp. Your tongue finds them one by one. Their chemical taste is strong.',
    narrativeVariants: [
      'Mites crowd the damp underside of a rotting log. Your tongue picks them off: one, another, another. Their taste is sharp.',
      'In the wet dark under a rotting log, mites cluster. Flick, flick. Each one strong and bitter on your tongue.',
    ],
    statEffects: [
      { stat: StatId.HOM, amount: -3, label: '-HOM' },
    ],
    consequences: [
      { type: 'modify_weight', amount: 2 },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 12,
    cooldown: 3,
    tags: ['foraging', 'food'],
  },

  {
    id: 'frog-fruit-fly-feast',
    foodSource: 'Fruit flies',
    type: 'passive',
    category: 'foraging',
    narrativeText: 'A fallen fruit crawls with tiny flies. You sit at its edge and pick them off. They carry no useful compounds, but they fill the gut.',
    narrativeVariants: [
      'Tiny flies crawl over a fallen fruit. You sit at its edge and flick them up one by one. No bitterness in them, but your gut fills.',
      'A rotting fruit, swarming with small flies. You settle beside it and take them as they land. Bland, but filling.',
    ],
    statEffects: [
      { stat: StatId.TRA, amount: -3, label: '-TRA' },
    ],
    consequences: [
      { type: 'modify_weight', amount: 1.5 },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 10,
    cooldown: 3,
    tags: ['foraging', 'food'],
  },

  // ══════════════════════════════════════════════
  //  TERRITORY / CALLING
  // ══════════════════════════════════════════════

  {
    id: 'frog-territory-calling',
    type: 'active',
    category: 'social',
    narrativeText: 'You inflate your throat on a high leaf and call. The buzz vibrates through the substrate. Another male\'s call answers from two body-lengths away.',
    statEffects: [
      { stat: StatId.HOM, amount: 5, label: '+HOM' },
    ],
    choices: [
      {
        id: 'call-louder',
        label: 'Call aggressively',
        description: 'Maximum volume.',
        narrativeResult: 'You call until your vocal sac aches. The rival\'s sound stops. The leaf beneath you is quiet again.',
        statEffects: [
          { stat: StatId.STR, amount: -3, label: '-STR' },
          { stat: StatId.ADV, amount: -5, label: '-ADV' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'call-standard',
        label: 'Standard call rate',
        description: 'Maintain your territory without overexerting.',
        narrativeResult: 'You call at a steady rhythm. No rival answers. The territory holds.',
        statEffects: [],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'sex', sex: 'male' },
      { type: 'age_range', min: 10 },
    ],
    weight: 12,
    cooldown: 3,
    tags: ['social', 'territory'],
  },

  {
    id: 'frog-wrestling-match',
    type: 'active',
    category: 'social',
    narrativeText: 'Another male sits on the leaf beside yours, calling. Two body-lengths away. His vibrations run through the branch into your feet.',
    statEffects: [
      { stat: StatId.ADV, amount: 8, label: '+ADV' },
    ],
    choices: [
      {
        id: 'wrestle',
        label: 'Pin the rival',
        description: 'Grapple and try to pin him flat.',
        narrativeResult: 'You leap onto him and press down. Belly to leaf. He writhes under you on the wet surface. After long minutes he squirms free and hops away. Your limbs shake.',
        statEffects: [
          { stat: StatId.STR, amount: -5, label: '-STR' },
          { stat: StatId.ADV, amount: -8, label: '-ADV' },
        ],
        consequences: [
          { type: 'modify_weight', amount: -1 },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'out-call',
        label: 'Out-call him',
        description: 'Keep calling until he stops.',
        narrativeResult: 'You call. He calls. You call louder. He matches. Hours pass. His calls thin out and slow. He hops away.',
        statEffects: [
          { stat: StatId.STR, amount: -3, label: '-STR' },
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    subEvents: [
      {
        eventId: 'wrestling-exhaustion',
        chance: 0.20,
        conditions: [],
        narrativeText: 'You sit on the leaf afterward, sides heaving. Your limbs will not stop trembling. The energy from days of foraging is gone.',
        footnote: 'Dart frog wrestling bouts can last 10-30 minutes and are among the most energetically costly behaviors in their repertoire. Males may lose significant body mass from a single prolonged contest.',
        statEffects: [
          { stat: StatId.HOM, amount: 10, label: '+HOM' },
          { stat: StatId.STR, amount: -5, label: '-STR' },
        ],
        consequences: [
          { type: 'modify_weight', amount: -2 },
        ],
      },
      {
        eventId: 'vocal-sac-strain-sub',
        chance: 0.10,
        conditions: [],
        narrativeText: 'Your throat is swollen and hot. When you try to call, the sound comes out thin and reedy. The membrane pulses with each heartbeat.',
        footnote: 'Prolonged aggressive calling can damage the delicate vocal sac membrane in dart frogs, temporarily reducing call quality and volume, directly impacting both territorial defense and mate attraction.',
        statEffects: [
          { stat: StatId.HEA, amount: -3, label: '-HEA' },
          { stat: StatId.HOM, amount: 5, label: '+HOM' },
        ],
        consequences: [
          { type: 'add_injury', injuryId: 'vocal-sac-strain', severity: 0 },
        ],
      },
    ],
    conditions: [
      { type: 'sex', sex: 'male' },
      { type: 'age_range', min: 10 },
    ],
    weight: 10,
    cooldown: 5,
    tags: ['social', 'rival'],
  },

  // ══════════════════════════════════════════════
  //  PREDATOR ENCOUNTERS
  // ══════════════════════════════════════════════

  {
    id: 'frog-snake-encounter',
    type: 'active',
    category: 'predator',
    narrativeText: 'Vibration through the leaf litter. A snake slides past, tongue testing the air. Its head turns toward you.',
    narrativeVariants: [
      'The leaf litter trembles. A snake slides through it, tongue flicking. Its head swings your way.',
      'Something long moves through the leaves, and you feel it before you see it. A snake, tasting the air. It turns its head toward you.',
    ],
    statEffects: [
      { stat: StatId.TRA, amount: 8, label: '+TRA' },
    ],
    choices: [
      {
        id: 'sit-still-display',
        label: 'Display your colors',
        description: 'Hold still on the leaf.',
        narrativeResult: 'You hold still. The snake\'s tongue flicks the air near your skin, recoils. It turns and slides away.',
        statEffects: [
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
        deathChance: {
          probability: 0.028,
          cause: 'The snake was resistant to your skin compounds. It swallowed you.',
          statModifiers: [{ stat: StatId.IMM, factor: -0.0003 }],
        },
      },
      {
        id: 'flee-snake',
        label: 'Leap away',
        description: 'Leap into the leaf litter.',
        narrativeResult: 'You leap. Dead leaves and roots close around you. The snake probes the litter but does not find you.',
        statEffects: [
          { stat: StatId.ADV, amount: -3, label: '-ADV' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 10,
    cooldown: 5,
    tags: ['predator'],
  },

  {
    id: 'frog-spider-attack',
    type: 'active',
    category: 'predator',
    narrativeText: 'Something heavy drops from the leaf above. A spider, larger than you, lands close. Its legs tap the surface, reading vibrations.',
    narrativeVariants: [
      'A weight drops from the leaf above and lands beside you: a spider, bigger than you are. Its legs tap the leaf, feeling for you.',
      'Thump. A spider, larger than your whole body, right beside you. Its legs pat the surface, reading every tremor.',
    ],
    statEffects: [
      { stat: StatId.TRA, amount: 10, label: '+TRA' },
      { stat: StatId.ADV, amount: 8, label: '+ADV' },
    ],
    choices: [
      {
        id: 'leap-escape',
        label: 'Leap for your life',
        description: 'Jump.',
        narrativeResult: 'Legs extend fully. You land on a branch three body-lengths away. The spider hesitates. You hop again.',
        statEffects: [
          { stat: StatId.STR, amount: -3, label: '-STR' },
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
        deathChance: { probability: 0.008, cause: 'The spider was faster than your legs.' },
      },
      {
        id: 'toxic-defense',
        label: 'Secrete toxins',
        description: 'Push toxins to the skin surface.',
        narrativeResult: 'Your skin beads with mucus. The spider touches you with one palp, pulls back, and retreats.',
        statEffects: [
          { stat: StatId.TRA, amount: -8, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
        deathChance: {
          probability: 0.04,
          cause: 'Toxin reserves depleted. The spider bit and did not let go.',
          statModifiers: [{ stat: StatId.IMM, factor: -0.0005 }],
        },
      },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 8,
    cooldown: 6,
    tags: ['predator'],
  },

  {
    id: 'frog-bird-attack',
    type: 'passive',
    category: 'predator',
    narrativeText: 'A shadow flickers across the leaf. Something drops from above, fast and precise. A beak, open.',
    statEffects: [
      { stat: StatId.TRA, amount: 12, label: '+TRA' },
      { stat: StatId.ADV, amount: 8, label: '+ADV' },
    ],
    subEvents: [
      {
        eventId: 'frog-bird-kill',
        chance: 0.03,
        conditions: [],
        narrativeText: 'The beak closed around your body before you could leap.',
        footnote: '(Killed by bird)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Snatched by a bird. Your colors meant nothing to this one.' },
        ],
      },
      {
        eventId: 'frog-bird-kill-young',  // Young: small and slow off the leaf
        chance: 0.11,
        conditions: [{ type: 'age_range', max: 9 }],
        narrativeText: 'You are small and slow off the leaf. The beak takes you mid-hop.',
        footnote: '(Killed by bird)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Snatched by a bird while you were still small.' },
        ],
      },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 10,
    cooldown: 5,
    tags: ['predator', 'danger'],
    footnote: 'Some bird species have evolved resistance to poison dart frog toxins. The fire-bellied snake (Leimadophis epinephelus) is immune to their alkaloids.',
  },
  {
    id: 'frog-crab-encounter',
    type: 'passive',
    category: 'predator',
    narrativeText: 'Near the stream edge, pincers clamp down on your hind leg. A land crab, half-buried in mud, pulling you toward its burrow.',
    statEffects: [
      { stat: StatId.TRA, amount: 10, label: '+TRA' },
    ],
    subEvents: [
      {
        eventId: 'frog-crab-kill',
        chance: 0.015,
        conditions: [],
        narrativeText: 'The pincer held. You were dragged into the burrow.',
        footnote: '(Killed by land crab)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Dragged into a crab burrow. The toxins in your skin could not save you.' },
        ],
      },
      {
        eventId: 'frog-crab-kill-young',  // Young: too small to pull free
        chance: 0.09,
        conditions: [{ type: 'age_range', max: 9 }],
        narrativeText: 'The pincer closes across your whole body. You are too small to pull free.',
        footnote: '(Killed by land crab)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Dragged into a crab burrow while you were still small.' },
        ],
      },
    ],
    conditions: [
      { type: 'age_range', min: 3 },
    ],
    weight: 8,
    cooldown: 6,
    tags: ['predator'],
  },
  {
    id: 'frog-desiccation-crisis',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'The air is dry and still. Your skin tightens, cracking at the joints. The moisture is leaving you faster than you can absorb it from the ground.',
    statEffects: [
      { stat: StatId.HEA, amount: -8, label: '-HEA' },
      { stat: StatId.CLI, amount: 10, label: '+CLI' },
    ],
    subEvents: [
      {
        eventId: 'frog-desiccation-death',
        chance: 0.04,
        conditions: [],
        narrativeText: 'Your skin has dried to paper. You cannot move. The sun finds you.',
        footnote: '(Desiccation)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Desiccation. The dry spell lasted too long.' },
        ],
      },
      {
        eventId: 'frog-desiccation-death-young',  // Young: a small body holds little water
        chance: 0.10,
        conditions: [{ type: 'age_range', max: 9 }],
        narrativeText: 'Your small body dries faster than the ground can wet it.',
        footnote: '(Desiccation)',
        statEffects: [],
        consequences: [
          { type: 'death', cause: 'Desiccation. Too small to hold enough water through the dry spell.' },
        ],
      },
    ],
    conditions: [
      { type: 'season', seasons: ['winter'] },
    ],
    weight: 10,
    cooldown: 4,
    tags: ['environmental', 'danger'],
    footnote: 'Amphibians breathe through their skin and are highly vulnerable to desiccation. Extended dry periods can be lethal, especially for small species like poison dart frogs.',
  },

  // ══════════════════════════════════════════════
  //  REPRODUCTION / PARENTAL CARE
  // ══════════════════════════════════════════════

  {
    id: 'frog-courtship-display',
    type: 'active',
    category: 'reproduction',
    narrativeText: 'A female sits on the next leaf, oriented toward you. She has been there since your last call. She has not moved away.',
    statEffects: [
      { stat: StatId.HOM, amount: 5, label: '+HOM' },
    ],
    choices: [
      {
        id: 'lead-to-site',
        label: 'Lead her to your egg-laying site',
        description: 'Hop toward a damp, shaded leaf.',
        narrativeResult: 'You hop toward the damp leaf, pausing. She follows. She deposits eggs on the wet surface. You fertilize them.',
        statEffects: [
          { stat: StatId.HOM, amount: 5, label: '+HOM' },
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [
          { type: 'start_pregnancy', offspringCount: 0 },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'continue-calling',
        label: 'Keep calling to attract more females',
        description: 'Keep calling.',
        narrativeResult: 'You keep calling. The female waits, then hops away. The leaf is empty again.',
        statEffects: [
          { stat: StatId.ADV, amount: 3, label: '+ADV' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'sex', sex: 'male' },
      { type: 'age_range', min: 10 },
      // A male guards and wets one clutch at a time, and can court again once
      // it hatches. (It used to wait for a flag that clears only in January.)
      { type: 'no_flag', flag: 'carrying-eggs' },
    ],
    weight: 9,
    cooldown: 4,
    tags: ['reproduction', 'mate'],
  },

  {
    id: 'frog-female-courtship',
    type: 'active',
    category: 'reproduction',
    narrativeText: 'A male calls from a low leaf, a fast buzzing chirp you feel through the stem. He hops a short way, stops and calls again.',
    statEffects: [
      { stat: StatId.HOM, amount: 5, label: '+HOM' },
    ],
    choices: [
      {
        id: 'follow-male',
        label: 'Follow him',
        description: 'Lay your eggs where he leads you.',
        narrativeResult: 'You follow him to a damp leaf in the shade and lay your eggs on the wet surface. He stays with them.',
        statEffects: [
          { stat: StatId.WIS, amount: 2, label: '+WIS' },
        ],
        consequences: [
          { type: 'start_pregnancy', offspringCount: 0 },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'stay-feeding',
        label: 'Stay where you are',
        description: 'Keep feeding.',
        narrativeResult: 'You turn back to the ants. His calls go on behind you.',
        statEffects: [
          { stat: StatId.ADV, amount: 2, label: '+ADV' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    // A female lays again once her last tadpoles no longer need her eggs.
    // (Without this she could breed only through the engine's once-a-year
    // automatic mating.)
    conditions: [
      { type: 'species', speciesIds: ['poison-dart-frog'] },
      { type: 'sex', sex: 'female' },
      { type: 'age_range', min: 10 },
      { type: 'no_flag', flag: 'carrying-eggs' },
      { type: 'no_flag', flag: 'carrying-tadpoles' },
    ],
    weight: 10,
    cooldown: 2,
    tags: ['reproduction', 'mate'],
  },

  {
    id: 'frog-tadpole-transport',
    type: 'active',
    category: 'reproduction',
    narrativeText: 'Tadpoles wriggle on your back, stuck in mucus. The pull to climb is strong. Each one needs its own pool.',
    statEffects: [
      { stat: StatId.HOM, amount: 8, label: '+HOM' },
    ],
    choices: [
      {
        id: 'nearby-bromeliad',
        label: 'Use the nearest bromeliads',
        description: 'Use the closest pools.',
        narrativeResult: 'You climb the nearest trunk and deposit a tadpole in each bromeliad you find. Some pools are shallow. The climb is short.',
        statEffects: [
          { stat: StatId.STR, amount: -2, label: '-STR' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'carrying-tadpoles' },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'search-best-pools',
        label: 'Search for the best pools',
        description: 'Climb higher for deeper pools.',
        narrativeResult: 'You climb until the ground disappears below. Each bromeliad you test with a hind foot before depositing. The pools up here hold more water.',
        statEffects: [
          { stat: StatId.STR, amount: -5, label: '-STR' },
          { stat: StatId.WIS, amount: 5, label: '+WIS' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'carrying-tadpoles' },
        ],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      // In Oophaga pumilio the mother carries the hatched tadpoles up to the
      // pools, one or two at a time (the father guards and wets the eggs)
      { type: 'sex', sex: 'female' },
      { type: 'has_flag', flag: 'carrying-tadpoles' },
    ],
    weight: 18,
    cooldown: 6,
    tags: ['reproduction'],
  },

  {
    id: 'frog-egg-feeding',
    type: 'passive',
    category: 'reproduction',
    narrativeText: 'You climb to the bromeliad. The tadpole stirs when your weight shifts the plant. You deposit an unfertilized egg into the pool and climb back down.',
    statEffects: [
      { stat: StatId.HOM, amount: 5, label: '+HOM' },
      { stat: StatId.STR, amount: -2, label: '-STR' },
    ],
    consequences: [
      { type: 'modify_weight', amount: -2 },
    ],
    conditions: [
      { type: 'sex', sex: 'female' },
      { type: 'has_flag', flag: 'carrying-tadpoles' },  // Her tadpoles, in their pools (was another species' flag)
    ],
    weight: 14,
    cooldown: 2,
    tags: ['reproduction'],
  },

  // ══════════════════════════════════════════════
  //  ENVIRONMENTAL
  // ══════════════════════════════════════════════

  {
    id: 'frog-rain-event',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'Rain hits the leaves above and water runs down every surface. Your skin drinks it in. The ground vibrates with calling from all directions.',
    statEffects: [
      { stat: StatId.HEA, amount: 5, duration: 2, label: '+HEA (hydration)' },
      { stat: StatId.CLI, amount: -5, duration: 2, label: '-CLI (comfortable humidity)' },
    ],
    conditions: [
      { type: 'weather', weatherTypes: ['rain', 'storm'] },
    ],
    weight: 12,
    cooldown: 3,
    tags: ['environmental', 'weather'],
  },

  {
    id: 'frog-dry-spell',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'The leaf litter crackles dry underfoot. Your skin tightens. You press yourself under a log where the ground is still damp.',
    statEffects: [
      { stat: StatId.HEA, amount: -5, duration: 3, label: '-HEA (dehydration)' },
      { stat: StatId.CLI, amount: 8, duration: 3, label: '+CLI (dry conditions)' },
    ],
    conditions: [
      { type: 'weather', weatherTypes: ['clear'] },
      { type: 'season', seasons: ['winter'] },
    ],
    weight: 10,
    cooldown: 4,
    tags: ['environmental', 'weather'],
  },

  {
    id: 'frog-canopy-exploration',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A branch has fallen. Light pours through the gap above. New growth, new smells, unfamiliar insects moving through the litter.',
    statEffects: [
      { stat: StatId.NOV, amount: 5, label: '+NOV' },
    ],
    choices: [
      {
        id: 'explore-gap',
        label: 'Explore the light gap',
        description: 'Hop into the light gap.',
        narrativeResult: 'You move through the bright gap. New perches, new bromeliad pools. Insects here taste different.',
        statEffects: [
          { stat: StatId.NOV, amount: 5, label: '+NOV' },
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [
          { type: 'modify_weight', amount: 1 },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'stay-known',
        label: 'Stay in familiar territory',
        description: 'Stay where you know the ground.',
        narrativeResult: 'You turn back to known ground. Every log and leaf here is familiar under your feet.',
        statEffects: [
          { stat: StatId.TRA, amount: -3, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'age_range', min: 6 },
    ],
    weight: 8,
    cooldown: 6,
    tags: ['environmental'],
  },

  {
    id: 'frog-nightfall-chorus',
    type: 'passive',
    category: 'social',
    narrativeText: 'The light dims. Calls start from every direction, layered at different pitches. The ground buzzes with the sound. You add your own frequency to it.',
    statEffects: [
      { stat: StatId.HOM, amount: 3, duration: 2, label: '+HOM' },
      { stat: StatId.WIS, amount: 3, duration: 2, label: '+WIS' },
    ],
    conditions: [
      { type: 'age_range', min: 6 },
    ],
    weight: 8,
    cooldown: 4,
    tags: ['social', 'environmental'],
  },

  // ══════════════════════════════════════════════
  //  AGING / LATE GAME
  // ══════════════════════════════════════════════

  {
    id: 'frog-aging-wisdom',
    type: 'passive',
    category: 'health',
    narrativeText: 'Many wet seasons and dry seasons. You know every crevice, every pool, every ant trail in your range. Your skin color has deepened.',
    statEffects: [
      { stat: StatId.WIS, amount: 8, label: '+WIS' },
      { stat: StatId.STR, amount: -3, label: '-STR' },
    ],
    conditions: [
      { type: 'age_range', min: 60 },
      { type: 'no_flag', flag: 'aging-wisdom-noted' },
    ],
    consequences: [
      { type: 'set_flag', flag: 'aging-wisdom-noted' },
    ],
    weight: 20,
    tags: ['health', 'milestone'],
  },

  // ── Parasite Events ──
  {
    id: 'frog-chytrid-exposure',
    type: 'passive',
    category: 'health',
    narrativeText: 'The still water you crossed carried something. Your skin itches and thickens where the water touched it. Breathing through it is harder now.',
    statEffects: [
      { stat: StatId.HEA, amount: -4, label: '-HEA' },
      { stat: StatId.IMM, amount: -5, label: '-IMM' },
    ],
    consequences: [
      { type: 'add_parasite', parasiteId: 'chytrid-fungus' },
    ],
    conditions: [
      { type: 'no_parasite', parasiteId: 'chytrid-fungus' },
      { type: 'season', seasons: ['spring', 'summer'] },
    ],
    cooldown: 9999,
    weight: 3,
    tags: ['health', 'parasite'],
  },
  {
    id: 'frog-nematode-prey',
    type: 'passive',
    category: 'health',
    narrativeText: 'Something is wrong in your gut. The last ant tasted normal, but now there is a dull pressure inside that was not there before. It grows.',
    statEffects: [
      { stat: StatId.HEA, amount: -2, label: '-HEA' },
    ],
    consequences: [
      { type: 'add_parasite', parasiteId: 'frog-nematode' },
    ],
    conditions: [
      { type: 'no_parasite', parasiteId: 'frog-nematode' },
    ],
    cooldown: 9999,
    weight: 3,
    tags: ['health', 'parasite', 'foraging'],
  },
];
