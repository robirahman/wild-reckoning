# Wild Reckoning — Game Mechanics Reference

This document describes the full game mechanics and their biological justification. It is a developer reference and should not be shown to players.

---

## 1. Overview

Wild Reckoning simulates the life of a wild animal. Twelve wild species are playable, four from the start and the rest unlocked by completing a life as a related species (`src/data/speciesUnlocks.ts`):
- **White-tailed Deer** (*Odocoileus virginianus*): iteroparous, Northern Minnesota (starter)
- **Gray Wolf** (*Canis lupus*): iteroparous, Northern Minnesota (starter)
- **Chinook Salmon** (*Oncorhynchus tshawytscha*): semelparous, Pacific Northwest (starter)
- **Honeybee Worker** (*Apis mellifera*): eusocial worker, Midwest prairie apiary (starter)
- **African Elephant** (*Loxodonta africana*): iteroparous, East African savanna
- **Polar Bear** (*Ursus maritimus*): iteroparous, Western Hudson Bay
- **Arctic Tern** (*Sterna paradisaea*): iteroparous, pole-to-pole migrant
- **Green Sea Turtle** (*Chelonia mydas*): iteroparous, Caribbean Sea
- **Common Octopus** (*Octopus vulgaris*): semelparous, Mediterranean reef
- **Monarch Butterfly** (*Danaus plexippus*): one breeding season per generation, North America
- **Fig Pollinator Wasp** (*Pegoscapus mexicanus*): semelparous, Florida tropical hammock
- **Strawberry Poison Dart Frog** (*Oophaga pumilio*): iteroparous, Costa Rican rainforest

Farm Animal Mode adds a chicken and a pig in intensive confinement.

The game is turn-based, with each turn representing one week (adjustable by species). The player makes behavioral decisions and responds to events while the game simulates physiology, parasitology, weather, reproduction, predation, and ecosystem dynamics.

### Score and Genetic Fitness

The game ends when the animal dies. The player's score is their reproductive success, graded A to F (§9):
- **Iteroparous species** (deer, wolf, elephant, turtle, etc.): offspring that survive to adulthood. Weaned young that outlive their parent still count if they reach adulthood.
- **Semelparous species** (salmon, octopus, wasp): estimated surviving adults from the eggs spawned.
- An animal that dies before breeding age without reproducing gets no grade.

### Core Systems

- **Evolution System:** Accumulated novelty and experience allow for genetic mutations between generations or major life stages.
- **Map System:** Spatial navigation between resource nodes (food, water, cover) with varying hazards.
- **Lineage System:** Traits and stat biases are inherited by offspring in `lineageMode`.
- **Ecosystem Web:** Predator-prey populations fluctuate based on environmental pressure and player actions.
- **Social System:** Hierarchy (alpha/beta/omega) and eusocial (hive) dynamics.

**Time scale:** Default 1 turn = 1 week. Long-lived species (elephant, polar bear, turtle, tern) use 1 turn = 1 month. Short-lived insects and the farm animals use 6-hour turns, four per day, in 28-day months. Ages are in months: weekly and monthly species age a month at a time, and 6-hour species age a day at a time (1/28 month at each dawn), so a honeybee's age-gated jobs (nursing, comb building, guarding, foraging from about day 21) arrive on schedule.

---

## 1b. Biological Realism Standards

Wild Reckoning's simulation targets real-world biological accuracy. Causes of death, body weight, lifespan, and reproductive output should reflect what happens to real wild animals. This section explains the standards and how to verify them.

### Principle: Death Distributions Should Match Reality

Every species has a calibrated mortality profile. The proportion of animals dying from each cause in automated playtesting should approximate the real-world breakdown. When they diverge, the simulation needs tuning.

**Example — African elephant:** Real elephants die primarily from tooth wear and senescence (~40-50%), drought/starvation (~15-20%), poaching (~15-25%), and disease (~10-15%). Parasites almost never kill healthy adults. Early playtesting showed 29% of elephants dying from roundworm and 36% from health depletion — far too much disease, not enough old age. Fixes included:
- Reducing roundworm HEA drain at all stages (severe -15 → -6, critical -25 → -10)
- Tripling remission rates so most infections self-resolve (matching real elephant parasite tolerance)
- Pushing old age onset from 45 years to 55 years (matching the tooth-wear timeline at 60-65)
- Adding a `weightBasedHealing` mechanic so well-fed elephants invest fat reserves into immune recovery
- Adding drought and poacher ambush events (previously missing causes of death)

After tuning: elephant lifespan reached 50.7 years (real: 50-70), with 84% dying of old age.

**Example — Polar bear:** Trichinella was killing 75% of bears. Real polar bears carry Trichinella asymptomatically. After halving progression rates, tripling remission, and reducing HEA drain, Trichinella deaths dropped to 12%. New events for subsistence hunting, sea ice loss, and extended fasting were added to match the real leading causes. Final lifespan: 18.4 years (real: 15-25).

### Principle: Lifespan Should Match Species Biology

Each species has a target lifespan range based on published ecological data. Automated headless playtesting (100+ games) validates that average lifespan falls within the expected range.

| Species | Target Lifespan | Achieved | Key Constraint |
|---------|----------------|----------|----------------|
| African Elephant | 50-70 years | 50.7yr | Tooth wear → starvation at 60-65yr |
| Green Sea Turtle | 60-80+ years | 36.5yr | Bycatch, FP disease (most recover in wild) |
| Polar Bear | 15-25 years | 18.4yr | Starvation from sea ice loss, hunting |
| White-Tailed Deer | 3-5 years | 2.2yr | Predation, hunting, winter starvation |
| Arctic Tern | 15-30 years | 18.6yr | Exhaustion, predation |
| Poison Dart Frog | 3-8 years | 6.0yr | Predation, desiccation |
| Chinook Salmon | 3-7 years | 1.7yr | Semelparous; must survive to spawning age |
| Common Octopus | 1-2 years | 0.6yr | Semelparous; spawns and dies |
| Monarch Butterfly | 2-8 months | 0.26yr | Predation, exhaustion |
| Honeybee Worker | 6 weeks-6 months | 0.38yr | Wing wear, old age |
| Fig Wasp | 1-2 days (adult) | ~7 days | Starvation after oviposition |

