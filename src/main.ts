import './ui/style.css';
import tilesData from './data/tiles.json';
import { createTileDeck, validateTileDefinitions } from './logic/tiles';
import type { TileDefinition, TileInstance } from './types/tile';
import { renderBoard, type BoardViewState } from './ui/boardView';
import { attachBoardInteractions } from './ui/touchInteractions';

const definitions = tilesData as TileDefinition[];
const validation = validateTileDefinitions(definitions);
const allTiles = createTileDeck(definitions);

const state: BoardViewState = {
  players: [
    { name: 'プレイヤー1（親）', hand: allTiles.slice(0, 13), river: [] },
    { name: 'プレイヤー2', hand: allTiles.slice(13, 26), river: [] },
    { name: 'プレイヤー3', hand: allTiles.slice(26, 39), river: [] },
    { name: 'プレイヤー4', hand: allTiles.slice(39, 52), river: [] },
  ],
  currentTurn: 0,
  deckCount: allTiles.length - 53,
  doraTiles: [allTiles[52]],
  warning: validation.warning,
};

let deckCursor = 53;
const app = document.querySelector<HTMLDivElement>('#app');

function updateView(): void {
  if (!app) return;
  renderBoard(app, state, () => {
    if (deckCursor >= allTiles.length) return;
    const drawn: TileInstance = allTiles[deckCursor++];
    state.players[state.currentTurn].hand.push(drawn);
    state.deckCount = allTiles.length - deckCursor;
    updateView();
  });
}

if (app) {
  updateView();
  attachBoardInteractions(app, {
    onRotateTile: (seatIndex, uid) => {
      const tile = state.players[seatIndex]?.hand.find((t) => t.uid === uid);
      if (!tile) return;
      tile.rotation = ((tile.rotation + 90) % 360) as 0 | 90 | 180 | 270;
      updateView();
    },
    onReorderTile: (seatIndex, fromUid, toUid) => {
      const hand = state.players[seatIndex]?.hand;
      if (!hand) return;
      const fromIdx = hand.findIndex((t) => t.uid === fromUid);
      const toIdx = hand.findIndex((t) => t.uid === toUid);
      if (fromIdx === -1 || toIdx === -1) return;
      const [moved] = hand.splice(fromIdx, 1);
      hand.splice(toIdx, 0, moved);
      updateView();
    },
    onDiscardTile: (seatIndex, uid) => {
      const player = state.players[seatIndex];
      if (!player) return;
      const idx = player.hand.findIndex((t) => t.uid === uid);
      if (idx === -1) return;
      const [discarded] = player.hand.splice(idx, 1);
      discarded.rotation = 0;
      player.river.push(discarded);
      state.currentTurn = (state.currentTurn + 1) % state.players.length;
      updateView();
    },
  });
}
