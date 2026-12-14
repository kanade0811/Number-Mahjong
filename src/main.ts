import './ui/style.css';
import tilesData from './data/tiles.json';
import { applyAction, createInitialGameState } from './logic/game';
import { validateTileDefinitions } from './logic/tiles';
import type { TileDefinition } from './types/tile';
import { renderBoard } from './ui/boardView';
import { attachBoardInteractions } from './ui/touchInteractions';

const definitions = tilesData as TileDefinition[];
const validation = validateTileDefinitions(definitions);
let state = createInitialGameState(definitions);

const app = document.querySelector<HTMLDivElement>('#app');

function updateView(): void {
  if (!app) return;
  renderBoard(app, {
    players: state.players,
    currentTurn: state.currentTurn,
    hasDrawn: state.hasDrawn,
    deckCount: state.deck.length,
    doraTiles: state.doraTiles,
    warning: validation.warning,
  });
}

if (app) {
  updateView();
  attachBoardInteractions(app, {
    onRotateTile: (seatIndex, uid) => {
      state = applyAction(state, { type: 'ROTATE_TILE', seatIndex, uid });
      updateView();
    },
    onReorderTile: (seatIndex, fromUid, toUid) => {
      state = applyAction(state, { type: 'REORDER_TILE', seatIndex, fromUid, toUid });
      updateView();
    },
    onDiscardTile: (seatIndex, uid) => {
      state = applyAction(state, { type: 'DISCARD', seatIndex, uid });
      updateView();
    },
  });
}
