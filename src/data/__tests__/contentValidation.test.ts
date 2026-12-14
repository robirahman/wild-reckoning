import { describe, it, expect, vi } from 'vitest';
import { getAllSpeciesBundles } from '../species';
import { STORYLINES } from '../storylines';
import { getRegionDefinition, REGION_DEFINITIONS } from '../regions';
import { TEMPLATE_VARIABLES, resolveTemplate, type GenerationContext } from '../../engine/EventGenerator';
import { AMBIENT_TEXTS } from '../ambientText';
import { JOURNAL_LINES, generateAmbientText, synthesizeJournalEntry } from '../../engine/AmbientTextGenerator';
import { describeConfinement } from '../../engine/captivity';
import { INSTINCT_URGES } from '../../engine/needs';
import { timeSkipEvent } from '../../engine/FastForward';
import { MONTH_TO_SEASON } from '../../types/world';
import { BACKSTORY_OPTIONS } from '../../types/species';
import { createRng } from '../../engine/RandomUtils';
import { createInitialTime } from '../../engine/TimeSystem';
import { createInitialAnimal } from '../../store/slices/helpers';
import { DEFAULT_BEHAVIORAL_SETTINGS } from '../../types/behavior';
import { renderAnimalPerspective } from '../../simulation/narrative/renderer';
import {
  CONSPECIFIC_DETECTIONS,
  VEHICLE_DETECTIONS,
  TERRAIN_DETECTIONS,
  WEATHER_DETECTIONS,
  UNKNOWN_DETECTIONS,
  GENERIC_DETECTIONS,
} from '../../simulation/narrative/templates/detection';
import { GameAPI } from '../../api/GameAPI';
import { createGameStore } from '../../store/gameStore';
import { installLocalStorage } from '../../test-utils/localStorage';
import type { Consequence, EventChoice, GameEvent, ResolvedEvent } from '../../types/events';
import type { NPC } from '../../types/npc';
import type { SpeciesDataBundle } from '../../types/speciesConfig';
import type { TurnResult } from '../../types/turnResult';
import type { EntityArchetype, NarrativeContext, NarrativeEntity } from '../../simulation/narrative/types';

const TOKEN = /\{\{\s*([\w.]+)\s*\}\}/g;
const supported = new Set<string>(TEMPLATE_VARIABLES);

function deathCauses(consequences?: Consequence[]): string[] {
  return (consequences ?? []).flatMap((c) => (c.type === 'death' ? [c.cause] : []));
}

function choiceTexts(choices?: EventChoice[]): string[] {
  return (choices ?? []).flatMap((c) => [
    c.label,
    c.description ?? '',
    c.narrativeResult ?? '',
    c.deathChance?.cause ?? '',
    ...(c.deathChance?.escapeOptions ?? []).flatMap((o) => [o.label, o.description]),
    ...deathCauses(c.consequences),
  ]);
}

function eventTexts(e: GameEvent): string[] {
  return [
    e.narrativeText,
    ...(e.narrativeVariants ?? []),
    ...(e.subEvents ?? []).flatMap((s) => [s.narrativeText, ...deathCauses(s.consequences)]),
    ...choiceTexts(e.choices),
    ...deathCauses(e.consequences),
  ];
}

/** Every piece of authored text the player can see, with where it lives */
const sources: { where: string; texts: string[]; bundle?: SpeciesDataBundle }[] = [
  ...getAllSpeciesBundles().flatMap((bundle) =>
    bundle.events.map((e) => ({ where: `${bundle.config.id}/${e.id}`, texts: eventTexts(e), bundle }))),
  ...STORYLINES.flatMap((def) =>
    def.steps.map((step) => ({
      where: `storyline ${def.id}/${step.id}`,
      texts: [step.narrativeText, ...choiceTexts(step.choices), ...deathCauses(step.consequences)],
    }))),
];

