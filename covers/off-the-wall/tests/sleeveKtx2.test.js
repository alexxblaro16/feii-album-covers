import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SLEEVE_MODE, SLEEVE_URLS, sleeveModeFrom } from '../src/sleeveKtx2.js';
import { SLEEVE_PROBE } from '../src/sleeveProbe.js';

// Ruta en disco de este fichero (decodificada: la carpeta puede llevar «Ñ»).
const HERE = dirname(fileURLToPath(import.meta.url));
const file = (name) => join(HERE, '..', 'public', name);

describe('Off the Wall own sleeve (task3)', () => {
  it('reads the mode from the address and falls back to the chosen one', () => {
    expect(DEFAULT_SLEEVE_MODE).toBe('uastc');
    expect(sleeveModeFrom('')).toBe('uastc');
    expect(sleeveModeFrom('?sleeve=png')).toBe('png');
    expect(sleeveModeFrom('?sleeve=etc1s')).toBe('etc1s');
    expect(sleeveModeFrom('?sleeve=jpg')).toBe('uastc');
  });

  it('ships the source PNG and both KTX2 files next to each other', () => {
    for (const name of ['sleeve.png', 'sleeve-etc1s.ktx2', 'sleeve-uastc.ktx2']) expect(existsSync(file(name))).toBe(true);
    for (const mode of ['png', 'etc1s', 'uastc']) expect(SLEEVE_URLS[mode]).toContain('sleeve');
    // Cabecera KTX 2.0: «KTX 20» y el tamaño 512 × 512.
    const ktx = readFileSync(file('sleeve-uastc.ktx2'));
    expect(ktx.subarray(1, 7).toString('latin1')).toBe('KTX 20');
    expect(ktx.readUInt32LE(20)).toBe(SLEEVE_PROBE.size);
    expect(ktx.readUInt32LE(24)).toBe(SLEEVE_PROBE.size);
  });

  it('keeps the colour patches and corners inside the sleeve and distinct', () => {
    for (const p of SLEEVE_PROBE.patches) expect(p.x + p.size).toBeLessThanOrEqual(SLEEVE_PROBE.size);
    const corners = Object.values(SLEEVE_PROBE.corners).map((rgb) => rgb.join());
    expect(new Set(corners).size).toBe(4);
  });
});
