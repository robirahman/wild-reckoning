import { resolveIndependentOffspring } from '../../engine/ReproductionSystem';
import type { GameSlice, AnimalSlice } from './types';
import { DEFAULT_BEHAVIORAL_SETTINGS, DEFAULT_ATTENTION_BUDGET, behaviorPointsUsed, fitBehaviorToBudget } from '../../types/behavior';
import { getScaling } from '../../engine/SpeciesScale';
import { VOLUNTARY_ACTIONS, buildActionContext } from '../../engine/ActionSystem';
import { getAvailableMutations } from '../../engine/EvolutionSystem';
import { addModifier } from '../../engine/StatCalculator';
import { deleteSaveGame } from '../persistence';
import { createInitialAnimal, initialReproduction } from './helpers';
import { generateRegionMap } from '../../engine/MapSystem';
import { getSpeciesBundle } from '../../data/species';
import { INITIAL_LIFETIME_STATS } from '../../types/stats';
import { computeMovementCost } from '../../simulation/spatial/movement';
import { buildCausalChains } from '../../simulation/memory/causalChain';
import { isCaptive } from '../../engine/captivity';

export const createAnimalSlice: GameSlice<AnimalSlice> = (set, get) => {
  const defaultBundle = getSpeciesBundle('white-tailed-deer');
  
  return {
    animal: createInitialAnimal(defaultBundle.config, defaultBundle.backstories[0], 'female'),
    behavioralSettings: { ...DEFAULT_BEHAVIORAL_SETTINGS },
    reproduction: initialReproduction(defaultBundle.config),
    actionsPerformed: [],
    evolution: { activeMutations: [], availableChoices: [], generationCount: 0, lineageHistory: [] },
    lineage: null,
    lifetimeStats: { ...INITIAL_LIFETIME_STATS, regionsVisited: [defaultBundle.config.defaultRegion], maxGeneration: 1 },

    updateBehavioralSetting: (key, value) => {
      const state = get();
      const next = { ...state.behavioralSettings, [key]: value };
      const budget = state.speciesBundle.config.attentionBudget ?? DEFAULT_ATTENTION_BUDGET;
      if (value > state.behavioralSettings[key] && behaviorPointsUsed(next) > budget) return;
      set({ behavioralSettings: next });
    },

    loadBehavioralSettings: (settings) => {
      const budget = get().speciesBundle.config.attentionBudget ?? DEFAULT_ATTENTION_BUDGET;
      set({ behavioralSettings: fitBehaviorToBudget(settings, budget) });
    },

    performAction: (actionId) => {
      const state = get();
      const action = VOLUNTARY_ACTIONS.find((a) => a.id === actionId);
      if (!action || state.actionsPerformed.includes(actionId) || state.turnPhase !== 'choosing') return;

      const ctx = buildActionContext(state);
      if (!action.isAvailable(ctx)) return;

      const result = action.execute(ctx);

      if (result.statEffects.length > 0) {
        get().applyStatEffects(result.statEffects);
      }

      for (const c of result.consequences) {
        get().applyConsequence(c);
      }

      const actionEvent = {
        definition: {
          id: `action-${actionId}`,
          type: 'passive' as const,
          category: 'environmental' as const,
          narrativeText: result.narrative,
          statEffects: result.statEffects,
          consequences: result.consequences,
          conditions: [],
          weight: 0,
          tags: ['action'],
        },
        resolvedNarrative: result.narrative,
        triggeredSubEvents: [],
        // Its effects were applied above; turn resolution must not apply them again
        preApplied: true,
      };

      set({
        actionsPerformed: [...state.actionsPerformed, actionId],
        currentEvents: [...get().currentEvents, actionEvent],
      });
    },

    killAnimal: (cause) => {
      const state = get();
      const config = state.speciesBundle.config;

      if (config.lineageMode && state.reproduction.type === 'semelparous' && state.reproduction.spawned) {
        const availableChoices = getAvailableMutations(state.rng, 3);
        const ancestor = {
          generation: state.evolution.generationCount,
          speciesId: state.animal.speciesId,
          name: state.animal.name,
          causeOfDeath: cause,
          mutationChosen: state.evolution.activeMutations[state.evolution.activeMutations.length - 1],
        };

        set({
          phase: 'evolving',
          // This generation is over; keep how it ended with the animal too
          animal: { ...state.animal, alive: false, causeOfDeath: cause },
          evolution: {
            ...state.evolution,
            availableChoices,
            lineageHistory: [...state.evolution.lineageHistory, ancestor],
          }
        });
        return;
      }

      deleteSaveGame();

      if (state.reproduction.type === 'iteroparous') {
        let updatedOffspring = state.reproduction.offspring;
        if (state.animal.sex === 'female') {
          updatedOffspring = updatedOffspring.map((o) => {
            if (o.alive && !o.independent) {
              return { ...o, alive: false, causeOfDeath: 'Mother died while dependent' };
            }
            return o;
          });
        }
        // Weaned young go on alone; decide whether each reaches adulthood
        updatedOffspring = resolveIndependentOffspring(updatedOffspring, config, state.time, state.rng);

        const causalChains = state.animal.bodyState
          ? buildCausalChains(state.worldMemory, state.animal.bodyState.conditionProgressions, cause)
          : undefined;

        set({
          phase: 'dead',
          animal: { ...state.animal, alive: false, causeOfDeath: cause, causalChains },
          reproduction: {
            ...state.reproduction,
            offspring: updatedOffspring,
            totalFitness: updatedOffspring.filter((o) => o.matured).length,
          },
        });
      } else {
        const causalChains = state.animal.bodyState
          ? buildCausalChains(state.worldMemory, state.animal.bodyState.conditionProgressions, cause)
          : undefined;

        set({
          phase: 'dead',
          animal: { ...state.animal, alive: false, causeOfDeath: cause, causalChains },
        });
      }
    },

    moveLocation: (nodeId) => {
      const state = get();
      if (!state.map) return;

      const currentNode = state.map.nodes.find(n => n.id === state.map!.currentLocationId);
      if (!currentNode?.connections.includes(nodeId)) return;

      const targetNode = state.map.nodes.find(n => n.id === nodeId);
      if (!targetNode) return;

      const scaling = getScaling(state.speciesBundle.config.massType);

      // Compute movement caloric cost from spatial dynamics
      const locomotionCapability = state.animal.bodyState?.capabilities['locomotion'] ?? 100;
      const moveCost = computeMovementCost({
        targetNode,
        locomotionCapability,
        weather: state.currentWeather,
        season: state.time.season,
      });

      const newMap = { ...state.map };
      newMap.currentLocationId = nodeId;
      newMap.nodes = newMap.nodes.map(n => n.id === nodeId ? { ...n, visited: true, discovered: true } : n);

      const newFlags = new Set(state.animal.flags);
      newFlags.add('just-moved');

      const regions = new Set(state.animal.lifetimeStats.regionsVisited);
      regions.add(state.animal.region);

      // Deduct movement cost via physiology (add_calories) or legacy energy
      let updatedAnimal = {
        ...state.animal,
        flags: newFlags,
        energy: Math.max(0, state.animal.energy - scaling.movementCost),
        lifetimeStats: {
          ...state.animal.lifetimeStats,
          distanceTraveled: state.animal.lifetimeStats.distanceTraveled + 1,
          regionsVisited: Array.from(regions),
        }
      };

      if (updatedAnimal.physiologyState) {
        updatedAnimal = {
          ...updatedAnimal,
          physiologyState: {
            ...updatedAnimal.physiologyState,
            caloricIntakeThisTurn: updatedAnimal.physiologyState.caloricIntakeThisTurn - moveCost,
          },
        };
      }

      // Drinking at water nodes
      const hydrationConfig = state.speciesBundle.config.hydration;
      if (hydrationConfig && targetNode.type === 'water') {
        updatedAnimal = {
          ...updatedAnimal,
          physiologicalStress: {
            ...updatedAnimal.physiologicalStress,
            dehydration: Math.max(0, updatedAnimal.physiologicalStress.dehydration - hydrationConfig.waterNodeRecovery),
          },
        };
      }

      // Update elephant water knowledge when discovering water nodes
      let updatedWorldMemory = state.worldMemory;
      if (targetNode.type === 'water' && updatedWorldMemory.waterKnowledge) {
        // Water sources discovered by the original matriarch are 'permanent'.
        // Sources found after the matriarch's death start as 'seasonal' —
        // the new matriarch hasn't confirmed them through enough drought cycles.
        // They upgrade to 'permanent' only after being revisited many times.
        const existing = updatedWorldMemory.waterKnowledge.knownSources[nodeId];
        const wasMatriarchKilled = state.animal.flags.has('matriarch-killed' as any);
        const reliability = existing?.reliability === 'permanent'
          ? 'permanent' as const
          : wasMatriarchKilled
            ? 'seasonal' as const
            : 'permanent' as const;

        updatedWorldMemory = {
          ...updatedWorldMemory,
          waterKnowledge: {
            ...updatedWorldMemory.waterKnowledge,
            knownSources: {
              ...updatedWorldMemory.waterKnowledge.knownSources,
              [nodeId]: {
                nodeId,
                reliability,
                lastVisitedTurn: state.time.turn,
              },
            },
          },
        };
      }

      set({ map: newMap, animal: updatedAnimal, worldMemory: updatedWorldMemory });
    },

    sniff: () => {
      const state = get();
      if (!state.map) return;
      
      const range = state.animal.perceptionRange;
      const currentNode = state.map.nodes.find(n => n.id === state.map!.currentLocationId);
      if (!currentNode) return;

      const discoveredIds = new Set<string>([currentNode.id]);
      let currentLevel = [currentNode.id];

      for (let i = 0; i < range; i++) {
        const nextLevel: string[] = [];
        for (const id of currentLevel) {
          const node = state.map.nodes.find(n => n.id === id);
          node?.connections.forEach(connId => {
            if (!discoveredIds.has(connId)) {
              discoveredIds.add(connId);
              nextLevel.push(connId);
            }
          });
        }
        currentLevel = nextLevel;
      }

      set({
        map: {
          ...state.map,
          nodes: state.map.nodes.map(n => discoveredIds.has(n.id) ? { ...n, discovered: true } : n)
        },
        animal: { ...state.animal, energy: Math.max(0, state.animal.energy - 5) }
      });
    },

    selectMutation: (mutationId) => {
      const state = get();
      const choice = state.evolution.availableChoices.find(m => m.id === mutationId);
      if (!choice) return;

      const config = state.speciesBundle.config;
      const backstory = state.animal.backstory;
      const sex = state.rng.chance(0.5) ? 'male' as const : 'female' as const;

      const newAnimal = createInitialAnimal(config, backstory, sex);
      newAnimal.activeMutations = [...state.evolution.activeMutations, choice];
      
      const nextGen = state.evolution.generationCount + 1;
      newAnimal.lifetimeStats = {
        ...state.animal.lifetimeStats,
        maxGeneration: Math.max(state.animal.lifetimeStats.maxGeneration, nextGen),
      };
      
      if (choice.statModifiers) {
        for (const mod of choice.statModifiers) {
          newAnimal.stats = addModifier(newAnimal.stats, {
            id: `mutation-${choice.id}`,
            source: choice.name,
            sourceType: 'condition',
            stat: mod.stat,
            amount: mod.amount,
          });
        }
      }

      set({
        phase: 'playing',
        animal: newAnimal,
        reproduction: initialReproduction(config),
        evolution: {
          ...state.evolution,
          activeMutations: newAnimal.activeMutations,
          availableChoices: [],
          generationCount: state.evolution.generationCount + 1,
        },
        currentEvents: [],
        pendingChoices: [],
        revocableChoices: {},
        map: isCaptive(config) ? null : generateRegionMap(state.rng),
        // The new generation starts a fresh turn rather than the parent's results
        turnPhase: 'awaiting-start',
        showingResults: false,
        turnResult: null,
      });
    }
  };
};
