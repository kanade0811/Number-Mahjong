import type { TileInstance } from './tile';

export type GamePhase = 'playing' | 'ended';

export interface PlayerState {
  id: number;
  name: string;
  hand: TileInstance[];
  river: TileInstance[];
}

/**
 * 1つの JSON として保存・復元できるゲーム全体状態
 */
export interface GameState {
  players: PlayerState[];
  deck: TileInstance[];
  doraTiles: TileInstance[];
  currentTurn: number;
  hasDrawn: boolean;
  phase: GamePhase;
}

export type GameAction =
  | { type: 'DRAW'; seatIndex: number }
  | { type: 'DISCARD'; seatIndex: number; uid: string }
  | { type: 'ROTATE_TILE'; seatIndex: number; uid: string }
  | { type: 'REORDER_TILE'; seatIndex: number; fromUid: string; toUid: string };
