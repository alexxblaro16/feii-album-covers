import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVoice } from '../src/voice.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Off the Wall voice', () => {
  it('plays the author’s own recordings for the shouts and nothing for unknown names', () => {
    const instances = [];
    class MockAudio extends EventTarget {
      constructor(src) {
        super();
        this.src = src;
        this.play = vi.fn().mockResolvedValue(undefined);
        this.pause = vi.fn();
        this.removeAttribute = vi.fn();
        this.load = vi.fn();
        instances.push(this);
      }
    }
    vi.stubGlobal('Audio', MockAudio);
    const voice = createVoice();
    for (const name of ['hee', 'ow', 'hoo', 'snap', 'whoo']) voice.play(name);
    // Solo los tres gritos grabados por el autor; «snap» y «whoo» ya no existen.
    expect(instances.map((a) => a.src.split('/').pop())).toEqual(['jiji.mp3', 'au.mp3', 'hoo.mp3']);
    expect(instances.every((a) => a.src.includes('voz-alejandro'))).toBe(true);
    voice.dispose();
    expect(instances.every((a) => a.pause.mock.calls.length === 1)).toBe(true);
    voice.play('ow');
    expect(instances).toHaveLength(3);
  });

  it('plays the squeak through Web Audio without throwing', () => {
    const voice = createVoice();
    expect(() => voice.play('squeak')).not.toThrow();
    voice.dispose();
  });
});
