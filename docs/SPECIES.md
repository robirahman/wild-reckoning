# Species Reference — Wild Reckoning

Biological targets for each playable species. Used to calibrate survival duration,
body weight, reproductive output, and death cause distribution.

The core calibration constraint: **among animals that reach breeding age, mean lifetime
fitness = 2 for each sex** (demographic replacement for a stable population: every
offspring has two parents). Across all lives the mean is 2 × the real share of animals
that reach breeding age from the game's starting age, so for most species most lives
score 0. Survival to adulthood, lifespans and causes of death are calibrated to field
data; the grade follows from them. For K-selected species most breeders raise 1-4
surviving offspring; for r-selected species fitness is highly variable, with many
zeros and occasional very high values.

## Wild Animals

### White-tailed Deer (*Odocoileus virginianus*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 4.5 years (median wild) | Most die by age 5; max ~15y |
| Adult weight | 100-300 lbs | Does 90-160, bucks 130-300 |
| r/K type | K-selected | 1-3 fawns/year, high parental investment |
| Fawn survival | 30-40% to 18 months | Predation, starvation, exposure |
| Turn unit | week | |
| Metabolism | Physiology engine | Winter metabolic depression 25% |

### African Elephant (*Loxodonta africana*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 65 years (median wild) | Max ~70y |
| Adult weight | 5,000-14,000 lbs | Cows 6,000, bulls 10,000+ |
| r/K type | K-selected | 1 calf every 4-5 years |
| Calf survival | ~58% to maturity | High parental investment |
| Turn unit | month | |

### Chinook Salmon (*Oncorhynchus tshawytscha*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 3-5 years | Die after spawning |
| Adult weight | 10-50 lbs | Ocean phase; kings can reach 60+ |
| r/K type | r-selected (semelparous) | 4,000-12,000 eggs, ~0.02% survival |
| Turn unit | week | |

### Polar Bear (*Ursus maritimus*)
Western Hudson Bay, from age 3 (newly independent). A declining population: it fell
from about 1,200 bears in 1987 to about 935 in 2004 (Regehr et al. 2007), so realistic
lifetime fitness is somewhat under the replacement value of 2.