/**
 * Everything said from inside the animal: event and storyline text with its
 * variants, choices, results and death causes, plus ambient lines,
 * backstories, offspring deaths, journal lines and simulation openings.
 * Footnotes are deliberately out of character and stay out of this list.
 */
const inCharacter: { where: string; text: string }[] = [
  ...sources.flatMap((src) => src.texts.filter(Boolean).map((text) => ({ where: src.where, text }))),
  ...AMBIENT_TEXTS.map((a) => ({ where: `ambient ${a.id}`, text: a.text })),
  ...getAllSpeciesBundles().flatMap((b) => [
    ...b.backstories.map((bs) => ({ where: `${b.config.id} backstory ${bs.type}`, text: bs.description })),
    ...(b.config.reproduction.type === 'iteroparous' ? b.config.reproduction.offspringDeathCauses : [])
      .map((cause) => ({ where: `${b.config.id} offspring death`, text: cause })),
  ]),
  ...BACKSTORY_OPTIONS.map((bs) => ({ where: `default backstory ${bs.type}`, text: bs.description })),
  ...Object.entries(JOURNAL_LINES).map(([key, text]) => ({ where: `journal ${key}`, text })),
  ...[CONSPECIFIC_DETECTIONS, VEHICLE_DETECTIONS, TERRAIN_DETECTIONS, WEATHER_DETECTIONS, UNKNOWN_DETECTIONS, GENERIC_DETECTIONS]
    .flat().map((d) => ({ where: `detection (${d.sense})`, text: d.text })),
];

function offending(texts: { where: string; text: string }[], pattern: RegExp): string[] {
  return texts.filter(({ text }) => pattern.test(text)).map(({ where, text }) => `${where}: ${text}`);
}

function npc(type: NPC['type'], name: string): NPC {
  return {
    id: `npc-${type}`, name, type, speciesId: 'x', speciesLabel: 'x', relationship: 'neutral',
    alive: true, introducedOnTurn: 1, lastSeenTurn: 1, encounters: 2,
  } as NPC;
}

function contextFor(bundle: SpeciesDataBundle, sex: 'male' | 'female', withNPCs: boolean): GenerationContext {
  return {
    animal: createInitialAnimal(bundle.config, bundle.backstories[0], sex),
    time: createInitialTime(5, 1),
    behavior: DEFAULT_BEHAVIORAL_SETTINGS,
    cooldowns: {},
    rng: createRng(1),
    events: [],
    config: bundle.config,
    npcs: withNPCs
      ? [npc('rival', 'Scar'), npc('ally', 'Fern'), npc('predator', 'Gray'), npc('mate', 'Ash')]
      : [],
    regionDef: getRegionDefinition(bundle.config.defaultRegion),
  };
}

describe('event structure', () => {
  it('gives choices only to active events, which the event list shows with buttons', () => {
    // A passive event is listed without buttons, but its choice would still
    // be pending, so the turn could never end
    const passiveWithChoices = getAllSpeciesBundles().flatMap((b) =>
      b.events
        .filter((e) => e.type === 'passive' && (e.choices?.length ?? 0) > 0)
        .map((e) => `${b.config.id}: ${e.id}`));
    expect(passiveWithChoices).toEqual([]);
  });
});

describe('authored text', () => {
  it('only uses template variables the resolver supports', () => {
    const unknown = sources.flatMap((src) =>
      src.texts.flatMap((text) => [...text.matchAll(TOKEN)]
        .map((m) => m[1])
        .filter((name) => !supported.has(name))
        .map((name) => `${src.where}: {{${name}}}`)));
    expect(unknown).toEqual([]);
  });

  it('renders completely for either sex, with or without named NPCs', () => {
    const deer = getAllSpeciesBundles().find((b) => b.config.id === 'white-tailed-deer')!;
    const leftovers: string[] = [];
    for (const sex of ['female', 'male'] as const) {
      for (const withNPCs of [true, false]) {
        for (const src of sources) {
          const ctx = contextFor(src.bundle ?? deer, sex, withNPCs);
          for (const text of src.texts) {
            const rendered = resolveTemplate(text, ctx);
            if (rendered.includes('{{') || rendered.includes('}}')) leftovers.push(`${src.where}: ${rendered.slice(0, 80)}`);
          }
        }
      }
    }
    expect(leftovers).toEqual([]);
  });
});