When a species' lifespan is too short, the most common fix is reducing parasite lethality (HEA drain and progression rates) and increasing remission. Parasites in the wild are rarely the primary cause of death for healthy adults in most species.

### Principle: Weight Should Track Real Adult Ranges

Body weight is continuously simulated through caloric balance (intake vs. expenditure). Seasonal cycling, foraging quality, thermoregulation costs, and activity levels all affect weight. Target weight ranges come from published wildlife data.

**Example — White-tailed deer:** Playtesting showed average final weight of 77 lbs (real: 100-200 lbs). Investigation revealed that winter cold cost was too high: the `coldCostPerDegree` of 3 kcal per degree below the lower critical temperature created a weekly deficit of -117 kcal-units, causing rapid winter starvation. Real deer with full winter coats are well-insulated. Reducing cold cost to 1.5 and increasing winter metabolic reduction from 25% to 30% brought the average weight up to 89 lbs and reduced starvation deaths from 34% to 24%.

### Principle: Reproduction Should Match Species Ecology

Offspring count, survival rates, and reproductive timing should reflect published data.

**Iteroparous species** (deer, elephant, bear, tern, frog, turtle) track individual offspring through dependence, independence, and maturation phases. Each offspring has per-turn survival rolls calibrated to produce realistic survival-to-adulthood rates.

**Semelparous species** (salmon, octopus, butterfly, wasp) produce large numbers of eggs with very low survival rates. The `eggSurvivalBase` parameter is calibrated so that the expected number of surviving adults per spawning event matches published data (e.g., chinook salmon: ~0.1-0.3% of 4000+ eggs survive).

### Principle: Mean Surviving Offspring Must Equal 2 (Population Stability)

For any sexually reproducing species, a stable population requires that each individual produces, on average, exactly **2 surviving offspring** over its lifetime (with each parent contributing 50% of the genes to each child). This is the demographic replacement rate for a diploid organism. If the mean is above 2, the simulated population is growing exponentially; if below 2, it is declining toward extinction. Neither is realistic for a species at ecological equilibrium.

This constraint applies across a **large number of playthroughs**. Animals that die before reproducing have fitness 0, and other members of the species (i.e. other playthroughs) must have more surviving offspring to compensate, so that the average is 2.

**How to calibrate:** Adjust per-turn fawn/cub/chick survival probability, egg survival base rate, or reproductive frequency until the mean surviving offspring across 100+ reproducing games converges on 2.0. The relevant parameters:
- Iteroparous: `fawnSurvivalBase` (or equivalent per-turn survival roll), mating frequency, litter size
- Semelparous: `eggSurvivalBase`, `eggSurvivalWisFactor`, egg count formula

### Principle: Offspring Variance Should Reflect r/K Selection and Sex

The **distribution** of surviving offspring (not just the mean) should differ by reproductive strategy and sex:

**r-selected species** (salmon, octopus, sea turtle, frog, insects) produce many offspring with high mortality. Most individuals have 0 surviving offspring; a few have many. The distribution should have **wide variance and large right skew** — a long tail of rare high-fitness outcomes. This reflects the lottery-like nature of r-selection: most reproductive investment is lost, but occasional jackpots sustain the population.

**K-selected species** (elephant, polar bear, deer, tern) produce few offspring with high parental investment and relatively high per-offspring survival. The distribution should have **lower variance and less skew** — most reproducing individuals end up near the mean of 2, with few extreme outliers. This reflects the predictable, investment-heavy nature of K-selection.

**Males vs. females** within a species should also differ:
- **Females** (especially K-selected) have relatively constrained reproductive output — limited by gestation, lactation, and maternal care. Variance is low; most reproducing females produce a similar number of surviving young.
- **Males** have higher variance due to mate competition. A dominant buck or bull may sire many offspring across multiple females, while most males sire none. The male distribution should have **wider variance and stronger right skew** than the female distribution for the same species. This reflects the reality of sexual selection: male reproductive success is a high-stakes, winner-take-more contest.

| Strategy | Mean | Variance | Skew | Example |
|----------|------|----------|------|---------|
| K-selected female | 2.0 | Low | Mild right | Elephant cow: 2-4 calves, most survive |
| K-selected male | 2.0 | High | Strong right | Elephant bull: 0 or 5-10+ depending on dominance |
| r-selected female | 2.0 | Very high | Extreme right | Sea turtle: 0 or 50+ from thousands of eggs |
| r-selected male | 2.0 | Very high | Extreme right | Salmon: 0 or 4-8 from thousands of eggs |

### Principle: Missing Causes of Death Should Be Added

If a major real-world cause of death has no in-game representation, it should be added as an event. Events should have weight, cooldown, and death probabilities calibrated so that the resulting death distribution approximates reality.

**Causes added based on real-world research:**

