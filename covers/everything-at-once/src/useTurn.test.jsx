import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import useTurn from './useTurn.js';

afterEach(cleanup);
it('owns gesture refs per mounted route and reports turns through the route callback', () => {
  const options = () => ({ stage: { current: { focus() {} } }, face: 'front', reduced: true,
    unlock: vi.fn(), onVinylTap: vi.fn(), setRecordOut: vi.fn(), setFace: vi.fn() });
  const first = options(), second = options();
  const a = renderHook(() => useTurn(first));
  const b = renderHook(() => useTurn(second));
  const target = { dataset: { hit: 'sleeve' }, setPointerCapture: vi.fn() };
  const event = { target, button: 0, pointerId: 1, pointerType: 'mouse', buttons: 1, clientX: 0, clientY: 0, timeStamp: 0 };
  act(() => {
    a.result.current.onPointerDown(event);
    a.result.current.onPointerMove({ ...event, clientX: 240, timeStamp: 100 });
    a.result.current.endTurn({ ...event, timeStamp: 200 }, false);
  });
  expect(first.setFace).toHaveBeenCalledWith('back');
  expect(second.setFace).not.toHaveBeenCalled();
  expect(b.result.current.turn.current.yaw).toBe(0);
  expect(a.result.current.turn.current).not.toBe(b.result.current.turn.current);
  expect(a.result.current.recentlyDragged()).toBe(true);
  const old = a.result.current.turn.current;
  a.unmount();
  expect(old.mode).toBe('idle');
  expect(old.id).toBe(-1);
});
