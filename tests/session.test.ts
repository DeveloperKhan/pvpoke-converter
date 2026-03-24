import { describe, it, expect } from 'vitest';
import { sessionToUnified, unifiedToSession } from '../src/dracoviz/session';
import type { DracovizSessionPokemon, UnifiedPokemon } from '../src/types';
import type { PokemonData } from '../src/gamemaster';

describe('sessionToUnified', () => {
  it('converts shadow pokemon (speciesName has _shadow suffix)', () => {
    const session: DracovizSessionPokemon = {
      sid: 1234,
      speciesName: 'quagsire_shadow',
      cp: 1494,
      hp: 120,
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      fastMove: 'MUD_SHOT',
      best_buddy: false,
      shadow: true,
      purified: false,
      nickname: 'Quag',
    };

    const result = sessionToUnified(session);
    expect(result.speciesId).toBe('quagsire');
    expect(result.shadow).toBe(true);
    expect(result.fastMove).toBe('MUD_SHOT');
    expect(result.chargedMoves).toEqual(['AQUA_TAIL', 'STONE_EDGE']);
    expect(result.cp).toBe(1494);
    expect(result.hp).toBe(120);
    expect(result.bestBuddy).toBe(false);
    expect(result.purified).toBe(false);
    expect(result.sid).toBe(1234);
    expect(result.nickname).toBe('Quag');
  });

  it('converts non-shadow pokemon', () => {
    const session: DracovizSessionPokemon = {
      speciesName: 'azumarill',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      fastMove: 'BUBBLE',
      best_buddy: true,
      shadow: false,
      purified: false,
    };

    const result = sessionToUnified(session);
    expect(result.speciesId).toBe('azumarill');
    expect(result.shadow).toBe(false);
    expect(result.bestBuddy).toBe(true);
  });

  it('handles shadow pokemon without _shadow suffix in speciesName', () => {
    const session: DracovizSessionPokemon = {
      speciesName: 'quagsire',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      fastMove: 'MUD_SHOT',
      best_buddy: false,
      shadow: true,
      purified: false,
    };

    const result = sessionToUnified(session);
    expect(result.speciesId).toBe('quagsire');
    expect(result.shadow).toBe(true);
  });
});

describe('unifiedToSession', () => {
  it('converts shadow pokemon back with _shadow suffix', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
      cp: 1494,
      hp: 120,
      bestBuddy: false,
      purified: false,
      sid: 1234,
      nickname: 'Quag',
    };

    const result = unifiedToSession(unified);
    expect(result.speciesName).toBe('quagsire_shadow');
    expect(result.shadow).toBe(true);
    expect(result.fastMove).toBe('MUD_SHOT');
    expect(result.chargedMoves).toEqual(['AQUA_TAIL', 'STONE_EDGE']);
    expect(result.cp).toBe(1494);
    expect(result.hp).toBe(120);
    expect(result.best_buddy).toBe(false);
    expect(result.purified).toBe(false);
    expect(result.sid).toBe(1234);
    expect(result.nickname).toBe('Quag');
  });

  it('converts non-shadow pokemon without suffix', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
      fastMove: 'BUBBLE',
      chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
      bestBuddy: true,
      purified: false,
    };

    const result = unifiedToSession(unified);
    expect(result.speciesName).toBe('azumarill');
    expect(result.shadow).toBe(false);
    expect(result.best_buddy).toBe(true);
  });

  it('defaults missing fields', () => {
    const unified: UnifiedPokemon = {
      speciesId: 'azumarill',
      shadow: false,
    };

    const result = unifiedToSession(unified);
    expect(result.fastMove).toBe('');
    expect(result.chargedMoves).toEqual(['', '']);
    expect(result.best_buddy).toBe(false);
    expect(result.purified).toBe(false);
  });

  it('looks up sid from pokemonData when not on unified', () => {
    const pokemonData: PokemonData = {
      quagsire: 6240,
      quagsire_shadow: 6240,
    };
    const unified: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: true,
      fastMove: 'MUD_SHOT',
      chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
    };

    const result = unifiedToSession(unified, pokemonData);
    expect(result.sid).toBe(6240);
  });

  it('preserves existing sid over pokemonData lookup', () => {
    const pokemonData: PokemonData = {
      quagsire: 6240,
    };
    const unified: UnifiedPokemon = {
      speciesId: 'quagsire',
      shadow: false,
      sid: 9999,
    };

    const result = unifiedToSession(unified, pokemonData);
    expect(result.sid).toBe(9999);
  });
});
