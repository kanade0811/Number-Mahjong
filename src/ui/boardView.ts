import type { TileInstance } from '../types/tile';

export interface PlayerViewData {
  name: string;
  hand: TileInstance[];
  river: TileInstance[];
}

export interface BoardViewState {
  players: PlayerViewData[];
  currentTurn: number;
  hasDrawn: boolean;
  deckCount: number;
  doraTiles: TileInstance[];
  warning: string | null;
}

const SEAT_POSITIONS = ['bottom', 'right', 'top', 'left'] as const;

export function renderBoard(container: HTMLElement, state: BoardViewState): void {
  const warningHtml = state.warning
    ? `<div class="warning-banner">${state.warning}</div>`
    : '';

  const seatsHtml = state.players
    .map((player, idx) => {
      const pos = SEAT_POSITIONS[idx];
      const isTurn = idx === state.currentTurn;
      const handHtml = player.hand
        .map((t, tileIdx) => {
          const isHorizontal = t.rotation === 90 || t.rotation === 270;
          const isDrawn = isTurn && state.hasDrawn && tileIdx === player.hand.length - 1;
          return `<div class="tile ${isHorizontal ? 'is-horizontal' : ''} ${isDrawn ? 'is-drawn' : ''}" data-seat="${idx}" data-uid="${t.uid}">
              <span class="tile-label" style="transform: rotate(${t.rotation}deg)">${t.label}</span>
            </div>`;
        })
        .join('');

      const riverHtml = player.river
        .map((t) => {
          const isHorizontal = t.rotation === 90 || t.rotation === 270;
          return `<div class="tile tile-river ${isHorizontal ? 'is-horizontal' : ''}">
              <span class="tile-label" style="transform: rotate(${t.rotation}deg)">${t.label}</span>
            </div>`;
        })
        .join('');

      return `
        <section class="seat seat-${pos} ${isTurn ? 'is-turn' : ''}" data-seat="${idx}">
          <div class="river" data-seat="${idx}">
            ${riverHtml || '<span class="river-placeholder">河（ここにドラッグで打牌）</span>'}
          </div>
          <div class="seat-header">
            <strong>${player.name}</strong>
            ${isTurn ? '<span class="turn-badge">手番</span>' : ''}
            <div class="seat-actions">
              <button class="btn" type="button">ポン</button>
              <button class="btn" type="button">チー</button>
              <button class="btn" type="button">カン</button>
              <button class="btn" type="button">リーチ</button>
              <button class="btn btn-accent" type="button">上がり</button>
            </div>
          </div>
          <div class="hand" data-seat="${idx}">${handHtml}</div>
        </section>
      `;
    })
    .join('');

  const doraHtml = state.doraTiles
    .map(
      (t) =>
        `<div class="tile"><span class="tile-label" style="transform: rotate(${t.rotation}deg)">${t.label}</span></div>`
    )
    .join('');

  container.innerHTML = `
    ${warningHtml}
    <div class="board-viewport" id="board-viewport">
      <main class="board" id="board">
        ${seatsHtml}
        <section class="center-table">
          <div class="center-info">
            <span>山: <strong>${state.deckCount}</strong> 枚</span>
          </div>
          <div class="dora-box">
            <span>ドラ表示:</span>
            ${doraHtml}
          </div>
          <div class="center-hint">
            短タップ: 90°回転 ／ 長押し＋ドラッグ: 並べ替え・河へ打牌 ／ ピンチ: 拡大縮小
          </div>
        </section>
      </main>
    </div>
  `;
}
