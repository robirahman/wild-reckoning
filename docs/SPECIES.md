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
Northern Minnesota, from about one year old, in simulation mode (physiology, anatomy, harm).

| Parameter | Target | Game (100 lives, cautious play) |
|-----------|--------|------|
| Lifespan | Median 3–5 years in hunted northern herds; max ~15–20 | Mean 4.6 y, median 3.8 |
| Adult weight | Does 90–160 lb, bucks 130–300 | Seasonal cycle; starvation below 40% of a healthy weight |
| Fawns | 1–3 a year; 30–50% survive their first year | Twins most years; fawns of fathers and mothers treated alike |
| Offspring reaching adulthood, among breeders | About 2 per sex | Female 2.20, male 2.12 |
| Causes of death | Hunting leads in Minnesota, then wolves, winter starvation, vehicles | Hunting 36%, predation 18%, starvation 18%, exhaustion 14% |
| Turn unit | week | |

Choices matter: always taking the risky option gives 0.9 offspring reaching adulthood and 59% hunting deaths; always the safe one gives 3.7 but more winter starvation (80 lives each).

### Gray Wolf (*Canis lupus*)
Northern Minnesota, from 18 months; breeding age 22 months.

| Parameter | Target | Game (400 lives) |
|-----------|--------|------|
| Survival | Yearlings and adults 0.65–0.8 a year in Minnesota (Fuller 1989, *Wildlife Monographs* 105; Fuller, Mech & Cochrane 2003) | Mean 5.0 y, median 4.3, 90th percentile 9.3, max 12.8; 94% reach breeding age |
| Pups | 50–70% survive their first year in good years (Fuller et al. 2003; Mech et al. 2008, *J. Wildl. Dis.*) | ~52% of a mother's pups and 66% of a father's reach about 11 months |
| Weight | Males ~75–85 lb, females ~60–70 lb (Mech 1974, *Mammalian Species* 37) | 65 lb in March to 80 lb in November |
| Causes of death | Other wolves 30–40%+ where wolves are naturally regulated (Mech 1977; Cubaynes et al. 2014); people where people are (Fuller 1989; Barber-Meyer et al. 2021) | Other wolves 35%, people 31% (shooting, vehicles, trapping), mange 10%, moose 10%, old age 6% |
| Offspring reaching adulthood, among breeders | About 2 per sex | Female 2.10, male 2.01 |
| Turn unit | week | |

### African Elephant (*Loxodonta africana*)
East African savanna, from age 3; breeding age 13.

| Parameter | Target | Game (500 lives) |
|-----------|--------|------|
| Juvenile mortality | 1–3% a year (Moss 2001, *J. Zool.* 255, Amboseli), higher in droughts (Foley et al. 2008; Dudley et al. 2001) | 0.9% a year at 3–13; 91% reach breeding age |
| Adult mortality | 1–2% a year in prime adults (Moss 2001) | 0.6–0.9% at 13–45, then rising steeply in the 60s |
| Lifespan | Max ~70 | Mean 50.3 y, median 59.8, max 72.5 |
| Calves | First calf at 16–18 at high density, then every 5–9 years (Laws, Parker & Johnstone 1975) | First conception at 13, 8–9 years between calves; ~80% of calves survive their first year |
| Weight | Bulls keep growing into their 40s (Lee & Moss 1995) | Cows 6,070–6,520 lb over the year; bulls 10,800 to 12,500 lb |
| Causes of death | Poachers target big-tusked adults (Wittemyer et al. 2014) | Old age 44%, poaching 20%, drought 13%, disease 10%, farmers 4%, lions 4% |
| Offspring reaching adulthood, among breeders | About 2 per sex | Female 2.12, male 2.27 |
| Turn unit | month | |

### Chinook Salmon (*Oncorhynchus tshawytscha*)
From 18 months, about six months into ocean life; spawns once and dies.

| Parameter | Target | Game (4,000 lives) |
|-----------|--------|------|
| Survival to spawning | Smolt-to-adult return about 1–5%; from six months at sea, 3–5% | 3.9% spawn |
| River run | 70–90% of adults that start upriver reach the spawning gravel | 86% |
| Age at spawning | 3–5 years | 3.75–4.9 years |
| Offspring reaching adulthood, per spawner | About 2 | Hens 1.94–2.06, males 1.98–2.05 (two seed sets) |
| Causes of death | Marine mammals and fishing at sea; heat, stranding and predators in the river | Seals 36%, sea lions 35%, orcas 14%, fishing 9%, after spawning 4% |
| Turn unit | week | |

### Polar Bear (*Ursus maritimus*)
Western Hudson Bay, from age 3 (newly independent). A declining population: it fell
from about 1,200 bears in 1987 to about 935 in 2004 (Regehr et al. 2007), so realistic
lifetime fitness is somewhat under the replacement value of 2.

