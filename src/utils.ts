const SHADOW_SUFFIX = '_shadow';

/** Check if a species string ends with "_shadow". */
export function hasShadowSuffix(name: string): boolean {
  return name.endsWith(SHADOW_SUFFIX);
}

/** Remove trailing "_shadow" suffix. No-op if not present. */
export function stripShadowSuffix(name: string): string {
  return hasShadowSuffix(name) ? name.slice(0, -SHADOW_SUFFIX.length) : name;
}

/** Add "_shadow" suffix if not already present. */
export function addShadowSuffix(name: string): string {
  return hasShadowSuffix(name) ? name : name + SHADOW_SUFFIX;
}

/**
 * Build PvPoke species field from base speciesId + shadow flag.
 * - ("quagsire", true)  → "quagsire_shadow-shadow"
 * - ("quagsire", false) → "quagsire"
 */
export function buildPvPokeSpeciesField(speciesId: string, isShadow: boolean): string {
  if (!isShadow) return speciesId;
  return `${addShadowSuffix(speciesId)}-shadow`;
}

/**
 * Parse PvPoke species field into base speciesId + shadow flag.
 * - "quagsire_shadow-shadow" → { speciesId: "quagsire", shadow: true }
 * - "quagsire"               → { speciesId: "quagsire", shadow: false }
 */
export function parsePvPokeSpeciesField(field: string): { speciesId: string; shadow: boolean } {
  const dashIndex = field.lastIndexOf('-');
  if (dashIndex !== -1) {
    const afterDash = field.slice(dashIndex + 1);
    if (afterDash === 'shadow') {
      const speciesPart = field.slice(0, dashIndex);
      return { speciesId: stripShadowSuffix(speciesPart), shadow: true };
    }
  }
  return { speciesId: field, shadow: false };
}

/** Normalize a move value: treat "none", "NONE", and empty string as undefined. */
export function normalizeMove(move: string | undefined | null): string | undefined {
  if (!move || move.toLowerCase() === 'none' || move.trim() === '') return undefined;
  return move.trim();
}
