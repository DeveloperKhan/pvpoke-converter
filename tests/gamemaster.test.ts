import { describe, it, expect } from 'vitest';
import { getDefaultIVs, getBaseStats, getSid } from '../src/gamemaster';
import type { Gamemaster, PokemonData } from '../src/gamemaster';

const mockGamemaster: Gamemaster = {
  azumarill: {
    baseStats: { atk: 112, def: 152, hp: 225 },
    defaultIVs: {
      cp500: [10, 15, 15, 14],
      cp1500: [40, 8, 15, 15],
      cp2500: [50, 15, 15, 15],
    },
  },
  quagsire: {
    baseStats: { atk: 152, def: 143, hp: 216 },
    defaultIVs: {
      cp1500: [28.5, 0, 14, 15],
    },
  },
  quagsire_shadow: {
    baseStats: { atk: 152, def: 143, hp: 216 },
    defaultIVs: {
      cp1500: [27, 2, 15, 13],
    },
  },
};

describe('getDefaultIVs', () => {
  it('returns default IVs for great league', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'azumarill', false, 'great');
    expect(ivs).toEqual([40, 8, 15, 15]);
  });

  it('returns default IVs for little cup', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'azumarill', false, 'little');
    expect(ivs).toEqual([10, 15, 15, 14]);
  });

  it('returns default IVs for ultra league', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'azumarill', false, 'ultra');
    expect(ivs).toEqual([50, 15, 15, 15]);
  });

  it('returns master league defaults (level 50, 15/15/15)', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'azumarill', false, 'master');
    expect(ivs).toEqual([50, 15, 15, 15]);
  });

  it('looks up shadow entry for shadow pokemon', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'quagsire', true, 'great');
    expect(ivs).toEqual([27, 2, 15, 13]);
  });

  it('looks up non-shadow entry for non-shadow pokemon', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'quagsire', false, 'great');
    expect(ivs).toEqual([28.5, 0, 14, 15]);
  });

  it('returns undefined for unknown pokemon', () => {
    const ivs = getDefaultIVs(mockGamemaster, 'unknown_mon', false, 'great');
    expect(ivs).toBeUndefined();
  });
});

describe('getBaseStats', () => {
  it('returns base stats for non-shadow', () => {
    const stats = getBaseStats(mockGamemaster, 'azumarill', false);
    expect(stats).toEqual({ atk: 112, def: 152, hp: 225 });
  });

  it('returns base stats for shadow (via _shadow entry)', () => {
    const stats = getBaseStats(mockGamemaster, 'quagsire', true);
    expect(stats).toEqual({ atk: 152, def: 143, hp: 216 });
  });

  it('returns undefined for unknown pokemon', () => {
    const stats = getBaseStats(mockGamemaster, 'unknown_mon', false);
    expect(stats).toBeUndefined();
  });
});

describe('getSid', () => {
  const mockPokemonData: PokemonData = {
    quagsire: 6240,
    quagsire_shadow: 6240,
    azumarill: 5568,
  };

  it('returns sid for non-shadow pokemon', () => {
    expect(getSid(mockPokemonData, 'azumarill', false)).toBe(5568);
  });

  it('returns sid for shadow pokemon via _shadow key', () => {
    expect(getSid(mockPokemonData, 'quagsire', true)).toBe(6240);
  });

  it('falls back to base key when _shadow key is missing', () => {
    expect(getSid(mockPokemonData, 'azumarill', true)).toBe(5568);
  });

  it('returns undefined for unknown pokemon', () => {
    expect(getSid(mockPokemonData, 'unknown', false)).toBeUndefined();
  });
});