| Species | Event Added | Real-world cause it represents |
|---------|------------|-------------------------------|
| Elephant | Drought (dig/march choices) | Drought/starvation (~15-20% of deaths) |
| Elephant | Poacher ambush (flee/charge) | Poaching (~15-25%) |
| Sea Turtle | Trawl bycatch (dive/swim) | Fishing bycatch (#1 cause, ~30-40%) |
| Sea Turtle | Longline hook (passive) | Longline bycatch |
| Sea Turtle | Boat channel (passive) | Vessel strikes (~10-15%) |
| Salmon | Dam passage (ladder/leap) | Dam mortality (~5-15% per dam) |
| Salmon | Thermal barrier (hold/push) | Pre-spawn thermal stress |
| Polar Bear | Ice breakup swim | Drowning from sea ice loss |
| Polar Bear | Subsistence hunter | Hunting (#1 known cause, ~25-35%) |
| Polar Bear | Extended fasting (passive) | Starvation during ice-free season |

### How to Verify: Headless Playtesting

Run `npx tsx scripts/playtest-all-species.ts` to execute 100 automated games per flagged species. The script reports:
- Average and median lifespan (compare to real-world range)
- Death cause breakdown (compare to real-world proportions)
- Average final weight (compare to adult weight range)
- Offspring born and matured (compare to reproductive data)

When a species is out of range, the most effective levers are:
1. **Parasite HEA drain** — the single largest source of premature death for long-lived species
2. **Parasite remission rates** — higher remission means infections self-resolve (realistic for most species)
3. **Event death probabilities** — should be low enough that cumulative risk over a lifetime matches real annual mortality
4. **Old age onset** — should match the species' real senescence timeline
5. **Caloric balance** — seasonal weight cycling should produce realistic winter weight loss without triggering starvation
6. **weightBasedHealing** — for long-lived species, allows well-fed animals to invest fat into immune recovery

---

## 2. Advanced Systems

### Evolution and Mutations

The Evolution System allows animals to adapt through genetic mutations.
- **Acquisition:** Mutations are offered upon reaching major lifecycle milestones or when transitioning between generations in `lineageMode`.
- **Mechanics:** Players choose from 3 randomly selected mutations (e.g., "Thick Fur", "Efficient Metabolism").
- **Effects:** Permanent stat modifiers (e.g., +10 CLI, -5 HOM) or new abilities (flags).

### Map Navigation

The Map System adds a spatial dimension to survival.
- **Nodes:** Regions are comprised of connected nodes (Forest, Water, Plain, etc.).
- **Resources:** Each node has varying levels of food, water, and cover.
- **Hazards:** Scent and noise levels accumulate at nodes, increasing predator encounter weights.
- **Movement:** Moving between nodes costs energy and may trigger travel events.

### Lineage and Inheritance

`LineageMode` enables multi-generational play (crucial for Monarch Butterflies).
- **Inheritance:** Offspring inherit ±5% of their parent's stat deviations from the species baseline.
- **Biases:** These "trait biases" accumulate or dilute over generations, allowing for selective breeding of survivor lineages.
- **Carry-over:** Key flags and "genetic memory" (WIS bonuses) can persist across generations.

### Ecosystem Dynamics

The Ecosystem System simulates a simplified trophic web.
- **Populations:** Predator and prey populations (e.g., "Wolves", "Deer", "Grass") fluctuate.
- **Trophic Cascades:** A crash in prey populations eventually pressures predator stats and increases hunger events.
- **Resource Pressure:** Overgrazing or high population density increases resource pressure, making foraging events more difficult.

---

## 3. Stat System

### The Nine Stats

The animal has nine internal stats on a 0–100 scale, organized into three categories:

| Category | Stat | Abbr | Polarity | Description |
|----------|------|------|----------|-------------|
| Physical Stresses | Immune Load | IMM | Negative | Immune system burden from parasites and infection |
| Physical Stresses | Climate Stress | CLI | Negative | Thermal and weather stress |
| Physical Stresses | Homeostatic Strain | HOM | Negative | Nutritional deficit, metabolic stress |
| Mental Stresses | Trauma | TRA | Negative | Accumulated psychological trauma |
| Mental Stresses | Adversity | ADV | Negative | General stress from hostile encounters |
| Mental Stresses | Novelty Stress | NOV | Negative | Stress from unfamiliar situations |
| General Fitness | Wisdom | WIS | Positive | Learned survival behavior |
| General Fitness | Health | HEA | Positive | Overall physiological condition |
| General Fitness | Stresses (aggregate) | STR | Negative | Composite stress load |

**Polarity:** "Negative" means higher values are bad for the animal. "Positive" means higher is better.

**Biological justification:** This model is based on the *allostatic load* framework (McEwen & Stellar, 1993). Animals accumulate physiological wear from chronic stress across multiple systems. The six stress stats represent different axes of allostatic load, while WIS and HEA represent adaptive capacity and physiological reserve.

### Stat Values and Display

Internal values are 0–100. Players see qualitative labels:

| Range | Label |
|-------|-------|
| 0–15 | Very low |
| 16–30 | Low |
| 31–50 | Moderate |
| 51–70 | High |
| 71–85 | Very high |
| 86–100 | Extreme |

### Stat Modifiers

Stats are modified by stackable modifiers from multiple sources:

- **Source types:** `parasite`, `injury`, `event`, `seasonal`, `behavioral`, `condition`, `permanent`
- **Duration:** Optional. If set, modifier expires after N turns. If omitted, modifier is permanent.
- **Effective value:** `base + sum(modifier amounts)`, clamped to [0, 100]

Modifiers are ticked (decremented) each turn in `advanceTurn`. Expired modifiers are removed.

### Wisdom Gains

Wisdom has diminishing returns: each gain is scaled by `1 - WIS/100` and rounded (`turnSlice.applyStatEffects`), so a young animal learns a lot from its first scares and an old one little from the hundredth. Losses are not scaled.

`STAT_IN_PLAY` in `src/types/stats.ts` lists, for each stat, every place the engine reads it; the stats panel shows the same lines to players. HOM is read almost nowhere (see docs/TODO.md).

### Initial Stat Bases (white-tailed deer; each species sets its own `baseStats`)

| Stat | Base | Notes |
|------|------|-------|
| IMM | 40 | |
| CLI | 20 | |
| HOM | 35 | |
| TRA | 30 | |
| ADV | 30 | |
| NOV | 40 | |
| WIS | 25 | |
| HEA | 60 | |
| STR | 35 | |

Backstory selection adjusts these bases before game start.

---

## 4. Behavioral Settings

Six behavioral sliders (1–5 scale) influence which events are more likely to occur. They do not directly affect stats — they modify event selection weights.

| Setting | Default | Effect on Event Weights |
|---------|---------|------------------------|
| Foraging | 3 | Multiplies `foraging`/`food` tagged events by `0.5 + level × 0.3` (range: 0.8–2.0) |
| Belligerence | 2 | Multiplies `confrontation`/`territorial` events by `0.3 + level × 0.3` (range: 0.6–1.8) |
| Mating | 2 | Multiplies `mating`/`reproductive` events by `0.3 + level × 0.3` (range: 0.6–1.8) |
| Exploration | 3 | Multiplies `exploration`/`travel` events by `0.5 + level × 0.3` (range: 0.8–2.0) |
| Sociability | 3 | Multiplies `social`/`herd` events by `0.5 + level × 0.3` (range: 0.8–2.0) |
| Caution | 3 | Multiplies `predator`/`danger` events by `1.5 - level × 0.2` (range: 0.5–1.3) — higher caution *reduces* predator encounters |

---

## 5. Event System

### Turn Pacing

How many events a turn brings comes from a budget (`src/engine/EventBudget.ts`) set by how busy the month is for the species. Each species config can mark months `quiet` or `busy` in `activityByMonth`; other months are `normal`. The deer, for example, is busy in May and June (fawning) and October and November (the rut).

| Month | Events per turn | Of which ask for a choice |
|-------|-----------------|---------------------------|
| Quiet | 2 (60%) or 3 (40%) | 1 |
| Normal | 2 (25%), 3 (50%) or 4 (25%) | 1 (55%) or 2 (45%) |
| Busy | 3 or 4 (50% each) | 1 (35%) or 2 (65%) |

Passive events take 0, 1 or 2 of the remaining slots (30/50/20%), never all of them. The first turn of a life has two events, one with a choice. Storyline steps due that turn count against the budget. The generator fills choice slots first, then passive ones, then the rest, and never leaves a turn empty. A turn never has more than two choice events.

### Event Selection

1. Filter all events by **conditions** (season, sex, age, flags, stats, parasites, injuries, weight, region, movement type)
2. Filter by **cooldown** (each event has a minimum turns-between-fires)
3. Compute **weight** for each eligible event: `base_weight × behaviorMultiplier × contextMultiplier × novelty`
4. Select via **weighted random** sampling without replacement, within the turn's budget

**Novelty:** an event seen recently is less likely to come back. Its weight is multiplied by `1 / (1 + 0.5 × times seen)` within a window of 26 turns for weekly species, 12 for monthly ones and 20 for 6-hour turns. Reproduction, milestone and migration events are exempt, because they follow the calendar. Simulated events count by their template, so two wolf encounters with different turn-stamped ids still count as repeats.

### Context Multipliers

- **Psychological events:** Weight multiplied by `0.5 + (TRA / 100) × 1.5` — high trauma triggers more psychological events
- **Health events:** Weight multiplied by `1.5 - (HEA / 100)` — low health triggers more health events

### Visceral Systems (New)

Beyond the 9 core stats, the animal tracks physiological states:
- **Nutrients:** Mineral and Vitamin levels (0-100) influenced by diet variety.
- **Physiological Stress:** Hypothermia, Starvation, and Panic meters that trigger visceral UI effects and rapid HEA/HOM/TRA degradation.

### Event Structure

```
GameEvent {
  id, type (active|passive), category, narrativeText
  statEffects[]         — Applied on turn resolution
  consequences[]        — Applied on turn resolution (flags, weight changes, etc.)
  choices[]             — Player-facing decisions (active events only)
  subEvents[]           — Probabilistic chained events resolved at generation time
  conditions[]          — Must all pass for event to be eligible
  weight                — Base selection probability
  cooldown              — Minimum turns between occurrences
  tags[]                — Drive behavioral setting influence
}
```

### Condition Types

| Type | Parameters | Description |
|------|-----------|-------------|
| `season` | `seasons[]` | Current season must be in list |
| `region` | `regionIds[]` | Animal's region must match |
| `species` | `speciesIds[]` | Animal's species must match |
| `stat_above` | `stat, threshold` | Stat effective value > threshold |
| `stat_below` | `stat, threshold` | Stat effective value < threshold |
| `has_parasite` | `parasiteId` | Animal has this parasite |
| `no_parasite` | `parasiteId` | Animal does not have this parasite |
| `has_injury` | — | Animal has any injury |
| `age_range` | `min?, max?` | Age in months within range |
| `has_flag` | `flag` | Flag is set |
| `no_flag` | `flag` | Flag is not set |
| `weight_above` | `threshold` | Weight > threshold |
| `weight_below` | `threshold` | Weight < threshold |
| `sex` | `sex` | Animal's sex matches |

### Sub-Events

Sub-events fire during event generation (before the player makes choices). Each has an independent probability roll and optional conditions. If triggered, their stat effects and consequences are applied during turn resolution.

Example: The blueberry foraging event has a 15% chance of triggering a meningeal worm infection sub-event.

### Choices

Active events may present 2 choices. Each choice has:
- `statEffects[]` — Applied when turn resolves
- `consequences[]` — Flags, weight changes, pregnancies, etc.
- `deathChance?` — Probabilistic lethal outcome (see §8)
- `revocable` — Whether the player can change their mind
- `style` — Visual: `default` or `danger` (red border)

---

## 5. Parasites

Five parasites are modeled, each with multi-stage progression based on real parasitology of white-tailed deer.

### GI Roundworm (*Haemonchus contortus*)

Blood-feeding nematode of the abomasal lining. Most common internal parasite of cervids.

| Stage | Stat Effects | Progression | Remission | Duration |
|-------|-------------|-------------|-----------|----------|
| Minor | HOM +8, HEA -3 | 20% | 10% | 3–8 turns |
| Moderate | HOM +15, HEA -8 | 15% | 5% | 4–10 turns |
| Severe | HOM +25, HEA -15 | 10% | 2% | 4–12 turns |
| Critical | HOM +35, HEA -25, IMM +15 | — | 1% | 2–6 turns |

**Transmission:** Ingesting larvae from contaminated vegetation. In-game: sub-event on foraging events.

**Death risk:** 8% per turn at critical stage (see §8).

### Meningeal Worm (*Parelaphostrongylus tenuis*)

Nematode that migrates through the CNS. White-tailed deer are the definitive host and usually tolerate it, but stressed or young animals can develop neurological disease.

| Stage | Stat Effects | Progression | Remission | Duration |
|-------|-------------|-------------|-----------|----------|
| Minor | IMM +8 | 8% | 15% | 6–16 turns |
| Moderate | IMM +15, ADV +10, WIS -5 | 5% | 10% | 8–20 turns |
| Severe | IMM +20, ADV +20, WIS -15, HEA -10 | — | 3% | 4–10 turns |

**Transmission:** Accidentally ingesting infected gastropods (slugs/snails) while foraging. In-game: sub-event on blueberry/browse events.

### Lone Star Tick (*Amblyomma americanum*)

Aggressive ectoparasite. Heavy infestations cause anemia and immunosuppression.

| Stage | Stat Effects | Progression | Remission | Duration |
|-------|-------------|-------------|-----------|----------|
| Minor | IMM +5 | 15% | 30% | 2–6 turns |
| Moderate | IMM +12, HEA -5 | 10% | 20% | 3–8 turns |
| Severe | IMM +22, HEA -12, HOM +10 | — | 10% | 2–6 turns |

**Transmission:** Walking through tick-heavy brush. In-game: tick brush health event in spring/summer.

### Liver Fluke (*Fascioloides magna*)

Large trematode that encysts in the liver, causing progressive hepatic damage.

| Stage | Stat Effects | Progression | Remission | Duration |
|-------|-------------|-------------|-----------|----------|
| Minor | HEA -5, HOM +5 | 12% | 5% | 6–12 turns |
| Moderate | HEA -10, HOM +12 | 6% | 2% | 8–20 turns |
| Severe | HEA -20, HOM +20, IMM +10 | — | 1% | 4–10 turns |

**Transmission:** Ingesting metacercariae on aquatic vegetation. In-game: sub-event on stagnant water event.

### Nasal Bot Fly (*Cephenemyia stimulator*)

Larvae develop in the nasal passages, causing respiratory distress.

| Stage | Stat Effects | Progression | Remission | Duration |
|-------|-------------|-------------|-----------|----------|
| Minor | HOM +5, ADV +5 | 20% | 15% | 4–10 turns |
| Moderate | HOM +12, ADV +10, HEA -5 | 10% | 25% | 3–8 turns |

**Transmission:** Adult flies depositing larvae near nostrils. Relatively benign; often self-resolving (25% remission at moderate stage due to sneezing expulsion).

### Stage Progression Mechanics

Each turn, the health system processes all active parasites:
1. Increment `turnsAtCurrentStage`
2. If turns >= stage's `turnDuration.min`:
   - Roll `progressionChance` → advance to next stage
   - Else roll `remissionChance` → regress to previous stage
3. Remove old stat modifiers, apply current stage's modifiers

---

## 6. Injuries

### Injury Types

**Antler Wound** — From buck competition during the rut.

| Severity | Stat Effects | Healing Time | Worsening Chance |
|----------|-------------|-------------|-----------------|
| Minor | HEA -3, HOM +5 | 6 turns | 8% |
| Moderate | HEA -8, HOM +12 | 12 turns | 12% |

Body parts: right/left shoulder, right/left flank, right/left haunch.

**Leg Fracture** — From falls, collisions, or vehicle strikes.

| Severity | Stat Effects | Healing Time | Worsening Chance |
|----------|-------------|-------------|-----------------|
| Minor | HEA -3, HOM +4 | 8 turns | 10% |
| Moderate | HEA -10, HOM +10, ADV +5 | 16 turns | 15% |
| Severe | HEA -20, HOM +18, ADV +12 | 24 turns | 20% |

Body parts: front left/right ulna, hind left/right tibia.

### Healing Mechanics

- Injuries have a `turnsRemaining` counter, set from the severity's `baseHealingTime`
- It falls by 1 per turn, or 2 for a resting injury (no event or choice sets resting yet)
- A non-resting injury has a 10% chance per turn of **worsening** (severity +1, +4 turns added); the definitions' own `worseningChance` is not read
- Healed injuries are removed and their stat modifiers cleared
- What an injury does is mostly indirect: each one raises predator encounter and death chances, and fights and mating contests count them. The severity levels' `statEffects` are descriptive; the harm simulation applies its own pain, blood-loss and infection effects

### Wounds from the Harm Simulation

In simulation mode (the deer), attacks, falls and collisions are resolved on an anatomical body model (`src/simulation/harm`). The condition the worst-hit tissue ends up with becomes one of nine generic wounds (`genericInjuryDefinitions` in `src/data/injuries/index.ts`), each with four severities (healing time in weekly turns):

| Condition | Injury | Minor | Moderate | Severe | Critical |
|-----------|--------|-------|----------|--------|----------|
| laceration | Laceration | 4 | 8 | 12 | 16 |
| puncture | Puncture Wound | 4 | 8 | 12 | 16 |
| hemorrhage | Bleeding Wound | 4 | 8 | 12 | 16 |
| contusion | Deep Bruising | 2 | 4 | 6 | 8 |
| burn | Burn | 4 | 8 | 14 | 20 |
| frostbite | Frostbite | 3 | 6 | 12 | 18 |
| sprain | Sprain | 2 | 4 | 6 | 8 |
| dislocation | Dislocated Joint | 6 | 10 | 16 | 24 |
| fracture | Broken Bone | 8 | 16 | 24 | 32 |

A buck that loses a rut fight still gets an Antler Wound.

---

## 7. Reproduction

### Biological Context

White-tailed deer are **polygynous** with a distinct breeding season (the **rut**) in October–November. Does are seasonally polyestrous. Gestation is approximately 200 days (~28 weeks). Fawns are born in late May–June. Maternal care lasts approximately 5 months, after which fawns become independent. Sexual maturity is reached at approximately 18 months.

Fawn survival rates in the wild are approximately 30–50% to age 1, varying by region, predator density, and winter severity (Verme 1977, Nelson & Mech 1986).

### Rut and Mating

The deer runs in simulation mode, where the rut is a reproduction profile (`RUT_DISPLAY` in `src/simulation/events/situations/profiles/reproductionProfiles.ts`): a buck's chance to mate in a rut is 0.9 in his prime (30 to 78 months), 0.45 when young and 0.7 when old, halved below body condition 3 and ×1.15 at 4 or above. The event pathways below are the legacy ones, still used where simulation mode is off.

**Season reset:** On the first turn of September each year, the `mated-this-season` and `rut-seen` flags are cleared, enabling new mating events for the upcoming rut.

**Female (doe) pathway:**
1. `seasonal-rut-onset` fires in autumn for females age 16+ → sets `rut-seen` flag
2. `reproduction-doe-mating` fires in autumn for females age 18+ with `rut-seen` flag and without `mated-this-season` flag
3. Accepting the buck triggers `start_pregnancy` consequence → sets `pregnant` flag, creates pregnancy with 28-turn timer
4. Declining sets `mated-this-season` to prevent re-triggering

**Male (buck) pathway:**
1. `seasonal-rut-onset-male` fires in autumn for males age 16+ → sets `rut-seen` flag
2. `reproduction-buck-competition` fires in autumn for males age 18+ without `mated-this-season`
3. Challenging sets `attempted-buck-challenge` flag → resolved dynamically in TurnProcessor
4. Retreating sets `mated-this-season`

### Buck Competition

Resolved in `TurnProcessor.resolveTurn()` when the `attempted-buck-challenge` flag is present.

**Win probability formula** (`computeBuckWinProbability`; the values come from each species' `maleCompetition` config):

```
prob = baseWinProb
     + HEA × heaFactor
     + (weight - weightReferencePoint) × weightFactor
     + max(0, lowStressThreshold - STR) × lowStressFactor   (a calm male's bonus)
     - injuryCount × injuryPenalty
     - parasiteCount × parasitePenalty

Clamped to [minWinProb, maxWinProb]
```

**Design intent:** Males should lose most competitions; even a buck in peak condition wins well under half of them.

**Outcomes:**
- **Win:** `sire_offspring` consequence → creates fawn records (immediately independent, `siredByPlayer: true`), sets `mated-this-season`
- **Lose:** 40% chance of antler wound injury (random body part, severity 0–1). Always removes challenge flag.

### Pregnancy

- **Duration:** 28 turns (~7 months, matching real 200-day gestation)
- **Tick:** Each turn decrements `turnsRemaining`. At 0, birth occurs.
- **Birth:** Creates 1–3 fawns, sets `fawns-dependent` flag, removes `pregnant` flag
- **Pregnancy midpoint event:** Passive event during pregnancy adds HOM +5, WIS +3, weight -2

### Fawn Count

```
conditionBonus = ((weight - 80) / 80) × 0.15 + ((HEA - 40) / 60) × 0.15
bonus = clamp(conditionBonus, -0.2, 0.3)

P(single) = 0.40 - bonus
P(twins)  = 0.50
P(triplets) = 0.10 + bonus
```

Well-nourished does (weight >120, HEA >60) shift toward twins and triplets. Malnourished does are more likely to have singles.

### Fawn Life Cycle

1. **Birth** (turn 0): Created with `alive: true`, `independent: false`, `matured: false`
2. **Dependence** (turns 0–19): Mother must survive. If mother dies, dependent fawns die ("Mother died while dependent")
3. **Independence** (turn 20, ~5 months): `independent: true`. Fawn survival is now rolled each turn.
4. **Survival rolls** (turns 20–71): Each turn, each independent fawn faces a survival check
5. **Maturation** (turn 72, ~18 months): `matured: true`. Counts toward fitness score.

### Fawn Survival Formula

```
survivalProb = 0.985                                   (base: 98.5% weekly)
             + (motherWisAtBirth - 50) / 5000          (mother's WIS adjustment)
             - 0.008 if winter                          (winter penalty)
             + 0.003 if summer                          (summer bonus)
             - 0.005 if ageTurns < 32                   (young vulnerability)

Clamped to [0.90, 0.998]
```

**Expected survival to 18 months:** At base rate (98.5%), survival over 52 independent turns (72 total - 20 dependent) is `0.985^52 ≈ 0.46`. With winter penalties and young vulnerability, effective survival is approximately **30–40%**, matching empirical fawn survival data for northern white-tailed deer.

**Fawn death causes** (randomly selected narrative flavor): killed by predators, died of exposure, succumbed to disease, lost to starvation.

---

## 8. Death Causes

See also §1b (Biological Realism Standards) for calibration methodology and real-world mortality targets.

### 1. Event-Triggered Death (Predation)

Choices on predator events can include a `deathChance` field:

```
probability = base
            + sum(statModifiers: stat_value × factor)   (e.g., HEA reduces probability)
            + injuryCount × 0.05
            + parasiteCount × 0.02
            + max(0, (80 - weight) × 0.003)             (underweight vulnerability)

Clamped to [1%, 80%]
```

**Current predator death probabilities:**

| Event | Choice | Base | HEA Factor | Notes |
|-------|--------|------|------------|-------|
| Wolf Pack | Run | 6% | -0.002 | Fleeing; lower risk |
| Wolf Pack | Freeze | 25% | -0.003 | High risk if scented |
| Cougar Ambush | Bolt | 7% | -0.002 | Running from ambush |
| Cougar Ambush | Stand Ground | 18% | -0.003 | Intimidation gamble |
| Hunting Season | Flee Deep | 4% | -0.001 | Lowest predation risk |
| Hunting Season | Hide | 12% | -0.002 | Moderate risk |

**HEA factor:** Negative factor means higher HEA *reduces* death probability. E.g., with HEA = 70 and factor -0.003: adjustment = 70 × (-0.003) = -0.21, reducing probability by 21 percentage points.

### Hunting Seasons and Cover (white-tailed deer)

Minnesota's deer seasons shape the deer's autumn, and the player's choices change the odds:

- **Archery (September to December):** `deer-bow-season`. Feeding on regardless is a danger choice: a 5% death chance (×1.4 in open cover, ×0.5 in dense cover, ×0.8 with experience) for +3 lb; circling downwind costs 1 lb.
- **Preparing (October):** `deer-gun-season-approach`. Retreating to the swamp sets `gun-season-refuge` and costs 4 lb; staying on the oak ridges sets `gun-season-exposed` and gains 5 lb.
- **Firearms (November):** the `hunter` predator profile is present all month. Refuge makes an encounter 0.45 times as likely and exposure 1.6 times; having survived a season before (`survived-gun-season`) makes encounters less deadly (×0.7). The choices' death chances run from open to dense cover: lie still 14% to 1.5%, run for thick cover 8% to 4% (and lameness), lie up until dark 3% to 0.8% (when available, −2 lb), keep feeding 18% to 9% (+3 lb).
- **After (December):** `deer-gun-season-ends` sets `survived-gun-season` and clears the refuge and exposure flags.

Cover density comes from the terrain of the map node the deer stands on (`currentCoverDensity` in `TurnProcessor`); event death chances can scale with it (`deathChance.cover`) and with flags (`deathChance.flagMultipliers`).

Wolves hunt year-round. In winter, joining a yard makes wolf encounters 0.6 times as likely but the browse 20% scarcer; wintering alone (`wintering-alone`) makes them 1.4 times as likely.

### 2. Starvation

Checked at the start of the end-of-turn death checks (`TurnPipeline.checkDeathConditions`):
- **Death threshold:** the species' `weight.starvationDeath` floor, or, where the species sets `weight.starvationFraction` and a healthy adult weight, that fraction of the healthy weight for the animal's sex and age, whichever is higher (`starvationThreshold`). The deer starves below 40% of a healthy weight.
- **Starvation debuff:** below the threshold plus the species' debuff margin (`starvationDebuffThreshold`), Health drops each turn in proportion to how far the animal is below it.

### 3. Health Failure

At Health 0 the animal dies, and the cause is named from what drained it (`healthFailureCause`): starvation if it was below the debuff threshold, a parasite or an injury if that one source took at least 40% of the Health drain, otherwise exhaustion ("one hardship after another").

### 4. Disease

For each parasite at its final (critical) stage, each turn: death chance = the parasite's `deathChanceAtCritical` (or the species' `diseaseDeathChanceAtCritical` when the parasite sets none) × (1 + IMM/100), × 0.25 for species with 6-hour turns. Some parasites set it to 0: deer ticks and winter ticks wear a deer down but do not kill it outright.

### 5. Old Age

After the species' `age.oldAgeOnsetMonths`, each turn:

```
yearsOver = (age - oldAgeOnsetMonths) / 12
deathChance = oldAgeBaseChance × oldAgeEscalation^yearsOver   (capped at maxOldAgeChance)
```

**Biological justification:** Wild white-tailed deer rarely exceed 10 to 12 years; the maximum documented is about 14 to 20 years, but predation, disease and starvation claim most individuals far earlier. The escalating curve models senescence (Promislow 1991).

### Death Order of Evaluation

1. A death already decided this turn (event choices, death rolls)
2. Starvation (weight below the threshold)
3. Health at 0 (cause named as above)
4. Dehydration (species with a hydration model)
5. Disease (parasites at their critical stage)
6. Old age
7. Semelparous species die after spawning

### Death Categories

For statistics, `categorizeDeathCause` (`src/engine/DeathCauses.ts`) sorts each cause of death into one of: hunting, predation, starvation, disease, injury, exhaustion, vehicle, fishing, drowning, exposure, pollution, conflict, old-age, after-spawning, slaughter, other. The calibration scripts and `GameAPI.getRunSummary()` report it.

---

## 9. Fitness Scoring

### What Counts

- **Iteroparous species:** offspring that reached adulthood (`matured`). Young still dependent on their mother die with her. Weaned young outlive their parent: when the parent dies, each independent, not-yet-mature offspring rolls its remaining survival with the same model (`resolveIndependentOffspring`), and those that would mature count.
- **Semelparous species:** the estimated surviving adults from the eggs spawned.
- **Fathers** count the offspring they sired. A father's young are born after the species' gestation and raised by their mother: they count up from minus the gestation, are weaned on her schedule, and go on with her if the father dies. The father is not told when they die or grow up.
- **Young with their mother** only die with her or by infanticide, unless the species sets `dependentSurvival`, a per-turn survival while dependent (minus the young-age penalty). The polar bear uses it, since about half of cubs die before weaning, mostly in their mother's poor years.
- **A father's young carry their mother's risks** where the species sets `siredDependentSurvival` (her death, infanticide), which a mother's own young meet through her events. Young that die while dependent can have their own causes (`dependentDeathCauses`: a tadpole's pool dries out; a froglet is eaten in the leaf litter).
- **After spawning.** One-time breeders die on the turn they spawn unless the species sets `postSpawnTurns`: a female octopus lives on for weeks guarding her eggs (her brooding and hatching events), a male declines after mating.
- **Breeding intervals.** Species that must rebuild their reserves before breeding again set `restTurnsAfterBirth`: the 'reproductive-rest' flag blocks breeding until that many turns after the last birth. Green sea turtles nest about every three years.

### Grades

`gradeForFitness` (`src/engine/LifeOutcome.ts`):

| Grade | Iteroparous (offspring matured) | Semelparous (estimated survivors) |
|-------|-------------------------------|----------------------------------|
| F | 0 | 0 |
| D | 1 | 1–2 |
| C | 2 | 3–5 |
| B | 3–4 | 6–12 |
| A | 5+ | 13+ |

An animal that dies before its species' breeding age without reproducing gets no grade ("You died before you were old enough to breed"). Honeybee workers are sterile and graded on the same scale for now; eusocial grading is an open design question.

### The Calibration Principle

Everything should be biologically realistic, and most lives ending in an F is realistic. In a stable population each offspring has two parents, so among animals that reach breeding age the mean number of young that themselves reach breeding age is about 2, for each sex. Across all lives the mean is 2 × the real share of animals that reach breeding age from the game's starting age, which is small for most species. Lifespans, causes of death and survival to adulthood are calibrated to field data for each species (docs/SPECIES.md, docs/SPECIES_AUDIT.md), not to a target grade.

---

## 10. Numerical Reference

### Weight

| Metric | Value |
|--------|-------|
| Female starting weight | 84 lbs |
| Male starting weight | 110 lbs |
| Starvation debuff threshold | < 60 lbs |
| Starvation death threshold | < 35 lbs |
| Minimum weight floor | 20 lbs |

### Age

| Metric | Value |
|--------|-------|
| Starting age (wild-born) | 12 months |
| Starting age (rehabilitation) | 17 months |
| Mating eligibility | 18 months |
| Rut onset event eligibility | 16 months |
| Old age death begins | 96 months (8 years) |

### Reproduction Timing

| Event | Duration/Timing |
|-------|-----------------|
| Rut season | Autumn (Oct–Nov) |
| Gestation | 28 turns (~7 months) |
| Fawn dependence | 20 turns (~5 months) |
| Fawn maturation | 72 turns (18 months) from birth |
| Season reset (mating flags) | First turn of September |

### Event Generation

| Parameter | Value |
|-----------|-------|
| Active events per turn | 1–3 |
| Passive events per turn | 0–2 |
| Cooldown tick | -1 per turn |

### Health System

| Parameter | Value |
|-----------|-------|
| Injury worsening chance (not resting) | 10% per turn |
| Injury worsening penalty | +4 turns healing, +1 severity |
| Disease death chance (critical stage) | 8% per turn (deer), 6% (elephant), 10% (salmon) |

---

## 11. African Elephant (*Loxodonta africana*)

### Species Overview

The largest living land animal. Lives in matriarchal herds on the East African savanna. Threats include poaching, human-wildlife conflict, drought, and lion predation (primarily on calves). Extremely long-lived with slow reproduction.

### Key Constants

| Parameter | Value |
|-----------|-------|
| Starting weight (F/M) | 6000 / 10000 lbs |
| Starvation death | < 2000 lbs |
| Starvation debuff | < 3500 lbs |
| Vulnerability threshold | 3000 lbs |
| Old age onset | 660 months (55 years) |
| Old age escalation | 1.4× per year |
| Gestation | 88 turns (22 months) |
| Calf dependence | 144 turns (~3 years) |
| Calf maturation | 480 turns (~10 years) |
| Offspring base survival | 99.2% per turn |
| Male competition base win | 20% (max 50%) |

### Reproduction

Year-round mating (no seasonal restriction). Musth-based male competition. Almost always single calves (95% chance of single, 4.9% twins, 0.1% triplets). Mating eligibility at 144 months (12 years).

### Parasites

- **Elephant Roundworm** (*Murshidia sp.*) — 4 stages, gut parasite
- **Elephant Tick** (*Amblyomma tholloni*) — 3 stages, immune drain
- **Trypanosomiasis** (*Trypanosoma sp.*) — 3 stages, tsetse-transmitted, neurological

### Injuries

- **Tusk Wound** — Male competition, 2 severities
- **Thorn Wound** — Foot injury, 2 severities
- **Gunshot Wound** — Poaching, 3 severities

### Events (18)

4 foraging (acacia, bark stripping, crop raiding, digging water), 4 predator (lion, poacher, farmer, crocodile), 3 seasonal (dry/wet season, musth), 2 social (matriarch, mourning), 3 reproduction (mating, competition, calf independence), 2 health (thorn, muddy waterhole).

---

## 12. Chinook Salmon (*Oncorhynchus tshawytscha*)

### Species Overview

An anadromous Pacific salmon with a **semelparous** lifecycle — it spawns once and dies. The player experiences ocean life, upstream migration, and spawning. Threats include seals, orcas, fishing nets, bears, eagles, dams, and pollution.

### Key Constants

| Parameter | Value |
|-----------|-------|
| Starting weight (F/M) | 25 / 30 lbs |
| Starvation death | < 4 lbs |
| Starvation debuff | < 8 lbs |
| Old age onset | 72 months (6 years) |
| Old age escalation | 2.0× per year |
| Base egg count | 4000 |
| Egg survival base | 0.1% |
| Spawning min age | 42 months (3.5 years) |
| Male competition base win | 30% (max 60%) |

### Semelparous Lifecycle

Unlike deer and elephant, salmon reproduce **once and then die**. The lifecycle progresses through three phases driven by flags:

1. **Ocean** (default) — Open water feeding, predator avoidance, growth
2. **Upstream Migration** — Triggered at age 36+ in autumn by player choice; sets `spawning-migration-begun` flag; region changes to Columbia River; stat drain from exhaustion
3. **Spawning** — Triggered by `reached-spawning-grounds` flag; `spawn` consequence calculates egg count and estimated survivors; animal dies 1-2 turns post-spawn

### Fitness Scoring (Semelparous)

```
eggCount = 4000 + HEA × 30 + weight × 100
survivalRate = 0.001 + WIS × 0.00003
estimatedSurvivors = round(eggCount × survivalRate)
```

| Score | Rating |
|-------|--------|
| Failed to Spawn | "Failed to Spawn" (died before reproducing) |
| 1–3 | Below Average |
| 4–8 | Average |
| 9–15 | Above Average |
| 16+ | Exceptional |

### Parasites

- **Sea Lice** (*Lepeophtheirus salmonis*) — 3 stages, immune drain + weight loss
- **Ich / White Spot** (*Ichthyophthirius multifiliis*) — 2 stages, skin/gill
- **Bacterial Kidney Disease** (*Renibacterium salmoninarum*) — 3 stages, systemic

### Injuries

- **Scale Damage** — From rapids/nets, 2 severities
- **Bear Claw Wound** — From predation, 2 severities

---

## 13. Green Sea Turtle (*Chelonia mydas*)

### Species Overview
Long-lived marine reptile. Migrates between Caribbean foraging grounds and natal nesting beaches. Vulnerable to plastic ingestion, boat strikes, and shark predation.

### Key Mechanics
- **Nesting Gauntlet:** Females must survive terrestrial predators and light pollution to lay eggs.
- **Ectothermic:** Metabolism and behavior are heavily driven by water temperature (risk of "Cold Stun").

---

## 14. Polar Bear (*Ursus maritimus*)

### Species Overview
The Arctic's apex predator. Relies on sea ice for hunting seals. Threatened by climate change and disappearing ice.

### Key Mechanics
- **Ice-Dependent Hunting:** Hunting success is gated by the presence of sea ice (seasonal).
- **Hyperphagia:** Must gain massive weight in spring/summer to survive ice-free autumns.

---

## 15. Monarch Butterfly (*Danaus plexippus*)

### Species Overview
A migratory insect with a unique multigenerational lifecycle. Requires milkweed for reproduction and nectar for fuel.

### Key Mechanics
- **Multigenerational Migration:** The player plays through 4 generations to complete the round-trip from Mexico to Canada and back.
- **Metamorphosis:** Transitions from larva to pupa to adult, with drastic stat resets and evolution opportunities.

---

## 16. Fig Wasp (*Agaonidae*)

### Species Overview
Tiny, short-lived insects with a dedicated symbiotic relationship with fig trees.

### Key Mechanics
- **Fast-Paced Survival:** Turns represent days or hours.
- **Pollination Mission:** Success is determined by successful entry into a fig syconium and egg-laying before death.

---

## 17. Honeybee Worker (*Apis mellifera*)

### Species Overview
A eusocial insect focused on the survival of the colony (the Hive).

### Key Mechanics
- **Eusociality:** The "individual" is less important than the Hive's food stores.
- **Caste/Role Shifts:** Transition from nurse bee to forager based on age.

---

## 18. Common Octopus (*Octopus vulgaris*)

### Species Overview
Highly intelligent, short-lived Mediterranean cephalopod. Master of camouflage.

### Key Mechanics
- **Intelligence (WIS) Focus:** Higher wisdom enables advanced camouflage and tool-use events.
- **Semelparous Death:** Always dies shortly after protecting the egg clutch.

---

## 19. Arctic Tern (*Sterna paradisaea*)

### Species Overview
The champion of migration, traveling from the Arctic to the Antarctic and back annually.

### Key Mechanics
- **Endless Summer:** Lives in near-constant daylight, avoiding winter entirely by moving between poles.
- **Navigation Hazard:** Vulnerable to storms and exhaustion over open ocean.
