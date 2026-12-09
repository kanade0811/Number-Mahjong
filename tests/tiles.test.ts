import { describe, expect, it } from 'vitest';
import tilesData from '../src/data/tiles.json';
import {
  EXPECTED_TOTAL_TILES,
  createTileDeck,
  validateTileDefinitions,
} from '../src/logic/tiles';
import type { TileDefinition } from '../src/types/tile';

describe('tiles.json と牌生成ロジック', () => {
  it('初期 tiles.json の合計枚数が 136 枚であること', () => {
    const result = validateTileDefinitions(tilesData as TileDefinition[]);
    expect(result.valid).toBe(true);
    expect(result.total).toBe(EXPECTED_TOTAL_TILES);
    expect(result.warning).toBeNull();
  });

  it('合計が 136 枚でない場合は警告を返すこと', () => {
    const broken: TileDefinition[] = [{ id: 'num_0', label: '0', copies: 10 }];
    const result = validateTileDefinitions(broken);
    expect(result.valid).toBe(false);
    expect(result.total).toBe(10);
    expect(result.warning).toContain('136');
  });

  it('createTileDeck が 136 枚のユニークな牌を生成すること', () => {
    const deck = createTileDeck(tilesData as TileDefinition[]);
    expect(deck).toHaveLength(136);
    const uids = new Set(deck.map((t) => t.uid));
    expect(uids.size).toBe(136);
  });
});
