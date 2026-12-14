import type { GameAction, GameState } from '../types/game';
import type { TileDefinition, TileInstance } from '../types/tile';
import { createTileDeck } from './tiles';

const DEFAULT_PLAYER_NAMES = [
  'プレイヤー1（親）',
  'プレイヤー2',
  'プレイヤー3',
  'プレイヤー4',
];

const HAND_SIZE = 13;

/**
 * テストで再現可能な乱数生成器（seed 指定時は線形合同法を使用）
 */
export function createRng(seed?: number): () => number {
  if (seed === undefined) {
    return Math.random;
  }
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Fisher-Yates 法で牌をシャッフルする（元の配列は変更しない）
 */
export function shuffleTiles(
  tiles: readonly TileInstance[],
  rng: () => number = Math.random
): TileInstance[] {
  const copy = tiles.map((t) => ({ ...t }));
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 初期ゲーム状態を生成する（各13枚配牌＋ドラ表示牌1枚めくり）
 */
export function createInitialGameState(
  definitions: readonly TileDefinition[],
  options?: { seed?: number; playerNames?: string[] }
): GameState {
  const rng = createRng(options?.seed);
  const shuffled = shuffleTiles(createTileDeck(definitions), rng);
  const names = options?.playerNames ?? DEFAULT_PLAYER_NAMES;

  const players = names.slice(0, 4).map((name, idx) => ({
    id: idx,
    name,
    hand: shuffled.slice(idx * HAND_SIZE, (idx + 1) * HAND_SIZE),
    river: [],
  }));

  const doraTiles = [shuffled[HAND_SIZE * 4]];
  const deck = shuffled.slice(HAND_SIZE * 4 + 1);

  const initial: GameState = {
    players,
    deck,
    doraTiles,
    currentTurn: 0,
    hasDrawn: false,
    phase: 'playing',
  };

  // 親（プレイヤー1）の最初の手番を自動でツモる
  return applyAction(initial, { type: 'DRAW', seatIndex: 0 });
}

function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

/**
 * Action を適用して次の GameState を返す（純粋関数）
 */
export function applyAction(state: GameState, action: GameAction): GameState {
  if (state.phase === 'ended') {
    return state;
  }

  const next = cloneState(state);
  const player = next.players[action.seatIndex];
  if (!player) {
    return state;
  }

  switch (action.type) {
    case 'DRAW': {
      if (action.seatIndex !== next.currentTurn || next.hasDrawn) {
        return state;
      }
      if (next.deck.length === 0) {
        next.phase = 'ended';
        return next;
      }
      const drawn = next.deck.shift()!;
      player.hand.push(drawn);
      next.hasDrawn = true;
      return next;
    }

    case 'DISCARD': {
      if (action.seatIndex !== next.currentTurn || !next.hasDrawn) {
        return state;
      }
      const idx = player.hand.findIndex((t) => t.uid === action.uid);
      if (idx === -1) {
        return state;
      }
      const [discarded] = player.hand.splice(idx, 1);
      discarded.rotation = 0;
      player.river.push(discarded);
      next.hasDrawn = false;
      next.currentTurn = (next.currentTurn + 1) % next.players.length;
      if (next.deck.length === 0) {
        next.phase = 'ended';
        return next;
      }
      // 次のプレイヤーの手番開始時に自動でツモる
      const nextPlayer = next.players[next.currentTurn];
      const drawn = next.deck.shift()!;
      nextPlayer.hand.push(drawn);
      next.hasDrawn = true;
      return next;
    }

    case 'ROTATE_TILE': {
      const tile = player.hand.find((t) => t.uid === action.uid);
      if (!tile) {
        return state;
      }
      tile.rotation = ((tile.rotation + 90) % 360) as 0 | 90 | 180 | 270;
      return next;
    }

    case 'REORDER_TILE': {
      const fromIdx = player.hand.findIndex((t) => t.uid === action.fromUid);
      const toIdx = player.hand.findIndex((t) => t.uid === action.toUid);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) {
        return state;
      }
      const [moved] = player.hand.splice(fromIdx, 1);
      player.hand.splice(toIdx, 0, moved);
      return next;
    }
  }
}

export function serializeGameState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeGameState(json: string): GameState {
  return JSON.parse(json) as GameState;
}
