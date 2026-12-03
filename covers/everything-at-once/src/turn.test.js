import { expect, it } from 'vitest';
import * as gesture from './turn.js';
import { createSceneState } from './sceneState.js';

const pointer = (x, y, timeStamp, pointerId = 1) => ({ clientX: x, clientY: y, timeStamp, pointerId });

it('keeps gesture state independent between route instances', () => {
  const a = gesture.createTurn(), b = gesture.createTurn();
  gesture.press(a, pointer(0, 0, 0), 'front');
  gesture.move(a, pointer(240, 0, 100));
  expect(a.yaw).toBe(120);
  expect(b.mode).toBe('idle');
  expect(b.q.equals(gesture.FACES.front)).toBe(true);
  expect(b.target.equals(gesture.FACES.front)).toBe(true);
  expect(gesture.release(a, pointer(240, 0, 200), false, true)).toEqual({ face: 'back' });
});

it('ignores a second pointer and cancels a turn back to its starting face', () => {
  const turn = gesture.createTurn();
  gesture.press(turn, pointer(0, 0, 0), 'back');
  expect(gesture.move(turn, pointer(300, 0, 10, 2))).toBe(false);
  expect(gesture.release(turn, pointer(0, 0, 20, 2), false, false)).toBe(null);
  gesture.move(turn, pointer(300, 0, 100));
  expect(gesture.release(turn, pointer(300, 0, 110), true, false)).toEqual({ face: 'back' });
  expect(turn.id).toBe(-1);
});

it('projects vinyl pulls onto their axis and preserves the previous extraction on cancellation', () => {
  const turn = gesture.createTurn();
  Object.assign(turn, { axisX: 100, axisY: 0, shownOut: 0.1 });
  gesture.press(turn, pointer(0, 0, 0), 'front', 'vinyl');
  gesture.move(turn, pointer(50, 20, 100));
  expect(turn.pull).toBeCloseTo(0.6);
  expect(gesture.release(turn, pointer(50, 20, 110), true, false)).toEqual({ out: false });
  expect(gesture.faceAfter('front', 460)).toBe('back');
  expect(gesture.faceAfter('front', 459)).toBe('front');
});

it('keeps mirror, hero and backdrop uniforms independent between route instances', () => {
  const a = createSceneState(), b = createSceneState();
  a.MIRROR.amount.value = 1;
  a.UP.lucy = 1;
  a.SHOW.lucy.value = 1;
  a.U.star.blur.value = 1;
  a.AUDIO.current.playing = true;
  expect(b.MIRROR.amount.value).toBe(0);
  expect(b.SHOW.lucy.value).toBe(0);
  expect(b.UP.lucy).toBe(0);
  expect(b.U.star.blur.value).toBe(0);
  expect(b.AUDIO.current.playing).toBe(false);
  expect(b.clearFor('javi')).toBe(true);
  expect(a.clearFor('javi')).toBe(false);
});

it('advances a released turn through its coast without touching another instance', () => {
  const turn = gesture.createTurn(), other = gesture.createTurn();
  gesture.press(turn, pointer(0, 0, 0), 'front');
  gesture.move(turn, pointer(80, 0, 100));
  gesture.release(turn, pointer(80, 0, 110), false, false);
  expect(turn.mode).toBe('coast');
  const before = turn.target.clone();
  gesture.coastStep(turn, 0.1);
  expect(turn.target.equals(before)).toBe(false);
  expect(turn.target.length()).toBeCloseTo(1);
  gesture.coastStep(turn, 1);
  expect(turn.mode).toBe('idle');
  expect(other.target.equals(gesture.FACES.front)).toBe(true);
});
