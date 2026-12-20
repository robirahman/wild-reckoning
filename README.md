# Wild Reckoning

A turn-based survival game about the lives of real animals. You live one animal's life, from birth or rescue to death, and face what that species faces in the wild: predators, parasites, weather, hunger, hunting seasons, rivals, and the long odds of raising young that survive. Events and outcomes are based on field biology, so most lives end the way most wild lives do: early.

Play it at <https://www.robirahman.com/wild-reckoning/>.

## How a game works

- Choose a species, a backstory and a sex. A turn is a week for most species, a month for the long-lived ones, and six hours for insects that live only days or weeks.
- Each turn brings two to four events, fewer in quiet seasons and more in busy ones such as the rut or nesting, and most turns ask you to decide something. Choices trade one risk for another: feeding in the open builds the fat that gets you through winter, but it exposes you to hunters.
- Your body keeps score: weight and body condition, parasites that progress through stages, injuries that heal or worsen, stress and trauma, and age.
- When you die, your life is graded A to F by reproductive success: how many of your young survived to adulthood (for species that spawn once, the estimated survivors). An animal that dies before it can breed gets no grade.

## Species

| Species | Setting | Turn | Life history | Unlock |
|---|---|---|---|---|
| White-tailed deer | Northern Minnesota | week | breeds every year | starter |
| Gray wolf | Northern Minnesota | week | breeds every year | starter |
| Chinook salmon | Pacific Northwest ocean and rivers | week | spawns once | starter |
| Honeybee worker | Midwest prairie apiary | 6 hours | sterile worker in a colony | starter |
| African elephant | East African savanna | month | a calf every few years | a life as a white-tailed deer |
| Polar bear | Western Hudson Bay | month | cubs every few years | a life as a gray wolf |
| Arctic tern | Arctic breeding colony to the Antarctic pack ice | month | breeds every year | a life as a polar bear |
| Green sea turtle | Caribbean Sea and nesting beach | month | nests every few years | a life as a chinook salmon |
| Common octopus | Mediterranean reef | week | spawns once | a life as a chinook salmon |
| Monarch butterfly | Great Lakes milkweed to the Mexican fir forest | week | one breeding season | a life as a honeybee worker |
| Fig pollinator wasp | Florida tropical hammock | 6 hours | spawns once | a life as a honeybee worker |
| Strawberry poison dart frog | Costa Rican rainforest | week | breeds repeatedly | a life as a fig pollinator wasp |

A life counts as completed when the animal dies or its lineage moves on to the next generation. The "All species" option on the start screen makes every species playable.

**Farm Animal Mode** (a toggle on the start screen) plays a chicken or a pig in intensive confinement, with six-hour turns.

## Development

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm test` | Unit, content and calibration tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run validate` | Checks species data for broken references |
| `npm run build` | Type-checks and builds the site into `dist/` |

`GameAPI` (`src/api/GameAPI.ts`) runs whole games without the UI. The tests and the calibration scripts in `scripts/` use it, and the site serves it as a JSON API under `/wild-reckoning/api/` through a service worker (visit that page for the endpoint list); `worker/` holds a Cloudflare Worker that serves the same API. See [docs/API.md](docs/API.md).

## Documentation

- [docs/MECHANICS.md](docs/MECHANICS.md): turns, events, stats, health, reproduction, death and grading, with the biology behind them.
- [docs/SPECIES.md](docs/SPECIES.md): biological targets for each species.
- [docs/SPECIES_AUDIT.md](docs/SPECIES_AUDIT.md): calibration results (lifespans, offspring, causes of death) against those targets.
- [docs/API.md](docs/API.md): the headless game API.
- [docs/NARRATIVE_REWRITE.md](docs/NARRATIVE_REWRITE.md): the writing guide for event text.
- [docs/ARTWORK_PLAN.md](docs/ARTWORK_PLAN.md): the art production plan.
- [docs/TODO.md](docs/TODO.md): open work.
- [docs/notes/](docs/notes/): older reports, playtest output and feedback.
