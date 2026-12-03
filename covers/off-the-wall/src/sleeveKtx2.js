// Funda propia de Off the Wall (task3): un PNG de arte propio
// (../public/sleeve.png, hecho con ../tools/make-sleeve.mjs) y sus dos
// versiones KTX2, codificadas con `npm run encode -- off-the-wall`.
// La ruta carga la UASTC; `?sleeve=png|etc1s|uastc` cambia de modo para medir.

import { useLoader, useThree } from '@react-three/fiber';
import { SRGBColorSpace, TextureLoader } from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { TRANSCODER_PATH } from '../../../src/lib/ktx2.js';

export { SLEEVE_PROBE } from './sleeveProbe.js';

/** Modo por defecto: el elegido en docs/ktx2-note.md. */
export const DEFAULT_SLEEVE_MODE = 'uastc';

export const SLEEVE_URLS = {
  png: new URL('../public/sleeve.png', import.meta.url).href,
  etc1s: new URL('../public/sleeve-etc1s.ktx2', import.meta.url).href,
  uastc: new URL('../public/sleeve-uastc.ktx2', import.meta.url).href,
};

/**
 * Lee el modo de la dirección (`?sleeve=…`). Cualquier otro valor da el modo
 * por defecto.
 *
 * @param {string} search `location.search`
 * @returns {'png' | 'etc1s' | 'uastc'}
 */
export function sleeveModeFrom(search) {
  const mode = new URLSearchParams(search).get('sleeve');
  return mode === 'png' || mode === 'etc1s' || mode === 'uastc' ? mode : DEFAULT_SLEEVE_MODE;
}

/** Cargador de PNG que etiqueta la imagen como sRGB (el KTX2 ya lo trae en el fichero). */
class SrgbTextureLoader extends TextureLoader {
  load(url, onLoad, onProgress, onError) {
    return super.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}

/**
 * Carga la funda en el modo pedido con un solo `useLoader`, siempre en el mismo
 * orden. Para KTX2 hace lo mismo que `useKTX2Texture` de src/lib/ktx2.js (la
 * misma clase de cargador y el transcodificador compartido de TRANSCODER_PATH);
 * para el PNG, el cargador de arriba.
 *
 * @param {'png' | 'etc1s' | 'uastc'} mode
 */
export function useOwnSleeve(mode) {
  const gl = useThree((state) => state.gl);
  const packed = mode !== 'png';
  return useLoader(packed ? KTX2Loader : SrgbTextureLoader, SLEEVE_URLS[mode], (loader) => {
    if (!packed) return;
    loader.setTranscoderPath(TRANSCODER_PATH);
    loader.detectSupport(gl);
  });
}