describe('template resolver', () => {
  const deer = getAllSpeciesBundles().find((b) => b.config.id === 'white-tailed-deer')!;

  it('uses object pronouns where the sentence needs them', () => {
    expect(resolveTemplate('It let {{animal.sex_object}} pass.', contextFor(deer, 'male', false))).toBe('It let him pass.');
    expect(resolveTemplate('It let {{animal.sex_object}} pass.', contextFor(deer, 'female', false))).toBe('It let her pass.');
  });

  it('capitalizes a fallback name that opens a sentence', () => {
    const ctx = contextFor(deer, 'female', false);
    expect(resolveTemplate('{{npc.ally.name}} grazes nearby. You watch {{npc.ally.name}}.', ctx))
      .toBe('A companion grazes nearby. You watch a companion.');
  });

  it('never shows braces for an unknown variable', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const rendered = resolveTemplate('Fresh signs of another {{species}} appear.', contextFor(deer, 'female', false));
    expect(rendered).toBe('Fresh signs of another white-tailed deer appear.');
    warn.mockRestore();
  });
});

describe('perspective', () => {
  // The game speaks from inside the animal, which knows nothing about the
  // game or its controls (see docs/NARRATIVE_REWRITE.md)
  const TALKS_TO_PLAYER = /\b(behaviou?ral settings?|settings|buttons?|click on|fast-forward|stat bars?|game over|the player)\b|\b(raise|lower|increase|decrease)\s+(your\s+)?(foraging|caution|exploration|belligerence|sociability|mating)\b/i;

  it('never talks to the player about the game', () => {
    const texts = [
      ...sources.flatMap((src) => src.texts.map((text) => ({ where: src.where, text }))),
      ...AMBIENT_TEXTS.map((a) => ({ where: `ambient ${a.id}`, text: a.text })),
      ...['industrial shed', 'concrete pen', 'elsewhere'].flatMap((habitat) =>
        [0, 1, 2].map((turn) => ({ where: `confinement ${habitat}`, text: describeConfinement(habitat, turn) }))),
      ...Object.entries(INSTINCT_URGES).flatMap(([behavior, urges]) =>
        Object.values(urges).map((text) => ({ where: `instinct urge ${behavior}`, text }))),
    ];
    expect(texts.filter(({ text }) => TALKS_TO_PLAYER.test(text)).map(({ where, text }) => `${where}: ${text}`)).toEqual([]);
  });

  it('describes a fast-forward skip as the animal lived it', () => {
    const deer = getAllSpeciesBundles().find((b) => b.config.id === 'white-tailed-deer')!;
    const card = timeSkipEvent({
      turnsAdvanced: 12,
      turnsRequested: 12,
      from: { month: 'June', year: 1, season: 'summer' },
      to: { month: 'September', year: 1, season: 'autumn' },
      startWeight: 84,
      weightChange: 30,
      temperatureChange: -12,
      developments: ['The restless pull toward males has gone quiet. Something has changed inside you.'],
      stoppedFor: 'a birth',
    }, deer.config, 13).resolvedNarrative;
    expect(card).toBe('The days run together. It is colder now. Your body is heavier and fuller than it was. '
      + 'The restless pull toward males has gone quiet. Something has changed inside you.');
    // No calendar, units, concepts the animal can't have, or talk of the game itself
    expect(card).not.toMatch(/\d|June|September|weeks?\b|lbs?\b|pregnan|fast-forward|paused/i);
  });
});

