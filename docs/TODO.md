# Open work

## Needs a design decision

- **Eusocial grading.** Honeybee workers are sterile, so their fitness is always 0 and the A–F scale says little about a worker's life. Scoring a worker by what she contributes to the colony (brood raised, nectar and pollen brought in, defence) needs a design. The bee's current scoring is deliberately unchanged.
- **Real-world reproductive-success distributions.** A per-species, per-sex distribution of lifetime reproductive success from field studies (not from playthroughs) would let the death screen say where a life falls among real animals, alongside the letter grade. It needs a literature search for each species and sex.

## Simulation and balance

- **HOM** (homeostatic strain) is read almost nowhere; it is a gauge, not a mechanic. The physiology model's hypothermia counter is never read.
- **STR and ADV drift.** STR has no recovery toward its baseline, so permanent "-STR" effects from events drain it to 0 within a few years of play; ADV tends to sit at 80–98 in long lives. STR describes itself as the sum of the other stresses but is tracked on its own. Deriving STR from the other stress stats, or letting it return to baseline like TRA, ADV and NOV, would stop the drift.
- **Young with their mother.** Only the polar bear sets `dependentSurvival`; in the other species, young cannot die while nursing except with their mother or by infanticide, so their real early mortality sits in the post-weaning survival rate. Moving it would make deaths happen when they really do (fawns in their first weeks) without changing totals.
- **Injuries.** The severity levels' `statEffects` and `worseningChance` are never applied: an injury matters through its count (predator odds, fights) and its healing time, and every unrested injury worsens at a flat 10% a turn. No choice lets the animal rest an injury.
- **Ecosystem links** (`src/data/ecosystem.ts`) name regions that do not exist (`northern-forest`, `great-lakes-forest`, `appalachian-forest`, `amboseli-basin`, `hudson-bay-coast`, `arctic-sea-ice`, `caribbean-reef`, `atlantic-coast`, `pacific-northwest-river`), so predator–prey population cycles never run where the deer, wolf, polar bear, salmon and turtle live. Predator encounter rates read those populations, so fixing the ids changes balance and needs a recalibration.
- **Simulation events carry only template tags** (`foraging`, `predator`, ...), not the situation's (`winter`, `wolf`), which limits tag-based art, journal lines and behaviour settings.
- **Unused content.** Many parasites and injuries are defined but never added by any event (listed in docs/ARTWORK_PLAN.md, data note 10). The gray wolf's bundle includes the deer's parasites and antler injuries. Region `parasitePrevalence` is never read and names an undefined `lung-fluke`.

## Engineering

- **Code-split species data.** The main bundle is about 420 KB gzipped, a third of it species data. Loading a species' events and config on demand needs an async species registry.
- **Worker type check.** `worker/` type-checks with Cloudflare's types only, so shared code that touches `localStorage` and `import.meta.env` fails `tsc -p worker`; the worker itself builds and runs.

## Done (earlier phases)

- Store split into slices; strict `GameFlag` union; event generation off the main thread; physiology system in the turn loop; journal synthesis.
- Twice the events per species, with chains; seasonal food economy; deer migration to a winter yard; age-gated events.
- Persistent named NPCs; multi-turn storylines; illustration infrastructure.
- Turn results screen; stat trends and tooltips; event history; tutorial; mobile layout.
