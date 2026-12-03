import { useCallback, useEffect, useRef } from 'react';
import { createTurn, move, press, release, resetTurn } from './turn.js';

export default function useTurn({ stage, face, reduced, unlock, onVinylTap, setRecordOut, setFace }) {
  const ref = useRef(null);
  if (ref.current === null) ref.current = createTurn();
  const flickedAt = useRef(0);
  const recentlyDragged = useCallback(() => Date.now() - flickedAt.current < 300, []);
  const pointAt = useCallback((id) => {
    document.body.style.cursor = id && ref.current.mode === 'idle' ? 'pointer' : '';
  }, []);

  const bindZone = useCallback((element, key, count) => {
    if (!element) return;
    while (element.points.numberOfItems < count) element.points.appendItem(element.ownerSVGElement.createSVGPoint());
    ref.current[key] = element.points;
    return () => { ref.current[key] = null; };
  }, []);
  const bindHull = useCallback((element) => bindZone(element, 'hull', 8), [bindZone]);
  const bindVinyl = useCallback((element) => bindZone(element, 'vinylZone', 4), [bindZone]);
  const bindFore = useCallback((element) => {
    ref.current.fore = element;
    return () => { ref.current.fore = null; };
  }, []);
  const setHint = useCallback((value) => { ref.current.hint = value; }, []);
  const setPeek = useCallback((value) => { ref.current.peek = value; }, []);

  useEffect(() => {
    resetTurn(ref.current);
    return () => {
      resetTurn(ref.current);
      document.body.style.cursor = '';
    };
  }, []);

  const endTurn = (event, cancel) => {
    const result = release(ref.current, event, cancel, reduced);
    if (!result) return;
    if ('tap' in result) {
      if (result.tap === 'vinyl') onVinylTap(true);
      return;
    }
    flickedAt.current = Date.now();
    if ('out' in result) setRecordOut(result.out);
    else setFace(result.face);
  };
  const onPointerDown = (event) => {
    stage.current?.focus({ preventScroll: true });
    const turn = ref.current;
    const zone = event.target.dataset?.hit;
    if (!zone || turn.id !== -1 || event.button !== 0) return;
    if (zone === 'vinyl') unlock(); // unlock on the press, while the browser grants activation
    press(turn, event, face, zone);
    event.target.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (event.pointerType === 'mouse' && event.buttons === 0 && event.pointerId === ref.current.id) return endTurn(event, true);
    if (move(ref.current, event)) pointAt(null);
  };

  return { turn: ref, bindHull, bindVinyl, bindFore, setHint, setPeek, recentlyDragged, pointAt, onPointerDown, onPointerMove, endTurn };
}
