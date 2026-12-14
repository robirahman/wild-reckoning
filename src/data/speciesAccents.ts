import type { CSSProperties } from 'react';

/**
 * A sparing accent colour per species, after its biome, so a salmon game
 * doesn't look like a deer game. Each pair is for the light and dark theme
 * and has at least 4.5:1 contrast against the panel, bar-track and page
 * backgrounds of its theme, so it is safe for rules, borders and text.
 */
export const SPECIES_ACCENTS: Record<string, { light: string; dark: string }> = {
  'white-tailed-deer': { light: '#7a5a2c', dark: '#c9a46b' }, // northern hardwood forest
  'gray-wolf': { light: '#4d6477', dark: '#9fb6c9' }, // slate of a winter forest
  'african-elephant': { light: '#95601b', dark: '#e0a85e' }, // savanna ochre
  'chinook-salmon': { light: '#b0432c', dark: '#f08c70' }, // spawning red
  'polar-bear': { light: '#2c6c96', dark: '#8cc5eb' }, // sea ice
  'green-sea-turtle': { light: '#0f766e', dark: '#5fd0c3' }, // shallow reef water
  'monarch-butterfly': { light: '#a54c08', dark: '#f6a24a' }, // monarch orange
  'fig-wasp': { light: '#7a3f78', dark: '#d293d0' }, // ripe fig
  'common-octopus': { light: '#9b2c58', dark: '#f17aa9' }, // coral
  'honeybee-worker': { light: '#946200', dark: '#f0c24f' }, // honey
  'arctic-tern': { light: '#45679c', dark: '#a3bdea' }, // polar sky
  'poison-dart-frog': { light: '#b0242d', dark: '#ff8c8c' }, // strawberry red
  'chicken': { light: '#7b6132', dark: '#d8ba82' }, // straw
  'pig': { light: '#ad4467', dark: '#f49dba' }, // pink
};

/**
 * CSS custom properties carrying a species' accent for both themes. The
 * stylesheet picks one into --species-accent according to data-theme.
 */
export function speciesAccentStyle(speciesId: string): CSSProperties | undefined {
  const accent = SPECIES_ACCENTS[speciesId];
  if (!accent) return undefined;
  return {
    '--species-accent-light': accent.light,
    '--species-accent-dark': accent.dark,
  } as CSSProperties;
}
