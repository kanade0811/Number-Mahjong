export interface TouchHandlers {
  onRotateTile: (seatIndex: number, uid: string) => void;
  onReorderTile: (seatIndex: number, fromUid: string, toUid: string) => void;
  onDiscardTile: (seatIndex: number, uid: string) => void;
}

const LONG_PRESS_MS = 120;
const MOVE_THRESHOLD_PX = 8;
const MIN_SCALE = 0.6;
const MAX_SCALE = 2.0;

/**
 * タッチ操作（短タップ回転・長押しドラッグ＆ドロップ・ピンチ拡大縮小）を初期化する
 */
export function attachBoardInteractions(
  container: HTMLElement,
  handlers: TouchHandlers
): void {
  let scale = 1;
  const activePointers = new Map<number, { x: number; y: number }>();
  let initialPinchDist: number | null = null;
  let initialPinchScale = 1;

  let pressTimer: number | null = null;
  let dragging: {
    seatIndex: number;
    uid: string;
    startX: number;
    startY: number;
    isLongPressed: boolean;
    ghost: HTMLElement | null;
  } | null = null;

  const clearPressTimer = () => {
    if (pressTimer !== null) {
      window.clearTimeout(pressTimer);
      pressTimer = null;
    }
  };

  const cleanupDrag = () => {
    clearPressTimer();
    if (dragging?.ghost) {
      dragging.ghost.remove();
    }
    dragging = null;
  };

  const getPinchDistance = (): number | null => {
    if (activePointers.size !== 2) return null;
    const pts = Array.from(activePointers.values());
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.hypot(dx, dy);
  };

  const applyScale = (nextScale: number) => {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
    const board = container.querySelector<HTMLElement>('#board');
    if (board) {
      board.style.transform = `scale(${scale})`;
    }
  };

  container.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      cleanupDrag();
      initialPinchDist = getPinchDistance();
      initialPinchScale = scale;
      return;
    }

    const tileEl = (e.target as HTMLElement).closest<HTMLElement>('.tile[data-uid]');
    if (!tileEl) return;

    const seatIndex = Number(tileEl.dataset.seat);
    const uid = tileEl.dataset.uid;
    if (Number.isNaN(seatIndex) || !uid) return;

    dragging = {
      seatIndex,
      uid,
      startX: e.clientX,
      startY: e.clientY,
      isLongPressed: false,
      ghost: null,
    };

    pressTimer = window.setTimeout(() => {
      if (!dragging) return;
      dragging.isLongPressed = true;
      const ghost = tileEl.cloneNode(true) as HTMLElement;
      const seatRotations = [0, -90, 180, 90];
      const seatDeg = seatRotations[seatIndex] ?? 0;
      ghost.classList.add('drag-ghost');
      ghost.style.transform = `translate(-50%, -50%) rotate(${seatDeg}deg) scale(1.15)`;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      document.body.appendChild(ghost);
      dragging.ghost = ghost;
    }, LONG_PRESS_MS);
  });

  container.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointers.size === 2 && initialPinchDist) {
      const dist = getPinchDistance();
      if (dist) {
        applyScale(initialPinchScale * (dist / initialPinchDist));
      }
      return;
    }

    if (!dragging) return;

    const moved = Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY);
    if (!dragging.isLongPressed && moved > MOVE_THRESHOLD_PX) {
      clearPressTimer();
      dragging = null;
      return;
    }

    if (dragging.isLongPressed && dragging.ghost) {
      dragging.ghost.style.left = `${e.clientX}px`;
      dragging.ghost.style.top = `${e.clientY}px`;
    }
  });

  const handlePointerEnd = (e: PointerEvent) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      initialPinchDist = null;
    }

    if (!dragging) return;

    const current = dragging;
    if (current.ghost) {
      current.ghost.style.display = 'none';
    }
    const dropTarget = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;

    if (!current.isLongPressed) {
      cleanupDrag();
      handlers.onRotateTile(current.seatIndex, current.uid);
      return;
    }

    if (dropTarget) {
      const riverEl = dropTarget.closest<HTMLElement>(`.river[data-seat="${current.seatIndex}"]`);
      if (riverEl) {
        cleanupDrag();
        handlers.onDiscardTile(current.seatIndex, current.uid);
        return;
      }

      const targetTile = dropTarget.closest<HTMLElement>(
        `.tile[data-seat="${current.seatIndex}"][data-uid]`
      );
      const toUid = targetTile?.dataset.uid;
      if (toUid && toUid !== current.uid) {
        cleanupDrag();
        handlers.onReorderTile(current.seatIndex, current.uid, toUid);
        return;
      }
    }

    cleanupDrag();
  };

  container.addEventListener('pointerup', handlePointerEnd);
  container.addEventListener('pointercancel', handlePointerEnd);

  // PCブラウザでの動作確認用に Ctrl + ホイールでも拡大縮小できるようにする
  container.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      applyScale(scale + delta);
    },
    { passive: false }
  );
}