describe('seasonal wording', () => {
  // Deer and wolves live where summers are warm, so snow and ice need winter
  const COLD = /\b(snow|snowy|snowdrifts?|frozen|icy|blizzard)\b/i;
  const HOT_GROUND = /\bhot\s+(black\s+)?(ground|pavement|asphalt|road|surface|tar)\b/i;

  it("doesn't describe snow in summer or hot pavement in winter for northern forest animals", () => {
    const problems: string[] = [];
    for (const bundle of getAllSpeciesBundles().filter((b) => ['white-tailed-deer', 'gray-wolf'].includes(b.config.id))) {
      for (const e of bundle.events) {
        // Simulation-mode species never see events the simulation replaces
        if (e.simulated && bundle.config.anatomyId) continue;
        const seasons = e.conditions.find((c) => c.type === 'season');
        const months = e.conditions.find((c) => c.type === 'month');
        const weather = e.conditions.find((c) => c.type === 'weather');
        // Cold weather (a blizzard, snow, frost) only happens in winter
        const coldWeatherOnly = weather?.type === 'weather' && weather.weatherTypes.every((w) => ['blizzard', 'snow', 'frost'].includes(w));
        const allowed = coldWeatherOnly ? ['winter']
          : months?.type === 'month' ? months.months.map((m) => MONTH_TO_SEASON[m])
          : seasons?.type === 'season' ? seasons.seasons : ['spring', 'summer', 'autumn', 'winter'];
        const text = eventTexts(e).join(' ');
        if (COLD.test(text) && allowed.includes('summer')) problems.push(`${e.id}: cold wording in summer`);
        if (HOT_GROUND.test(text) && allowed.includes('winter')) problems.push(`${e.id}: hot ground in winter`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe('in-character text', () => {
  // The animal knows its surroundings by smell and feel, not by name
  const placeNames = [
    ...Object.values(REGION_DEFINITIONS).map((r) => r.name),
    ...getAllSpeciesBundles().flatMap((b) => [b.config.defaultRegionDisplayName, b.config.templateVars.regionName]),
    'Minnesota', 'Hudson Bay', 'Pacific', 'Atlantic', 'Caribbean', 'Mediterranean', 'Florida', 'Mexico', 'Mexican',
    'Texas', 'Costa Rica', 'Africa', 'African', 'Kenya', 'Tanzania', 'Serengeti', 'Great Lakes', 'Midwest', 'Columbia',
    'Antarctic', 'Antarctica', 'Arctic', 'Iceland', 'Icelandic', 'Michigan', 'Wisconsin', 'Ontario', 'Alaska', 'Canada',
    'Greenland', 'Sargasso', 'Bermuda', 'Hawaii', 'Brazil', 'Oyamel',
  ];
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const PLACE = new RegExp(`\\b(${[...new Set(placeNames)].map(escape).join('|')})\\b`);
  // Template variables that put a place or species name into the prose
  const NAME_VARIABLE = /\{\{\s*(region\.name|animal\.species)\s*\}\}/;

  // Third-person narration of the player animal: pronoun variables, or a narrator naming it
  const THIRD_PERSON_VARIABLE = /\{\{\s*animal\.sex_(pronoun|object|possessive)\s*\}\}/;
  const NARRATOR = /\b(the|this) (animal|creature)\b/i;
  const THIRD_PERSON_PRONOUN = /\b(she|he|her|hers|herself|him|his|himself)\b/i;

  // An internal label shown as prose: "(low viability)", or a sentence that starts in lowercase
  const RAW_LABEL = /\([a-z][^)]*\)|[.!?] [a-z]/;

  // Things only humans know (docs/NARRATIVE_REWRITE.md, "Human-only concepts"): instruments, institutions, statistics
  const HUMAN_ONLY = /\b(GPS|research\w*|scientists?|science|satellites?|data|databases?|biologists?|telemetry|transmitters?|conservation\w*|statistics?|percent(age)?s?|per cent)\b|\d\s*%|\b\d+x\b/i;
  // Units of measure, with a number ("fifty yards", "two pounds") or unambiguous on their own ("miles")
  const NUMBER = String.raw`(?:\d[\d,.]*|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|few|several|half an?|quarter)`;
  const UNITS = new RegExp([
    String.raw`\b${NUMBER}[\s-]+(miles?|kilomet(er|re)s?|(centi|milli)?met(er|re)s?|yards?|pounds?|tons?|tonnes?|inch(es)?|degrees?)\b`,
    String.raw`\b(\d[\d,.]*|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|few|several)\s+(feet|foot)\b`,
    String.raw`\b(two|three|four|five|six|seven|eight|nine)\s+feet\s+(of|deep|high|tall|long|wide|away|across|below|above|from)\b`,
    String.raw`\bmiles?\b`, String.raw`\b(kilo|centi|milli)?met(er|re)s\b`, String.raw`\binches\b`, String.raw`\binch by inch\b`,
    String.raw`\bwithin yards\b`, String.raw`\b\d[\d,.]*\s*(km|cm|mm|kg|lbs?|ft|mph)\b`, '°',
  ].join('|'), 'i');
  // Being reworked separately (deer hunting, road crossings, wolf encounters): remove an id once its rework lands
  const REWORK_PENDING = new Set<string>([]);
  const eventId = (where: string) => where.split('/')[1];

  it('names no regions or places', () => {
    expect(offending(inCharacter, PLACE)).toEqual([]);
    expect(offending(inCharacter, NAME_VARIABLE)).toEqual([]);
  });

  it('never narrates the animal in the third person', () => {
    expect(offending(inCharacter, THIRD_PERSON_VARIABLE)).toEqual([]);
    expect(offending(inCharacter, NARRATOR)).toEqual([]);
  });

  it('writes the journal in the second person, whatever the turn held', () => {
    const turn = (over: Partial<TurnResult>): TurnResult => ({
      eventOutcomes: [], healthNarratives: [], weightChange: 0, newParasites: [], newInjuries: [],
      statDelta: {} as TurnResult['statDelta'], ...over,
    });
    const turns = [
      turn({}), turn({ weightChange: -3 }), turn({ weightChange: 3 }),
      turn({ newInjuries: ['Gunshot Wound'], newParasites: ['Winter Tick'] }),
    ];
    for (const animalSex of ['female', 'male'] as const) {
      for (const speciesId of ['white-tailed-deer', 'chinook-salmon', 'pig']) {
        for (const [i, result] of turns.entries()) {
          const entry = synthesizeJournalEntry(result, { season: 'winter', speciesId, regionId: 'x', rng: createRng(i), animalSex });
          expect(entry, entry).not.toMatch(THIRD_PERSON_PRONOUN);
          expect(entry, entry).not.toMatch(/Gunshot|Winter Tick/);
        }
      }
    }
    for (const line of Object.values(JOURNAL_LINES)) expect(line).not.toMatch(THIRD_PERSON_PRONOUN);
    expect(Object.values(JOURNAL_LINES).filter((line) => !/\byour?\b/i.test(line))).toEqual([JOURNAL_LINES.quiet]);
  });

  it('shows no raw internal labels', () => {
    expect(offending(inCharacter, RAW_LABEL)).toEqual([]);
  });

  it('holds no human-only knowledge: instruments, research, statistics, units of measure', () => {
    expect(offending(inCharacter, HUMAN_ONLY)).toEqual([]);
    expect(offending(inCharacter.filter(({ where }) => !REWORK_PENDING.has(eventId(where))), UNITS)).toEqual([]);
  });

  it('keeps ambient lines about a body only one sex has to that sex', () => {
    const SEXED_BODY = /\byour\s+(\w+\s+){0,2}(antlers?|velvet|udders?|teats?|kype|womb)\b|\b(pregnan\w*|gestat\w*|lactat\w*|musth|estrus|in heat)\b/i;
    const unfiltered = AMBIENT_TEXTS.filter((a) => SEXED_BODY.test(a.text) && !a.sexes);
    expect(unfiltered.map((a) => `${a.id}: ${a.text}`)).toEqual([]);

    // And the filter holds: does never feel antlers in velvet, bucks do
    const heard = (animalSex: 'female' | 'male') => new Set(Array.from({ length: 300 }, (_, seed) =>
      generateAmbientText({ season: 'spring', speciesId: 'white-tailed-deer', regionId: 'northern-minnesota', rng: createRng(seed), animalSex })));
    expect([...heard('female')].filter((text) => text?.includes('antlers'))).toEqual([]);
    expect([...heard('male')].some((text) => text?.includes('antlers'))).toBe(true);
  });
});

describe('simulation openings', () => {
  // An entity's actualIdentity is a debriefing label; play text says what the senses pick up
  const archetypes: (EntityArchetype | 'not-an-archetype')[] = [
    'predator-canid', 'predator-felid', 'predator-human', 'conspecific', 'vehicle', 'terrain', 'weather', 'unknown', 'not-an-archetype',
  ];
  const senses: NarrativeEntity['primarySense'][] = ['sight', 'smell', 'sound', 'touch', 'vibration'];
  const times = ['dawn', 'day', 'dusk', 'night'] as const;

  it('never name an entity, whatever the WIS', () => {
    const leaks: string[] = [];
    for (const archetype of archetypes) {
      for (const primarySense of senses) {
        for (const timeOfDay of times) {
          const entity = {
            perceivedAs: 'a single small fawn struggling to stand',
            actualIdentity: 'single fragile fawn (low viability)',
            wisdomThreshold: 0,
            primarySense,
            archetype,
          } as NarrativeEntity;
          const ctx: NarrativeContext = {
            eventCategory: 'reproduction', eventType: 'test', entities: [entity], actions: [], bodyEffects: [],
            environment: { timeOfDay, season: 'spring' }, emotionalTone: 'calm',
          };
          for (const seed of [1, 2, 3]) {
            const text = renderAnimalPerspective(ctx, 100, createRng(seed));
            if (!text || /viability|fragile fawn/.test(text) || /\(|[.!?] [a-z]/.test(text) || !/^[A-Z]/.test(text)) {
              leaks.push(`${archetype}/${primarySense}/${timeOfDay}: ${text}`);
            }
          }
        }
      }
    }
    expect(leaks).toEqual([]);
  });
});

describe('played text', () => {
  /** Every piece of player-visible text a generated event can show */
  function visibleText(event: ResolvedEvent): string[] {
    return [
      event.resolvedNarrative,
      ...event.triggeredSubEvents.map((s) => s.narrativeText),
      ...choiceTexts(event.definition.choices),
    ].filter(Boolean);
  }

  it('shows no raw labels, place names or third-person journal lines in deer lives', () => {
    installLocalStorage();
    const PLACE_OR_LABEL = /\{\{|\([a-z][^)]*\)|[.!?] [a-z]|Minnesota|Hudson|\bscientists?\b|\bGPS\b/;
    const problems: string[] = [];
    for (const [seed, sex] of [[21, 'female'], [22, 'male'], [23, 'female'], [24, 'male']] as const) {
      const store = createGameStore();
      const game = new GameAPI(store);
      game.start({ species: 'white-tailed-deer', backstory: 'wild-born', sex, seed });
      for (let turn = 0; turn < 60 && store.getState().phase === 'playing'; turn++) {
        game.generateTurn();
        if (store.getState().phase !== 'playing') break;
        for (const event of store.getState().currentEvents) {
          for (const text of visibleText(event)) {
            if (PLACE_OR_LABEL.test(text)) problems.push(`${event.definition.id}: ${text}`);
          }
        }
        game.autoChoose('cautious');
        const result = game.endTurn();
        if (result.journalEntry && /\b(she|he|her|him|his)\b/i.test(result.journalEntry)) problems.push(`journal: ${result.journalEntry}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