| Parameter | Target | Game (150 lives, cautious play) |
|-----------|--------|------|
| Prime-adult survival | Females 0.93/yr (Regehr et al. 2007); males lower | Mean age at death 11.2 y, median 10 |
| Reach breeding age (4) from 3 | Most | 94% |
| Litters | 1–3 cubs (mean ~1.6), about every 3 years; cubs weaned at ~2.5 y | ~1.5 cubs per litter; a female re-mates the spring after losing her cubs |
| Cub survival to adulthood (5 y) | Roughly 35–45%: about half survive to weaning | ~30% of a mother's cubs, ~45% of a father's (no infanticide or mother's death in his) |
| Offspring reaching adulthood, among breeders | About 1.5–2 per sex (declining population) | Female 1.75, male 1.03 before the last male tweak (contest base 0.30 → 0.40) |
| Causes of death | Starvation in the ice-free season leads; fights between bears, drowning, human kills, old age | Starvation 50%, fights 20%, drowning 13%, old age 9%, disease 5% |
| Turn unit | month | |

How it is modelled: weight follows the sea-ice year (spring seal hunting +10 lb a
month; fasting on land in summer and autumn; one long fast a year with a 6% chance
of starving), and starvation thresholds scale with each sex's healthy weight
(about 400 lb for a female, 800 lb for a male). Cubs die while still with their mother
(`dependentSurvival`); a father's cubs also carry their mother's risks
(`siredDependentSurvival`). Males mate by fighting a rival (`grapple`) or by facing him
down (`circle and test`, settled by the dominance contest).

### Green Sea Turtle (*Chelonia mydas*)
Caribbean (Tortuguero rookery and its foraging grounds), from age 15 (juvenile).

| Parameter | Target | Game (150 lives, cautious play) |
|-----------|--------|------|
| Juvenile survival | 0.89/yr where protected, 0.76 where hunted or fished (Bjorndal, Bolten & Chaloupka 2003, Bahamas) | 53% reach breeding age (20) from 15 |
| Adult survival | 0.85/yr at Tortuguero, low because of the Nicaraguan turtle fishery (Troëng & Chaloupka 2007) | Mean age at death 25.5 y, median 20.8 |
| Remigration | Most females return to nest after 2 or 3 years (Troëng & Chaloupka 2007) | 24 months' rest after nesting, so 2 or 3 years |
| Clutches | Several clutches of ~100 eggs a season; well under 1% of eggs reach adulthood | Each season is three hatchling records standing for its eggs; most of the loss falls in the first year |
| Offspring reaching adulthood, among breeders | About 2 per sex | Female 1.88, male 1.32 before the last male tweak (courtship success 0.45 → 0.50) |
| Causes of death | Fisheries and boat strikes for adults; sharks, especially for juveniles; fibropapillomatosis | Sharks 44% (mostly juveniles), fishing 25%, boat strikes 17%, disease 7% |
| Turn unit | month | Maturity at 20 in the game |

Event odds are literal (`deathChanceMax` 0.25), with per-encounter lethality set from
how often each event fires (about one net, two longline and two trawl encounters a
year). Males mate in the breeding shallows (`turtle-male-courtship`).

### Monarch Butterfly (*Danaus plexippus*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | Adults: summer generations 2-6 weeks, migratory generation up to ~8 months | Most lives end as caterpillars |
| Survival to adulthood | 2-10% of hatchlings eclose (game start: hatchling, age 0) | 1.4% of eggs reach pupation (Grant et al. 2020, Ecosphere, 18 sites in Iowa and Ontario); citizen-science rearing gives ~7-10% egg to 5th instar |
| Stages | Caterpillar month 0, chrysalis month 1, butterfly from month 2 | Events are gated by these ages (config agePhases) |
| Fecundity | 300-500 eggs carried, ~300-350 laid; ~1% of eggs reach adulthood | 3-4 adult offspring per spawning, for either sex; breeders average ~2 because not all live to spawn |
| Adult weight | 0.27-0.75g | |
| r/K type | r-selected (semelparous) | |
| Turn unit | week | Lineage mode (multi-generational) |

### Fig Pollinator Wasp (*Pegoscapus mexicanus*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 1-3 days (adult) | ~48 hours from emergence to death |
| Adult weight | ~18 μg | Ultra-micro |
| r/K type | r-selected (semelparous) | ~300 eggs, ~0.3% survival |
| Turn unit | day (6hr) | Lineage mode |

### Common Octopus (*Octopus vulgaris*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 12-18 months | Die after brooding eggs |
| Adult weight | 6-22 lbs | |
| r/K type | r-selected (semelparous) | 100K-500K eggs, ~0.0001% survival |
| Turn unit | week | |

### Honeybee Worker (*Apis mellifera*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 5-7 weeks (summer) | Winter workers 4-6 months |
| Adult weight | ~100 mg | |
| r/K type | N/A (sterile worker) | Fitness = 0 by design |
| Turn unit | day (6hr) | |

### Arctic Tern (*Sterna paradisaea*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Survival to breeding age | ~30% from the game start (fledgling, 3 months) to age 3 | Survival from just after hatching to one year 0.12 (Iceland; Petersen, cited in Mallory et al. 2018); 30-40% of fledglings recruit |
| Adult survival | ~0.88 a year | 0.883 in Nunavut (Mallory et al. 2018, Polar Research); 0.82-0.875 in older UK studies; >0.89 at three Gulf of Maine colonies (Devlin et al. 2008) |
| Lifespan | Adults: median ~9 years; a few 30+ (record ~34) | Old age is a small share of deaths; most adults die at sea (starvation, storms, exhaustion) or to predators |
| Breeding | First at 3-4 years; 1-3 eggs, usually 2; 0.5-0.8 fledglings per pair per year | Both parents raise the chicks |
| Adult weight | 86-127g (3-4 oz) | |
| r/K type | K-selected | |
| Turn unit | month | |

### Poison Dart Frog (*Oophaga pumilio*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Maturity | ~10 months | Animal Diversity Web |
| Survival to maturity | ~25% from the game start (froglet, 3 months) to 10 months | **Assumed**: no field estimate found. Post-metamorphic survival of small frogs is typically low; this species' chemical defence may raise it |
| Adult survival | ~0.4-0.5 a year | **Assumed**: no wild estimate found (Animal Diversity Web: lifespan data are rare). The 17 years often quoted is a related species in captivity |
| Lifespan | Adults: median ~1.5-2 years; a few 5-6 | Follows from the assumed adult survival; senescence from 6 |
| Reproduction | 3-5 eggs a clutch, only 5-12% become tadpoles (Pröhl & Hödl 1999); the female feeds 4-6 tadpoles at a time for 6-8 weeks until metamorphosis (Haase & Pröhl 2002) | The male guards and wets the eggs; the female carries and feeds the tadpoles |
| Offspring survival | **Assumed** ~12% of tadpoles reach adulthood | About half reach metamorphosis, a quarter of froglets mature |
| Adult weight | ~1-2g (17.5-22 mm long) | **Assumed** ~1g; no field mass found |
| r/K type | K/intermediate | Devoted parental care |
| Turn unit | week | |

## Farm Animals

Farm animals are calibrated to industrial farming timelines, not natural lifespans.
Death is typically from slaughter at market weight, not from natural causes.

### Chicken — Broiler (*Gallus gallus domesticus*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | 42 days (6 weeks) | Slaughter at market weight |
| Market weight | 5-9 lbs | ~6 lbs at 42 days |
| r/K type | N/A (slaughtered) | Fitness = 0 by design |
| Growth rate | ~0.14 lbs/day | Fastest of any livestock |
| Turn unit | day (6hr) | |
| Primary death | Slaughter (67%) | Remainder: disease from parasites |

### Pig — Market Hog (*Sus scrofa domesticus*)
| Parameter | Target | Notes |
|-----------|--------|-------|
| Lifespan | ~180 days (6 months) | Slaughter at market weight |
| Market weight | 250-280 lbs | Starting from ~15 lb weaned piglet |
| r/K type | N/A (slaughtered) | Fitness = 0 by design |
| Growth rate | ~1.5 lbs/day | On high-energy CAFO feed |
| Turn unit | day (6hr) | |
| Primary death | Slaughter (48%) | Remainder: parasites, respiratory disease |

## Calibration Methodology

Survival benchmarks are run via the headless `GameAPI` with 100 automated playthroughs
per species using the safe-choice strategy (prefer non-danger options). Key metrics:

- **Lifespan ratio**: game median / real median. Target: 0.5x-1.5x.
- **Mean fitness among breeders**: average offspring surviving to reproductive maturity, for animals that reached breeding age, by sex. Target: about 2.0.
- **Survival to breeding age**: share of lives that reach it from the game's starting age. Target: the real figure for the species.
- **Peak weight**: should fall within the species' real adult weight range.
- **Death cause diversity**: no single cause should dominate >80% unless biologically justified
  (e.g., slaughter for farm animals, post-spawning death for semelparous species).

Run benchmarks: `npx tsx scripts/simulate-all-species.ts` (100 headless lives per wild species).
