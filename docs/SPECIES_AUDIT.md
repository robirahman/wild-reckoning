# Species Balance Audit — Wild Reckoning

Generated with `npx tsx scripts/calibration-audit.ts 100` (headless `GameAPI`, the cautious
auto-chooser that picks the safe option about 75% of the time, the map auto-mover, the
first backstory, sexes alternating, seeds 3000 onward). Date: 2026-12-14.

The targets and their sources are in [SPECIES.md](SPECIES.md). The principle: everything
realistic, and among animals that reach breeding age, about 2 offspring reaching adulthood
per sex (somewhat less for a declining population such as Western Hudson Bay polar bears).
Across all lives the mean is about 2 × the real share that reaches breeding age, so for most
species most lives end without surviving young. The letter grades are unchanged.

## Wild species (100 lives each)

| Species | Mean life (y) | Median (y) | Reach breeding age (spawn, for one-time breeders) | Offspring reaching adulthood, among breeders (F / M) | Mean over all lives | Main causes of death |
|---|---|---|---|---|---|---|
| White-tailed deer | 4.6 | 3.8 | 100% | 2.20 / 2.12 | 2.16 | hunting 36%, predation 18%, starvation 18%, exhaustion 14% |
| Gray wolf | 4.2 | 3.5 | 91% | 1.00 / 2.00 * | 1.37 | conflict 34%, hunting 27%, disease 10%, injury 7% |
| African elephant | 50.1 | 59.9 | 92% | 2.16 / 2.31 | 2.06 | old age 46%, hunting (poaching) 24%, disease 11%, exposure 7% |
| Chinook salmon | 2.4 | 2.3 | 6% | 1.50 / 1.25 * | 0.08 | predation 79%, fishing 13%, after spawning 6%, disease 2% |
| Polar bear (300 lives) | 12.1 | 11.1 | 95% | 1.59 / 1.92 | 1.66 | starvation 47%, old age 15%, conflict 15%, drowning 13% |
| Green sea turtle | 26.1 | 23.3 | 60% | 1.52 / 1.74 | 0.98 | predation 41%, fishing 24%, vehicle (boat strikes) 23%, disease 8% |
| Monarch butterfly | 0.0 | 0.0 | 3% | 3.00 / 3.00 * | 0.09 | predation 95% (mostly caterpillars), after spawning 3% |
| Fig pollinator wasp | 0.1 | 0.1 | 43% | 0.00 / 2.16 * | 0.93 | after spawning 43%, predation 25%, starvation 18%, exhaustion 5% |
| Common octopus | 0.4 | 0.3 | 1% | 3.00 / 0.00 * | 0.03 | predation 93%, exposure 3%, fishing 2% |
| Arctic tern | 4.2 | 1.8 | 23% | 2.17 / 2.64 | 0.55 | predation 45%, starvation 37%, exhaustion 8%, drowning 6% |
| Strawberry poison dart frog | 0.9 | 0.6 | 33% | 2.13 / 2.00 | 0.69 | predation 91%, exposure 8%, disease 1% |

\* Too few breeders in 100 lives to read: a few percent of salmon, octopuses and monarchs
reach spawning, and only about 1.6% of female fig wasps find a fig. Larger runs (from the
calibration, see SPECIES.md) give about 2 per breeding animal of each sex: salmon 1.9–2.1
(4,000 lives), octopus 2.4 / 2.25 (4,000), monarch 1.95 / 1.8 (6,000), fig wasp females 2.1
and males 2.2 (4,000). The gray wolf's 100-life female figure is seed noise: 200 lives per
backstory give 2.30 / 2.14 (pack-raised) and 1.96 / 1.56 (lone wolf).

Polar bear: the Western Hudson Bay population is declining, so a mean a little under 2 is
realistic.

## Honeybee worker (60 lives)

Mean life 25 days (median 26, maximum 48). 72% of workers live to forage, with the first
foraging flight at about day 22. Deaths: kingbirds 35%, stinging in defence 28%, varroa 18%,
old age 7%. Worker fitness is 0 by design; eusocial grading is unchanged pending design.

## Choices matter (white-tailed deer, 80 lives per strategy)

| Strategy | Mean life | Offspring reaching adulthood | Leading cause |
|---|---|---|---|
| Always the safe option | 4.73 y | 3.70 | starvation 34% |
| Cautious (75% safe) | 4.71 y | 2.33 | hunting 35% |
| Random | 4.52 y | 2.36 | hunting 45% |
| Always the risky option | 4.07 y | 0.88 | hunting 59% |

## Not re-audited here

- Farm Animal Mode (chicken, pig): lives end at slaughter by design.
- Fast-forward mode. The March 2026 audit found lives in fast-forward lasting several times
  longer than at normal speed; see docs/TODO.md.
