import './ui/style.css';
import tilesData from './data/tiles.json';
import { createTileDeck, validateTileDefinitions } from './logic/tiles';
import type { TileDefinition } from './types/tile';

const definitions = tilesData as TileDefinition[];
const validation = validateTileDefinitions(definitions);
const deck = createTileDeck(definitions);

const seats = [
  { id: 'bottom', name: 'プレイヤー1（親）' },
  { id: 'right', name: 'プレイヤー2' },
  { id: 'top', name: 'プレイヤー3' },
  { id: 'left', name: 'プレイヤー4' },
];

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  const warningHtml = validation.warning
    ? `<div class="warning-banner">${validation.warning}</div>`
    : '';

  const seatsHtml = seats
    .map((seat, idx) => {
      const sampleHand = deck.slice(idx * 13, idx * 13 + 13);
      const tilesHtml = sampleHand
        .map((t) => `<div class="tile">${t.label}</div>`)
        .join('');

      return `
        <section class="seat seat-${seat.id}">
          <div class="seat-header">
            <strong>${seat.name}</strong>
            <div class="seat-actions">
              <button class="btn">ポン</button>
              <button class="btn">チー</button>
              <button class="btn">カン</button>
              <button class="btn">リーチ</button>
              <button class="btn btn-accent">上がり</button>
            </div>
          </div>
          <div class="hand">${tilesHtml}</div>
        </section>
      `;
    })
    .join('');

  const doraTile = deck[52];

  app.innerHTML = `
    ${warningHtml}
    <main class="board">
      ${seatsHtml}
      <section class="center-table">
        <div class="center-info">
          <span>山（総牌数）: <strong>${deck.length}</strong> 枚</span>
          <div class="dora-box">
            <span>ドラ表示:</span>
            <div class="tile">${doraTile ? doraTile.label : '?'}</div>
          </div>
        </div>
        <p style="font-size: 12px; opacity: 0.8;">
          ※ 仮画面（レイアウト確認用プロトタイプ）
        </p>
      </section>
    </main>
  `;
}
