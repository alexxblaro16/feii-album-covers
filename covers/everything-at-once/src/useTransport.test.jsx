import { StrictMode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import useTransport from './useTransport.js';

const engines = vi.hoisted(() => []);
vi.mock('./audio.js', () => ({ createTransport: (notify) => {
  const engine = { notify, clock: vi.fn(), close: vi.fn(), unlock: vi.fn(), setOn: vi.fn(), setSong: vi.fn() };
  engines.push(engine);
  return engine;
} }));
afterEach(() => { cleanup(); engines.length = 0; });
it('creates an independent transport per route, synchronizes props, and closes on unmount', () => {
  const a = renderHook(({ out, song }) => useTransport({ out, song }), { initialProps: { out: false, song: null } });
  const b = renderHook(() => useTransport({ out: false, song: null }));
  const [one, two] = engines;
  const first = a.result.current.audioRef.current, second = b.result.current.audioRef.current;
  act(() => one.notify({ state: 'playing', song: 'Song' }));
  expect(first.playing).toBe(true);
  expect(second.playing).toBe(false);
  expect(b.result.current.sound.state).toBe('off');
  a.rerender({ out: true, song: 'Song' });
  expect(one.setOn).toHaveBeenLastCalledWith(true);
  expect(one.setSong).toHaveBeenLastCalledWith('Song');
  a.result.current.unlock();
  expect(one.unlock).toHaveBeenCalledOnce();
  a.unmount();
  expect(one.close).toHaveBeenCalledOnce();
  expect(two.close).not.toHaveBeenCalled();
  expect(first.clock).toBe(null);
  expect(first.playing).toBe(false);
});
it('recreates its transport after StrictMode cleanup rather than reusing a closed engine', () => {
  const view = renderHook(() => useTransport({ out: false, song: null }), { wrapper: StrictMode });
  expect(engines).toHaveLength(2);
  expect(engines[0].close).toHaveBeenCalledOnce();
  expect(view.result.current.transport.current).toBe(engines[1]);
  view.unmount();
  expect(engines[1].close).toHaveBeenCalledOnce();
});
