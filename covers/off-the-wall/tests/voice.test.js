import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVoice } from '../src/voice.js';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Off the Wall voice', () => {
  it('falls back to the synth squeak when sample recordings are absent (D8 strip)', () => {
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
    for (const name of ['hee', 'ow', 'whoo', 'hoo', 'snap', 'hee']) voice.play(name);
    // No mp3 URLs left — play() must not construct Audio for missing samples.
    expect(instances).toHaveLength(0);
    voice.dispose();
    voice.play('ow');
    expect(instances).toHaveLength(0);
  });

  it('plays the squeak through Web Audio without throwing', () => {
    const voice = createVoice();
    expect(() => voice.play('squeak')).not.toThrow();
    voice.dispose();
  });
});
