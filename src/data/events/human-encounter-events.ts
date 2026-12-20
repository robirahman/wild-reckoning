import type { GameEvent } from '../../types/events';
import { StatId } from '../../types/stats';

/** Phase 7: Human encounter events — shared across multiple species. */
export const HUMAN_ENCOUNTER_EVENTS: GameEvent[] = [
  // ── Road Crossing (terrestrial) ──
  {
    id: 'human-road-crossing',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A strip of hard black ground stretches across your path. It smells of tar and burning. Machines roar past, lights sweeping the dark. Trees and browse on the far side, and nothing to hide behind in between.',
    statEffects: [
      { stat: StatId.TRA, amount: 8, label: '+TRA' },
      { stat: StatId.ADV, amount: 6, label: '+ADV' },
    ],
    choices: [
      {
        id: 'cross-road',
        label: 'Cross now',
        description: 'Run when the roaring stops.',
        narrativeResult: 'You sprint across the hard black surface. A machine roars past just behind you as you reach the far side.',
        statEffects: [
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'danger',
        deathChance: {
          probability: 0.04,
          cause: 'You misjudged the speed of an oncoming vehicle. The impact was instantaneous.',
          statModifiers: [{ stat: StatId.WIS, factor: -0.001 }],
        },
      },
      {
        id: 'wait-road',
        label: 'Wait for a safer moment',
        description: 'Look for a way under, or wait for dark.',
        narrativeResult: 'You follow the ditch until you find a hole running under the hard ground. It smells of rust and stale water. You come out on the far side.',
        statEffects: [
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
          { stat: StatId.TRA, amount: -3, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
    ],
    weight: 4,
    cooldown: 14,
    tags: ['human', 'environmental', 'danger'],
  },

  // ── Road Crossing in winter (northern species) ──
  {
    id: 'human-road-crossing-winter',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A strip of black ground cuts through the snow, scraped bare and crusted white. It smells of salt, and the salt pulls at you. Machines hiss past through the slush, throwing grit and brine. Cover on the far side, and nothing to hide behind in between.',
    statEffects: [
      { stat: StatId.TRA, amount: 8, label: '+TRA' },
      { stat: StatId.ADV, amount: 6, label: '+ADV' },
    ],
    choices: [
      {
        id: 'cross-road',
        label: 'Cross now',
        description: 'Run when the roaring stops.',
        narrativeResult: 'Your hooves skid on the ice halfway across, then catch. A machine roars past just behind you as you reach the snowbank.',
        statEffects: [
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'danger',
        deathChance: {
          probability: 0.05,
          cause: 'Your hooves went out from under you on the ice. The machine was on you before you could rise.',
          statModifiers: [{ stat: StatId.WIS, factor: -0.001 }],
        },
      },
      {
        id: 'wait-road',
        label: 'Wait for a safer moment',
        description: 'Look for a way under, or wait for dark.',
        narrativeResult: 'You wade the drifted ditch until you find a hole running under the hard ground, half-choked with snow. You squeeze through the frozen dark and come out on the far side.',
        statEffects: [
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
          { stat: StatId.TRA, amount: -3, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf'] },
      { type: 'season', seasons: ['winter'] },
    ],
    weight: 2,
    cooldown: 14,
    tags: ['human', 'environmental', 'danger'],
  },

  // ── Habitat Fragmentation ──
  {
    id: 'human-habitat-fragmentation',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'Where forest once stood, bare earth stretches to the horizon. Machines have stripped the land down to stumps and rutted mud. The smells of soil, diesel, and cut wood fill the air.',
    statEffects: [
      { stat: StatId.HOM, amount: 10, duration: 4, label: '+HOM (habitat loss)' },
      { stat: StatId.TRA, amount: 8, duration: 4, label: '+TRA (displacement)' },
    ],
    consequences: [
      { type: 'modify_weight', amount: -2 },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
    ],
    weight: 5,
    cooldown: 12,
    tags: ['human', 'environmental'],
  },

  // ── Conservation Ranger ──
  {
    id: 'human-conservation-ranger',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A human comes toward you slowly, making low, soft sounds. It holds a long, thin tube up to its face. It does not rush, and it does not stop. Its smell is sharp and wrong.',
    statEffects: [
      { stat: StatId.ADV, amount: 5, label: '+ADV' },
    ],
    choices: [
      {
        id: 'flee-ranger',
        label: 'Flee immediately',
        description: 'Run. Humans are never safe.',
        narrativeResult: 'You bolt for cover and crash into the underbrush. Something thuds into the ground where you stood. The human does not follow.',
        statEffects: [
          { stat: StatId.TRA, amount: 5, label: '+TRA' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'fled-researcher' },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'hold-still',
        label: 'Freeze and observe',
        description: 'Stay still. Maybe it will pass.',
        narrativeResult: 'A sting in your flank, then heaviness, then nothing. You wake with something stiff and tight around your neck and a sore spot where the sting went in. The humans are gone. An old ache in your body has eased.',
        statEffects: [
          { stat: StatId.HEA, amount: 5, duration: 6, label: '+HEA (medical treatment)' },
          { stat: StatId.NOV, amount: 5, label: '+NOV' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'tagged-by-researchers' },
        ],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
      { type: 'age_range', min: 6 },
      // A first meeting; later ones remember how the first went
      { type: 'no_flag', flag: 'tagged-by-researchers' },
      { type: 'no_flag', flag: 'fled-researcher' },
    ],
    weight: 4,
    cooldown: 20,
    tags: ['human', 'environmental'],
  },

  // ── The researchers return (after being tagged) ──
  {
    id: 'human-researcher-return-tagged',
    type: 'active',
    category: 'environmental',
    narrativeText: 'The soft-voiced human again, with the same sharp smell on its hands. The tight thing around your neck itches.',
    statEffects: [
      { stat: StatId.ADV, amount: 3, label: '+ADV' },
    ],
    choices: [
      {
        id: 'allow-checkup',
        label: 'Let it come close',
        description: 'Last time, you woke and the ache was less.',
        narrativeResult: 'The sting, the heavy sleep. You wake with the tight thing still around your neck and the humans gone. Your joints ache less than they did.',
        statEffects: [
          { stat: StatId.HEA, amount: 4, duration: 6, label: '+HEA' },
          { stat: StatId.WIS, amount: 2, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'slip-away',
        label: 'Slip away',
        description: 'Once was enough.',
        narrativeResult: 'You drift back into the trees before the human can raise the long tube. It does not follow.',
        statEffects: [],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
      { type: 'has_flag', flag: 'tagged-by-researchers' },
    ],
    weight: 3,
    cooldown: 30,
    tags: ['human', 'environmental'],
  },

  // ── The researchers return (after fleeing them) ──
  {
    id: 'human-researcher-return-fled',
    type: 'active',
    category: 'environmental',
    narrativeText: 'That scent again: the human with the long tube, and the sting that came out of it. Your muscles bunch to run.',
    statEffects: [
      { stat: StatId.TRA, amount: 4, label: '+TRA' },
    ],
    choices: [
      {
        id: 'flee-again',
        label: 'Run, as before',
        description: 'You know this one. Get away.',
        narrativeResult: 'You are gone before the human finishes raising the tube. You knew the smell this time, and you knew which way to run.',
        statEffects: [
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'hold-still',
        label: 'Hold your ground',
        description: 'It did not chase you before.',
        narrativeResult: 'A sting in your flank, then heaviness. You wake with something stiff and tight around your neck and a sore spot where the sting went in. The humans are gone.',
        statEffects: [
          { stat: StatId.HEA, amount: 5, duration: 6, label: '+HEA (medical treatment)' },
          { stat: StatId.NOV, amount: 5, label: '+NOV' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'tagged-by-researchers' },
          { type: 'remove_flag', flag: 'fled-researcher' },
        ],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
      { type: 'has_flag', flag: 'fled-researcher' },
      { type: 'no_flag', flag: 'tagged-by-researchers' },
    ],
    weight: 3,
    cooldown: 30,
    tags: ['human', 'environmental'],
  },

  // ── Camera Trap ──
  {
    id: 'human-camera-trap',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'A small box strapped to a tree blinks with a red light as you pass. A faint click sounds. You sniff it cautiously. It smells of metal, plastic, and faintly of human hands. It does not move or follow you.',
    statEffects: [
      { stat: StatId.NOV, amount: 3, label: '+NOV' },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
    ],
    weight: 5,
    cooldown: 10,
    tags: ['human', 'environmental'],
  },

  // ── Pesticide Drift ──
  {
    id: 'human-pesticide-drift',
    type: 'passive',
    category: 'health',
    narrativeText: 'A bitter chemical tang drifts on the wind from nearby farmland. The vegetation at the edge of your range is wilting, and the insects that feed on it are dying or gone. The poison is invisible, but your body knows something is wrong. A creeping nausea, a dullness behind the eyes.',
    statEffects: [
      { stat: StatId.HEA, amount: -8, duration: 4, label: '-HEA (pesticide exposure)' },
      { stat: StatId.IMM, amount: 8, duration: 4, label: '+IMM (toxin stress)' },
    ],
    consequences: [
      { type: 'modify_weight', amount: -1 },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant', 'monarch-butterfly', 'honeybee-worker'] },
    ],
    weight: 5,
    cooldown: 10,
    tags: ['human', 'health', 'pollution'],
  },

  // ── Fence Entanglement ──
  {
    id: 'human-fence-encounter',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A wire fence blocks your path, barbed at the top, its metal strands humming faintly in the wind. Beyond it, the trees and brush continue. The wire is sharp and smells of rust.',
    statEffects: [
      { stat: StatId.TRA, amount: 5, label: '+TRA' },
    ],
    choices: [
      {
        id: 'go-under',
        label: 'Crawl under',
        description: 'Find a gap beneath the lowest wire.',
        narrativeResult: 'You press yourself flat and wriggle beneath the bottom wire. A barb catches your hide, leaving a thin scratch, but you pull free.',
        statEffects: [
          { stat: StatId.HEA, amount: -2, label: '-HEA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'find-another-way',
        label: 'Look for an opening',
        description: 'Follow the fence until you find a gap or gate.',
        narrativeResult: 'You walk along the fence line until you find a section where the wire is broken and bent. You pass through easily, though the detour cost you time.',
        statEffects: [
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
    ],
    weight: 5,
    cooldown: 10,
    tags: ['human', 'environmental'],
  },

  // ── Noise Pollution ──
  {
    id: 'human-noise-pollution',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'A low, persistent rumble penetrates the air from beyond the tree line. The sound never stops. You cannot hear the subtle sounds you rely on. You feel exposed.',
    statEffects: [
      { stat: StatId.ADV, amount: 8, duration: 3, label: '+ADV (noise stress)' },
      { stat: StatId.NOV, amount: 5, duration: 3, label: '+NOV (lost acoustic cues)' },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant'] },
    ],
    weight: 5,
    cooldown: 8,
    tags: ['human', 'environmental'],
  },

  // ── Light Pollution (nocturnal/marine/insects) ──
  {
    id: 'human-light-pollution',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'An orange glow sits on the horizon, not sunrise but something constant. The stars are dim. The darkness you rely on for cover is weak. Shadows that should be deep are pale.',
    statEffects: [
      { stat: StatId.NOV, amount: 5, duration: 3, label: '+NOV (disorientation)' },
      { stat: StatId.ADV, amount: 3, duration: 3, label: '+ADV (reduced cover of darkness)' },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer', 'gray-wolf', 'african-elephant', 'monarch-butterfly', 'honeybee-worker'] },
    ],
    weight: 4,
    cooldown: 10,
    tags: ['human', 'environmental'],
  },

  // ── Fishing Boat (aquatic) ──
  {
    id: 'human-fishing-boat',
    type: 'active',
    category: 'environmental',
    narrativeText: 'A large shape passes through the water above, trailing nets and lines. The taste of engine exhaust spreads through the current. The noise scatters prey.',
    statEffects: [
      { stat: StatId.TRA, amount: 6, label: '+TRA' },
    ],
    choices: [
      {
        id: 'dive-deep-boat',
        label: 'Dive to avoid it',
        description: 'Go deep and wait for the disturbance to pass.',
        narrativeResult: 'You descend into the dim water, letting the noise and turbulence pass above you. When you surface, the boat is gone, trailing a plume of disturbed sediment.',
        statEffects: [
          { stat: StatId.STR, amount: -3, label: '-STR' },
          { stat: StatId.TRA, amount: -3, label: '-TRA' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'stay-course-boat',
        label: 'Hold your position',
        description: 'Let the boat pass. It may not notice you.',
        narrativeResult: 'The vessel churns past, its wake rocking you. A net trails dangerously close, but you slip past the mesh.',
        statEffects: [],
        consequences: [],
        revocable: false,
        style: 'default',
        deathChance: {
          probability: 0.04,
          cause: 'The fishing net caught you. Tangled in monofilament, you drowned before the crew even noticed.',
        },
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['chinook-salmon', 'green-sea-turtle', 'common-octopus'] },
    ],
    weight: 6,
    cooldown: 8,
    tags: ['human', 'environmental', 'aquatic'],
  },

  // ── Power Line (birds) ──
  {
    id: 'human-power-line',
    type: 'active',
    category: 'environmental',
    narrativeText: 'Cables stretch across your flight path, nearly invisible against the sky. Other birds perch on them, but in poor visibility the thin wires are hard to see until you are close.',
    statEffects: [
      { stat: StatId.ADV, amount: 5, label: '+ADV' },
    ],
    choices: [
      {
        id: 'fly-over-lines',
        label: 'Gain altitude',
        description: 'Climb above the power lines.',
        narrativeResult: 'You beat upward, clearing the cables by a comfortable margin. The effort costs you energy, but your feathers remain intact.',
        statEffects: [
          { stat: StatId.STR, amount: -2, label: '-STR' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
      },
      {
        id: 'fly-between-lines',
        label: 'Thread through the gap',
        description: 'Pass between the wires. Risky in low light.',
        narrativeResult: 'You angle your wings and shoot between the cables. A wire brushes your tail feathers. Close.',
        statEffects: [],
        consequences: [],
        revocable: false,
        style: 'danger',
        deathChance: {
          probability: 0.05,
          cause: 'You struck the power line at speed. The impact broke your wing, and you fell to the ground below the cables.',
          statModifiers: [{ stat: StatId.WIS, factor: -0.001 }],
        },
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['arctic-tern', 'monarch-butterfly'] },
    ],
    weight: 5,
    cooldown: 10,
    tags: ['human', 'environmental'],
  },

  // ── Plastic Debris (marine) ──
  {
    id: 'human-plastic-debris',
    type: 'passive',
    category: 'environmental',
    narrativeText: 'Fragments of plastic drift past. Bottle caps, shredded bags, tangles of line. Some are encrusted with algae, looking like food. The smaller pieces mix with the plankton and prey you depend on.',
    statEffects: [
      { stat: StatId.HEA, amount: -4, duration: 3, label: '-HEA (microplastic ingestion)' },
      { stat: StatId.NOV, amount: 3, label: '+NOV' },
    ],
    conditions: [
      { type: 'species', speciesIds: ['chinook-salmon', 'green-sea-turtle', 'common-octopus', 'arctic-tern'] },
    ],
    weight: 5,
    cooldown: 8,
    tags: ['human', 'environmental', 'pollution'],
  },

  // ── Deer Hunting: Rifle Season ──
  {
    id: 'deer-hunting-season',
    type: 'active',
    category: 'predator',
    // Superseded for deer by the simulation's November hunter encounter
    // (simulation/events/situations/profiles/predatorSpecies.ts), which
    // reads cover, the refuge chosen in October and past experience.
    simulated: true,
    narrativeText: 'Orange flickers between the trees. Boots crunch on frozen leaves. The sharp chemical smell of gun oil. Several shapes, moving in a line through the timber.',
    statEffects: [
      { stat: StatId.TRA, amount: 12, label: '+TRA' },
      { stat: StatId.ADV, amount: 10, label: '+ADV' },
    ],
    choices: [
      {
        id: 'freeze-hide',
        label: 'Freeze and hide',
        description: 'Drop into cover and stay absolutely still.',
        narrativeResult: 'You drop behind a deadfall. Your heart hammers. Boots pass close enough to smell the leather. The orange shapes move on.',
        statEffects: [
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
          { stat: StatId.WIS, amount: 3, label: '+WIS' },
        ],
        consequences: [],
        revocable: false,
        style: 'default',
        deathChance: {
          probability: 0.06,
          cause: 'Shot by a hunter during rifle season.',
          statModifiers: [{ stat: StatId.WIS, factor: -0.0005 }],
        },
      },
      {
        id: 'bolt-run',
        label: 'Bolt',
        description: 'Run. Now. Flag up, crashing through brush.',
        narrativeResult: 'You explode from cover, white flag raised, crashing through the underbrush. A crack splits the air behind you.',
        statEffects: [
          { stat: StatId.ADV, amount: -5, label: '-ADV' },
        ],
        consequences: [],
        revocable: false,
        style: 'danger',
        deathChance: {
          probability: 0.10,
          cause: 'A rifle shot. The round struck behind the shoulder. You ran, and then your legs folded under you.',
          statModifiers: [{ stat: StatId.HEA, factor: -0.001 }],
        },
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer'] },
      { type: 'season', seasons: ['autumn', 'winter'] },
      { type: 'age_range', min: 6 },
    ],
    weight: 14,
    cooldown: 4,
    tags: ['predator', 'danger', 'human', 'hunting'],
    footnote: 'In managed deer populations, regulated hunting is the #1 cause of mortality for adult deer, accounting for 30-45% of all deaths.',
  },

  // ── Deer Hunting: Bow Season ──
  {
    id: 'deer-bow-season',
    type: 'active',
    category: 'predator',
    narrativeText: 'Something wrong in the oak flat. A shape that does not belong, motionless in the canopy. The wind carries no scent. A faint mechanical sound.',
    statEffects: [
      { stat: StatId.TRA, amount: 8, label: '+TRA' },
    ],
    choices: [
      {
        id: 'circle-downwind',
        label: 'Circle downwind',
        description: 'Get the wind in your favor. You leave the acorns behind.',
        narrativeResult: 'You circle wide, testing the air. The wind brings the smell: sweat, rubber, chemical cover scent. You melt back into the timber.',
        statEffects: [
          { stat: StatId.WIS, amount: 5, label: '+WIS' },
          { stat: StatId.TRA, amount: -5, label: '-TRA' },
        ],
        consequences: [{ type: 'modify_weight', amount: -1 }],
        revocable: false,
        style: 'default',
      },
      {
        id: 'continue-feeding',
        label: 'Continue feeding',
        description: 'The acorns are thick here. Ignore the unease.',
        narrativeResult: 'You lower your head to the acorns. A whisper of displaced air.',
        statEffects: [],
        consequences: [{ type: 'modify_weight', amount: 3 }],
        revocable: false,
        style: 'danger',
        deathChance: {
          probability: 0.05,
          cause: 'An arrow through the lungs. You ran as far as the creek bottom before your legs gave out.',
          statModifiers: [{ stat: StatId.WIS, factor: -0.0005 }],
          // Bowhunters sit over trails and open feeding spots; thick cover spoils the shot
          cover: { open: 1.4, dense: 0.5 },
          flagMultipliers: [{ flag: 'survived-gun-season', multiplier: 0.8 }],
        },
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer'] },
      // Minnesota archery season runs from mid-September to the end of December
      { type: 'month', months: ['September', 'October', 'November', 'December'] },
    ],
    weight: 12,
    cooldown: 6,
    tags: ['predator', 'danger', 'human', 'hunting'],
  },

  // ── Deer Hunting: before the guns ──
  // Where a deer spends November decides most of its risk. Thick, wet cover
  // keeps hunters out but has little to eat; the oak ridges and field edges
  // are where the food is, and where the hunters walk.
  {
    id: 'deer-gun-season-approach',
    type: 'active',
    category: 'seasonal',
    narrativeText: 'More people in the woods each day. Boot rubber on the trails, fresh-cut branches where something was built in the trees, truck exhaust at the field edges at dawn. The smell of gun oil, once, on the wind.',
    statEffects: [
      { stat: StatId.ADV, amount: 4, label: '+ADV' },
    ],
    choices: [
      {
        id: 'retreat-swamp',
        label: 'Move into the cedar swamp',
        description: 'Thick, wet ground where people rarely walk. Little to eat there.',
        narrativeResult: 'You drift down into the swamp. Cedar and alder so close your flanks brush both sides. The browse is thin and bitter, but the only sounds are water and chickadees.',
        statEffects: [
          { stat: StatId.WIS, amount: 2, label: '+WIS' },
          { stat: StatId.HOM, amount: 4, duration: 4, label: '+HOM' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'gun-season-refuge' },
          { type: 'remove_flag', flag: 'gun-season-exposed' },
          { type: 'modify_weight', amount: -4 },
        ],
        revocable: false,
        style: 'default',
      },
      {
        id: 'stay-oaks',
        label: 'Stay on the oak ridges',
        description: 'The acorns and the field edges are here. So are the people, soon.',
        narrativeResult: 'You stay where the food is. Acorns under every oak, waste corn in the stubble at the field edge. Your sides fill out. The human smell gets stronger every morning.',
        statEffects: [
          { stat: StatId.HOM, amount: -3, label: '-HOM' },
        ],
        consequences: [
          { type: 'set_flag', flag: 'gun-season-exposed' },
          { type: 'remove_flag', flag: 'gun-season-refuge' },
          { type: 'modify_weight', amount: 5 },
        ],
        revocable: false,
        style: 'danger',
      },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer'] },
      { type: 'month', months: ['October'] },
      { type: 'age_range', min: 12 },
      { type: 'no_flag', flag: 'gun-season-refuge' },
      { type: 'no_flag', flag: 'gun-season-exposed' },
    ],
    weight: 40,
    cooldown: 20,
    tags: ['human', 'hunting', 'seasonal'],
    footnote: 'In hunted populations, deer that shift into dense escape cover during firearms season survive it far more often; it is one reason older deer are harder to hunt.',
  },

  // ── Deer Hunting: after the guns ──
  {
    id: 'deer-gun-season-ends',
    type: 'passive',
    category: 'seasonal',
    narrativeText: 'No boots on the ridges. No gun oil on the wind, no crack and echo at dawn. The trucks are gone from the field edges. You move out along the old trails, slowly, and nothing follows.',
    statEffects: [
      { stat: StatId.TRA, amount: -4, label: '-TRA' },
      { stat: StatId.WIS, amount: 3, label: '+WIS' },
    ],
    consequences: [
      { type: 'set_flag', flag: 'survived-gun-season' },
      { type: 'remove_flag', flag: 'gun-season-refuge' },
      { type: 'remove_flag', flag: 'gun-season-exposed' },
    ],
    conditions: [
      { type: 'species', speciesIds: ['white-tailed-deer'] },
      { type: 'month', months: ['December'] },
      { type: 'age_range', min: 12 },
    ],
    weight: 60,
    cooldown: 30,
    tags: ['human', 'seasonal'],
  },
];
