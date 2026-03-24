import { describe, it, expect } from 'vitest';
import {
  sessionTeamToPvPoke,
  pvpokeToSessionTeam,
  gblTeamToPvPoke,
  pvpokeToGblTeam,
} from '../src/converters';
import type { DracovizSessionPokemon, DracovizGblPokemon } from '../src/types';

describe('sessionTeamToPvPoke', () => {
  it('converts a session team to PvPoke CSV', () => {
    const team: DracovizSessionPokemon[] = [
      {
        speciesName: 'quagsire_shadow',
        chargedMoves: ['AQUA_TAIL', 'STONE_EDGE'],
        fastMove: 'MUD_SHOT',
        best_buddy: false,
        shadow: true,
        purified: false,
        cp: 1494,
        hp: 120,
      },
    ];

    const result = sessionTeamToPvPoke(team);
    expect(result).toBe('quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,,,,,1494,120,NO,NO,');
  });
});

describe('pvpokeToSessionTeam', () => {
  it('converts PvPoke CSV to session team', () => {
    const csv = 'quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,';
    const result = pvpokeToSessionTeam(csv);

    expect(result).toHaveLength(1);
    expect(result[0].speciesName).toBe('quagsire_shadow');
    expect(result[0].shadow).toBe(true);
    expect(result[0].fastMove).toBe('MUD_SHOT');
    expect(result[0].chargedMoves).toEqual(['AQUA_TAIL', 'STONE_EDGE']);
    expect(result[0].cp).toBe(1494);
    expect(result[0].hp).toBe(120);
    expect(result[0].best_buddy).toBe(false);
    expect(result[0].purified).toBe(false);
  });
});

describe('gblTeamToPvPoke', () => {
  it('converts a GBL team to PvPoke CSV', () => {
    const team: DracovizGblPokemon[] = [
      {
        speciesId: 'azumarill',
        chargedMoves: ['ICE_BEAM', 'PLAY_ROUGH'],
        fastMove: 'BUBBLE',
        best_buddy: true,
        shadow: false,
      },
    ];

    const result = gblTeamToPvPoke(team);
    expect(result).toBe('azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,,,,,,,YES,,');
  });
});

describe('pvpokeToGblTeam', () => {
  it('converts PvPoke CSV to GBL team', () => {
    const csv = 'azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15';
    const result = pvpokeToGblTeam(csv);

    expect(result).toHaveLength(1);
    expect(result[0].speciesId).toBe('azumarill');
    expect(result[0].shadow).toBe(false);
    expect(result[0].fastMove).toBe('BUBBLE');
    expect(result[0].chargedMoves).toEqual(['ICE_BEAM', 'PLAY_ROUGH']);
  });
});
