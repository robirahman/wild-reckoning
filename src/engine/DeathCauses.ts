import type { AnimalState } from '../types/species';
import type { SpeciesConfig } from '../types/speciesConfig';
import type { ParasiteDefinition, InjuryDefinition } from '../types/health';
import { StatId } from '../types/stats';
import { starvationDebuffThreshold } from '../simulation/physiology/helpers';

/**
 * Death causes are prose written for the death screen ("An arrow through the
 * lungs. You ran as far as the creek bottom…"). For statistics and calibration they are
 * grouped into categories here, so the prose can stay free.
 */
export type DeathCategory =
  | 'hunting'
  | 'predation'
  | 'starvation'
  | 'disease'
  | 'injury'
  | 'exhaustion'
  | 'vehicle'
  | 'fishing'
  | 'drowning'
  | 'exposure'
  | 'pollution'
  | 'conflict'
  | 'old-age'
  | 'after-spawning'
  | 'slaughter'
  | 'other';

const RULES: [DeathCategory, RegExp][] = [
  ['after-spawning', /spawning|the cycle is complete|eggs hatch|brood|after laying eggs|inside the natal fig|post-mating senescence/i],
  ['slaughter', /slaughter|stunned|processing plant|culled/i],
  ['old-age', /old age|senescence|worn by seasons/i],
  // Death texts are written from the animal's senses: a rifle is "a crack" from a "lit shape"
  ['hunting', /hunter|rifle|arrow|bullet|gunshot|\bshot\b|poach|harpoon|\bbow\b|trap|snare|lit shape|impact behind the shoulder|a blow to the ribs|a crack from above|thudding roar|caliber/i],
  ['exhaustion', /fish ladder|worn wings failed/i],
  // A fire that crosses a road is still a fire
  ['exposure', /the fire jumped|smoke and heat/i],
  ['fishing', /\bnet\b|bycatch|longline|hook|trawl|gillnet|fishing/i],
  ['vehicle', /vehicle|\btruck\b|\bcar\b|the machine|headlights|propeller|vessel|boat|collision|road|something hard and spinning|bright light, filling|lights from a direction/i],
  ['pollution', /\boil\b|plastic|chemical|pesticide|poison|toxic|contaminat|drifting raft/i],
  ['starvation', /starv|emaciat|reserves ran out|nothing left to burn|drought|the river was dry/i],
  // Predators that drown their prey, before plain drowning
  ['predation', /skua|\bgull\b|a pull from below/i],
  ['drowning', /drown|the water closed|ice gave way|ice .{0,40}broke under you|pulled you under|head goes under/i],
  ['exposure', /hypotherm|froze to death|frozen|frost|cold stun|heat stroke|dehydrat|desiccat|exposure|storm|hurricane|blizzard|\bfire\b(?! ants?)|flames|smoke|bright flickering|warm water|overheated|thermal stress|dried out|waterlogged|open water, no bottom/i],
  ['disease', /complications|disease|infection|parasite|virus|bacteri|fungal|chytrid|fever|sepsis/i],
  // Killed by its own kind: rivals, an alpha, a stranger from another pack
  ['conflict', /rival|territor|dispute|alpha|the stranger|intruder|another (male|female|bull|buck|wolf|bear)|dominant|infanticid|a bigger bear|big male|grapple|bear whose trail|his jaws|his tines|bit into your neck|antlers lock|killed by the male/i],
  ['predation', /wolf|wolves|coyote|cougar|bobcat|lynx|bear|lion|hyena|crocodile|shark|orca|seal|eagle|hawk|owl|falcon|peregrine|kingbird|merlin|heron|snake|spider|orb-weaver|\bants?\b|bird|\bfish\b|eel|grouper|dolphin|moray|fox|mouse|raptor|predator|jaws|talons|dragonfly|darner|mantis|robber fly|wasp|crab|cornered|teeth on your|they came from behind|more of them came|they close the gap|they reach you|a paw slammed|caught (while|mid)|plucked from|snatched from/i],
  ['injury', /charged|hoof|antler|gored|kick|trampl|wound|fracture|bleed|injur|fell|fall\b|spine|neck|moose|dashed against/i],
  ['exhaustion', /exhaust|systemic|gave out|wore you down/i],
];

/** Group a death cause's prose into a category. */
export function categorizeDeathCause(cause: string | undefined): DeathCategory {
  if (!cause) return 'other';
  for (const [category, pattern] of RULES) {
    if (pattern.test(cause)) return category;
  }
  return 'other';
}

/**
 * Name a death from health running out by what wore the animal down, instead
 * of "Systemic Failure": starvation if it was near-starved, else its worst
 * infection or wound, else the plain accumulation of hardship.
 */
export function healthFailureCause(
  animal: AnimalState,
  config: SpeciesConfig,
  parasites: Record<string, ParasiteDefinition>,
  injuries: Record<string, InjuryDefinition>,
): string {
  if (animal.weight < starvationDebuffThreshold(config, animal.sex, animal.age)) {
    return 'Starvation -- your reserves ran out, and with them everything else. Your body had nothing left to burn.';
  }

  // The infection or wound that took the most health, if it took a large share
  const drain: Record<string, number> = {};
  let totalDrain = 0;
  for (const mod of animal.stats[StatId.HEA].modifiers) {
    if (mod.amount >= 0) continue;
    totalDrain -= mod.amount;
    if (mod.sourceType === 'parasite' || mod.sourceType === 'injury') {
      const key = `${mod.sourceType}:${mod.source}`;
      drain[key] = (drain[key] ?? 0) - mod.amount;
    }
  }
  const worst = Object.entries(drain).sort((a, b) => b[1] - a[1])[0];
  if (worst && worst[1] >= 0.4 * totalDrain) {
    const [key] = worst;
    const name = key.slice(key.indexOf(':') + 1);
    if (key.startsWith('parasite:')) {
      const def = Object.values(parasites).find((p) => p.name === name || p.id === name);
      const scientific = def?.scientificName ? ` (${def.scientificName})` : '';
      return `Died from complications of ${def?.name ?? name}${scientific}. The infection wore you down until your body gave out.`;
    }
    const injury = Object.values(injuries).find((d) => d.name === name || d.id === name);
    return `${injury?.name ?? name} never healed. The wound wore you down until your body gave out.`;
  }

  return 'Exhaustion -- one hardship after another, with no time to recover between them, until your body gave out.';
}
