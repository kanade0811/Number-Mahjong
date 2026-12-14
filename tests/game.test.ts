import { describe, expect, it } from 'vitest';
import tilesData from '../src/data/tiles.json';
import {
  applyAction,
  createInitialGameState,
  deserializeGameState,
  serializeGameState,
} from '../src/logic/game';
import type { TileDefinition } from '../src/types/tile';

const defs = tilesData as TileDefinition[];

describe('コアゲームループ（配牌・ツモ・打牌・JSON保存）', () => {
  it('同じシードで同じ配牌・ドラが再現されること', () => {
    const s1 = createInitialGameState(defs, { seed: 42 });
    const s2 = createInitialGameState(defs, { seed: 42 });

    expect(s1.players).toHaveLength(4);
    expect(s1.players[0].hand).toHaveLength(14);
    expect(s1.hasDrawn).toBe(true);
    for (let i = 1; i < 4; i++) {
      expect(s1.players[i].hand).toHaveLength(13);
    }
    for (const p of s1.players) {
      expect(p.river).toHaveLength(0);
    }
    expect(s1.doraTiles).toHaveLength(1);
    expect(s1.deck).toHaveLength(136 - 52 - 1 - 1);
    expect(s1).toEqual(s2);
  });

  it('打牌で手番が次のプレイヤーへ進み自動ツモされること、手番外の打牌は無視されること', () => {
    let state = createInitialGameState(defs, { seed: 100 });

    // 手番外の打牌は無視され、並べ替えはできる
    const p1Uid0 = state.players[1].hand[0].uid;
    const p1Uid1 = state.players[1].hand[1].uid;
    expect(applyAction(state, { type: 'DISCARD', seatIndex: 1, uid: p1Uid0 })).toBe(state);
    state = applyAction(state, {
      type: 'REORDER_TILE',
      seatIndex: 1,
      fromUid: p1Uid0,
      toUid: p1Uid1,
    });
    expect(state.players[1].hand[1].uid).toBe(p1Uid0);

    // 親が牌を回転させてから打牌すると、河では rotation: 0 に戻り、次のプレイヤーが自動ツモする
    const targetUid = state.players[0].hand[0].uid;
    state = applyAction(state, { type: 'ROTATE_TILE', seatIndex: 0, uid: targetUid });
    expect(state.players[0].hand[0].rotation).toBe(90);

    state = applyAction(state, { type: 'DISCARD', seatIndex: 0, uid: targetUid });
    expect(state.players[0].hand).toHaveLength(13);
    expect(state.players[0].river).toHaveLength(1);
    expect(state.players[0].river[0].rotation).toBe(0);
    expect(state.currentTurn).toBe(1);
    expect(state.players[1].hand).toHaveLength(14);
    expect(state.hasDrawn).toBe(true);
  });

  it('山が0枚になると打牌後にゲームが終了すること', () => {
    let state = createInitialGameState(defs, { seed: 7 });
    state.deck = [];

    const uid = state.players[0].hand[0].uid;
    state = applyAction(state, { type: 'DISCARD', seatIndex: 0, uid });
    expect(state.phase).toBe('ended');
  });

  it('GameState を JSON として保存・復元できること', () => {
    const state = createInitialGameState(defs, { seed: 123 });
    const json = serializeGameState(state);
    const restored = deserializeGameState(json);
    expect(restored).toEqual(state);
  });
});
