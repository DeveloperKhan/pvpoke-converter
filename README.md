# pvpoke-converter

Convert between [Dracoviz](https://dracoviz.com) and [PvPoke](https://pvpoke.com) Pokemon team data formats.

## Install

```bash
npm install pvpoke-converter
```

## PvPoke Universal Format

Each Pokemon is a comma-separated line:

```
species_id-shadowType,fast_move,charge_move_1,charge_move_2,level,atk_iv,def_iv,hp_iv,cp,hp,best_buddy,purified,nickname
```

Example:
```
quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,120,NO,NO,Quaggy
azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15,1500,200,YES,NO,Azu
```

Fields 1-8 are the standard PvPoke format. Fields 9-13 (cp, hp, best_buddy, purified, nickname) are extended fields that preserve Dracoviz-specific data.

## Usage

### Gamemaster & Default IVs

Load the PvPoke gamemaster to get per-pokemon default IVs and enable automatic CP calculation:

```typescript
import { loadGamemaster } from 'pvpoke-converter';

// Fetches live from https://github.com/pvpoke/pvpoke
const gamemaster = await loadGamemaster();
```

### Parse PvPoke CSV to unified format

```typescript
import { parsePvPokeTeam, parsePvPokeLine } from 'pvpoke-converter';

// Without gamemaster — CP parsed from the line if present
const team = parsePvPokeTeam(`
quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,NO,NO
azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15,1500,YES,NO
`);

// With gamemaster — CP auto-calculated from level/IVs when not in the line
const team2 = parsePvPokeTeam(`
quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10
azumarill,BUBBLE,ICE_BEAM,PLAY_ROUGH,45,8,15,15
`, gamemaster);
// team2[0].cp === 1494 (calculated from base stats + level + IVs)
```

### Serialize to PvPoke CSV

```typescript
import { serializePvPokeTeam } from 'pvpoke-converter';

const csv = serializePvPokeTeam(team);
// "quagsire_shadow-shadow,MUD_SHOT,AQUA_TAIL,STONE_EDGE,28.5,4,14,10,1494,NO,NO\n..."

// Without extended fields (standard PvPoke only):
const standardCsv = serializePvPokeTeam(team, { includeExtended: false });

// With gamemaster — auto-fill default IVs per pokemon and calculate CP:
const withDefaults = serializePvPokeTeam(team, {
  gamemaster,
  league: 'great', // 'little' | 'great' | 'ultra' | 'master'
});
```

### Convert Dracoviz session/tournament teams

```typescript
import {
  sessionTeamToPvPoke,
  pvpokeToSessionTeam,
  sessionToUnified,
  unifiedToSession,
} from 'pvpoke-converter';

// Direct: Dracoviz session team → PvPoke CSV string
const pvpokeCsv = sessionTeamToPvPoke(sessionTeam);

// With gamemaster — fills in default IVs and calculates CP
const pvpokeCsvWithIVs = sessionTeamToPvPoke(sessionTeam, {
  gamemaster,
  league: 'great',
});

// Direct: PvPoke CSV string → Dracoviz session team
const sessionTeam = pvpokeToSessionTeam(pvpokeCsv);

// With gamemaster — auto-calculates CP from level/IVs
const sessionTeamWithCP = pvpokeToSessionTeam(pvpokeCsv, gamemaster);

// Via unified intermediate (for custom processing):
const unified = sessionToUnified(sessionPokemon);
const back = unifiedToSession(unified);
```

### Convert Dracoviz GBL teams

```typescript
import {
  gblTeamToPvPoke,
  pvpokeToGblTeam,
  gblToUnified,
  unifiedToGbl,
} from 'pvpoke-converter';

// Direct: GBL team → PvPoke CSV string
const pvpokeCsv = gblTeamToPvPoke(gblTeam);

// Direct: PvPoke CSV string → GBL team
const gblTeam = pvpokeToGblTeam(pvpokeCsv);
```

### CP Calculation

```typescript
import { calculateCP, getCPM, getDefaultIVs, getBaseStats } from 'pvpoke-converter';

// Calculate CP directly
const cp = calculateCP(
  { atk: 152, def: 143, hp: 216 }, // base stats
  28.5,                              // level
  { atk: 4, def: 14, hp: 10 },      // IVs
);
// cp === 1494

// Look up per-pokemon default IVs from gamemaster
const ivs = getDefaultIVs(gamemaster, 'azumarill', false, 'great');
// ivs === [40, 8, 15, 15] — [level, atk, def, hp]

// Get base stats
const stats = getBaseStats(gamemaster, 'azumarill', false);
// stats === { atk: 112, def: 152, hp: 225 }

// Get CP multiplier for a level
const cpm = getCPM(28.5); // 0.7131691091
```

## Types

```typescript
interface UnifiedPokemon {
  speciesId: string;       // Base ID, never contains "_shadow"
  shadow: boolean;
  fastMove?: string;
  chargedMoves?: [string, string];
  level?: number;          // PvPoke only
  attackIv?: number;       // PvPoke only
  defenseIv?: number;      // PvPoke only
  hpIv?: number;           // PvPoke only
  cp?: number;
  hp?: number;             // Dracoviz session only
  bestBuddy?: boolean;
  purified?: boolean;
  sid?: number;            // Dracoviz sprite ID
  nickname?: string;       // Dracoviz session only
  subs?: UnifiedPokemon[]; // GBL only
}

type League = 'little' | 'great' | 'ultra' | 'master';
```

## Shadow Naming

Different formats handle shadow Pokemon differently:

| Format | Convention |
|--------|-----------|
| PvPoke | `quagsire_shadow-shadow` (suffix on ID + `-shadow` type) |
| Dracoviz Session | `speciesName: "quagsire_shadow"` + `shadow: true` |
| Dracoviz GBL | `speciesId: "quagsire"` + `shadow: true` |
| Unified | `speciesId: "quagsire"` + `shadow: true` (normalized) |

The converter handles all conventions automatically.

## License

MIT
