// Colores y posiciones de la funda propia que leen las comprobaciones
// (sin dependencias: lo importa también tools/make-sleeve.mjs desde Node).

/**
 * Lo que dibuja la funda y lo que se comprueba al cargarla. Los parches son
 * planos (sin grano) y las esquinas, de colores distintos: el verde es
 * uv 0,0 (abajo a la izquierda).
 */
export const SLEEVE_PROBE = {
  size: 512,
  corner: 28,
  corners: {
    u0v0: [47, 191, 113],
    u1v0: [240, 200, 40],
    u0v1: [212, 64, 163],
    u1v1: [60, 110, 230],
  },
  patches: [
    { name: 'rosa', x: 196, y: 350, size: 36, rgb: [255, 95, 162] },
    { name: 'gris', x: 238, y: 350, size: 36, rgb: [128, 128, 128] },
    { name: 'oro', x: 280, y: 350, size: 36, rgb: [255, 209, 102] },
  ],
};