| Parameter | Target | Game (150 lives, cautious play) |
|-----------|--------|------|
| Prime-adult survival | Females 0.93/yr (Regehr et al. 2007); males lower | Mean age at death 12.1 y, median 11.1 (300 lives) |
| Reach breeding age (4) from 3 | Most | 95% |
| Litters | 1–3 cubs (mean ~1.6), about every 3 years; cubs weaned at ~2.5 y | ~1.5 cubs per litter; a female re-mates the spring after losing her cubs |
| Cub survival to adulthood (5 y) | Roughly 35–45%: about half survive to weaning | ~30% of a mother's cubs, ~45% of a father's (no infanticide or mother's death in his) |
| Offspring reaching adulthood, among breeders | About 1.5–2 per sex (declining population) | Female 1.59, male 1.92 |
| Causes of death | Starvation in the ice-free season leads; fights between bears, drowning, human kills, old age | Starvation 47%, old age 15%, fights 15%, drowning 13% |
| Turn unit | month | |

How it is modelled: weight follows the sea-ice year (spring seal hunting +10 lb a
month; fasting on land in summer and autumn; one long fast a year with a 6% chance
of starving), and starvation thresholds scale with each sex's healthy weight
(about 400 lb for a female, 800 lb for a male). Cubs die while still with their mother
(`dependentSurvival`); a father's cubs also carry their mother's risks
(`siredDependentSurvival`). Males mate by fighting a rival (`grapple`), by facing him
down (`circle and test`, settled by the dominance contest), or now and then when a female they
have tracked lets them stay (`pb-courtship-on-ice`).

### Green Sea Turtle (*Chelonia mydas*)
Caribbean (Tortuguero rookery and its foraging grounds), from age 15 (juvenile).

| Parameter | Target | Game (150 lives, cautious play) |
|-----------|--------|------|
| Juvenile survival | 0.89/yr where protected, 0.76 where hunted or fished (Bjorndal, Bolten & Chaloupka 2003, Bahamas) | 53–60% reach breeding age (20) from 15 |
| Adult survival | 0.85/yr at Tortuguero, low because of the Nicaraguan turtle fishery (Troëng & Chaloupka 2007) | Mean age at death 25.5 y, median 20.8 |
| Remigration | Most females return to nest after 2 or 3 years (Troëng & Chaloupka 2007) | 24 months' rest after nesting, so 2 or 3 years |
| Clutches | Several clutches of ~100 eggs a season; well under 1% of eggs reach adulthood | Each season is three hatchling records standing for its eggs; most of the loss falls in the first year |
| Offspring reaching adulthood, among breeders | About 2 per sex | Female 1.52, male 1.74 (100 lives; 1.9 / 1.3–2.7 across earlier seed sets) |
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
From emergence inside the natal fig; six-hour turns.

| Parameter | Target | Game (4,000 lives) |
|-----------|--------|------|
| Adult life | 1–3 days outside the fig | Females about 2 days, males about 1.4 |
| Females | A foundress yields ~100–200 offspring, mostly daughters, so ~1–2% of emerging females must find and enter a receptive fig | 1.6% lay eggs; 2.1 per laying female |
| Males | Mate inside the natal fig and chew the exit tunnel; most succeed | 84% credited; 2.2 each |
| Causes of death | Running out of reserves while searching, ants, spiders, birds, the wrong fig | Females: reserves ran out 37%, ants 20%, webs 19%, birds 10% |
| Turn unit | day (6 hours) | |

### Common Octopus (*Octopus vulgaris*)
From settlement on the reef; spawns once.

| Parameter | Target | Game (4,000 lives) |
|-----------|--------|------|
| Survival to spawning | 100,000–500,000 eggs per female and about 2 surviving to breed: if 0.1–1% of paralarvae settle, a settler's odds of spawning are about 1–5% | 2.6% spawn, at 12–14 months, in spring or summer |
| After spawning | Females guard the eggs without eating for about a month, then die; males decline for weeks after mating | Females live 2–7 weeks after laying (vigil, hatching); males up to six |
| Offspring reaching adulthood, per spawner | About 2 | Female 2.40, male 2.25 |
| Causes of death | Fish, morays, dolphins; failure to settle; fishing | Groupers 34%, morays 22%, dolphins 16%, other reef predators 14%, failed to settle 7%, fishing 3% |
| Turn unit | week | |

### Honeybee Worker (*Apis mellifera*)
A summer worker from emergence; six-hour turns. Grading of eusocial species is unchanged pending design (docs/TODO.md).

| Parameter | Target | Game (60 lives) |
|-----------|--------|------|
| Lifespan | Summer workers about 3–6 weeks; winter workers 4–6 months | Mean 25 days, median 26, max 48 |
| Jobs by age | Cleaning and nursing in the first days, comb building and guarding in weeks 2–3, foraging from about day 21 | Same schedule (ages advance by the day); 72% live to forage, first flight at day 22 on average |
| Causes of death | Foraging predators, stinging in defence, varroa, wear | Kingbirds 35%, stinging 28%, varroa 18%, old age 7% |
| Fitness | Sterile worker | 0 by design |
| Turn unit | day (6 hours) | |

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
