import { describe, it, expect } from 'vitest';
import { gblToUnified, unifiedToGbl } from '../src/dracoviz/gbl';
import type { DracovizGblPokemon, UnifiedPokemon } from '../src/types';

describe('gblToUnified', () => {
  it('converts GBL pokemon', () => {
    const gbl: DracovizGblPokemon = {
      sid: 1234,
      speciesId: 'quagsire',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      fastMove: 'MUD_SHOT',
      best_buddy: false,
      shadow: true,
    };

    const result = gblToUnified(gbl);
    expect(result.speciesId).toBe('quagsire');
    expect(result.shadow).toBe(true);
    expect(result.fastMove).toBe('MUD_SHOT');
    expect(result.chargedMoves).toEqual(['AQUA_TAIL', 'STONE_EDGE']);
    expect(result.bestBuddy).toBe(false);
    expect(result.sid).toBe(1234);
  });

  it('converts GBL pokemon with subs', () => {
    const gbl: DracovizGblPokemon = {
      speciesId: 'quagsire',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      fastMove: 'MUD_SHOT',
      best_buddy: false,
      shadow: true,
      subs: [
        {
          speciesId: 'swampert',
          chargedMoves: ['HYDRO_CANNON', 'EARTHQUAKE'],
          fastMove: 'MUD_SHOT',
          best_buddy: false,
          shadow: false,
        },
      ],
    };

    const result = gblToUnified(gbl);
    expect(result.subs).toHaveLength(1);
    expect(result.subs![0].speciesId).toBe('swampert');
    expect(result.subs![0].shadow).toBe(false);
  });
});

describe('unifiedToGbl', () => {
  it('converts back to GBL format', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      bestBuddy: false,
      sid: 1234,
    };

    const result = unifiedToGbl(unified);
    expect(result.speciesId).toBe('quagsire');
    expect(result.shadow).toBe(true);
    expect(result.fastMove).toBe('MUD_SHOT');
    expect(result.chargedMoves).toEqual(['AQUA_TAIL', 'STONE_EDGE']);
    expect(result.best_buddy).toBe(false);
    expect(result.sid).toBe(1234);
  });

  it('converts with subs', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      bestBuddy: false,
      subs: [
        {
          speciesId: 'swampert',
          shadow: false,
          fastMove: 'MUD_SHOT',
          chargedMoves: ['HYDRO_CANNON', 'EARTHQUAKE'],
          bestBuddy: false,
        },
      ],
    };

    const result = unifiedToGbl(unified);
    expect(result.subs).toHaveLength(1);
    expect(result.subs![0].speciesId).toBe('swampert');
    expect(result.subs![0].shadow).toBe(false);
  });

  it('defaults missing fields', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
    };

    const result = unifiedToGbl(unified);
    expect(result.fastMove).toBe('');
    expect(result.chargedMoves).toEqual(['', '']);
    expect(result.best_buddy).toBe(false);
  });
});
