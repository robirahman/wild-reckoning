import { describe, it, expect, beforeAll } from 'vitest';
import { GameAPI } from '../../api/GameAPI';
import { installLocalStorage } from '../../test-utils/localStorage';

beforeAll(installLocalStorage);

// Each risky-foraging scenario's choices, and words its text must not contain
const SCENARIOS: { choices: string[]; mustNot: RegExp; label: string }[] = [
  { label: 'orchard', choices: ['raid-crops', 'avoid-crops'], mustNot: /mushroom|corn|stalks/i },
  { label: 'cornfield', choices: ['gorge', 'graze-cautious'], mustNot: /mushroom|orchard|apple/i },
  { label: 'mushroom', choices: ['eat-mushrooms', 'leave-mushrooms'], mustNot: /orchard|apple|corn|stalks|road/i },
];

describe('foraging events', () => {
  it('offer choices about the same place their text describes', () => {
    let checked = 0;
    for (let seed = 1; seed <= 12 && checked < 6; seed++) {
      const game = new GameAPI();
      game.start({ species: 'white-tailed-deer', backstory: 'wild-born', sex: seed % 2 ? 'male' : 'female', difficulty: 'normal', seed });
      for (let t = 0; t < 160 && game.isAlive; t++) {
        const info = game.generateTurn();
        if (!game.isAlive) break;
        for (const event of info.events) {
          const ids = event.choices.map((c) => c.id);
          const scenario = SCENARIOS.find((s) => s.choices.some((c) => ids.includes(c)));
          if (!scenario) continue;
          checked++;
          expect(event.narrative, `${scenario.label} choices with mismatched text`).not.toMatch(scenario.mustNot);
        }
        game.autoChoose('cautious');
        const result = game.endTurn();
        for (const roll of result.pendingDeathRolls ?? []) {
          if (roll.escapeOptions.length > 0) game.resolveDeathRoll(roll.eventId, roll.escapeOptions[0].id);
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
