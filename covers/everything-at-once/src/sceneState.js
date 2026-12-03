import { Vector4 } from 'three/webgpu';
import { uniform } from 'three/tsl';
import { createHeroState, HEROES } from './heroes.js';
import { createMaterialState } from './materials.js';

export function createSceneState(audioRef) {
  const names = ['star', ...Object.keys(HEROES)];
  const layers = (blur) => Object.fromEntries(names.map((name) => [name, {
    shift: uniform(0), blur: uniform(blur), clip: uniform(new Vector4(0, 0, 1, 1)), lift: uniform(0),
  }]));
  return {
    ...createHeroState(),
    AUDIO: audioRef ?? { current: { playing: false, clock: null } },
    ...createMaterialState(),
    U: layers(0),
    GHOST: layers(1),
    VEIL: uniform(1),
    recordDrives: false,
  };
}
