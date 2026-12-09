import type { TileDefinition, TileInstance } from '../types/tile';

export const EXPECTED_TOTAL_TILES = 136;

export interface TileValidationResult {
  valid: boolean;
  total: number;
  warning: string | null;
}

/**
 * 牌定義の合計枚数が 136 枚かを検証する
 */
export function validateTileDefinitions(
  definitions: readonly TileDefinition[]
): TileValidationResult {
  const total = definitions.reduce((sum, def) => sum + def.copies, 0);
  if (total !== EXPECTED_TOTAL_TILES) {
    return {
      valid: false,
      total,
      warning: `牌の総数が ${total} 枚です（規定は ${EXPECTED_TOTAL_TILES} 枚）。tiles.json を確認してください。`,
    };
  }
  return { valid: true, total, warning: null };
}

/**
 * 牌定義から山用の牌インスタンス一覧（136枚）を生成する
 */
export function createTileDeck(definitions: readonly TileDefinition[]): TileInstance[] {
  const deck: TileInstance[] = [];
  for (const def of definitions) {
    for (let i = 0; i < def.copies; i++) {
      deck.push({
        uid: `${def.id}_${i}`,
        defId: def.id,
        label: def.label,
        rotation: 0,
      });
    }
  }
  return deck;
}
