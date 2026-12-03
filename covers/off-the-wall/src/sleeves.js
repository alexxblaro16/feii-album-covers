// Procedural sleeve placeholders (instructor D8 strip, 2026-11-30).
// Commercial cover JPGs were removed; each slot is a flat labelled panel.
import { CanvasTexture, PlaneGeometry, RingGeometry, SRGBColorSpace } from 'three';

const PX = 512;
const EMPTY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
// Fundas de diseño propio, una por disco, con el ambiente de su época (color y
// letra) pero sin copiar ninguna portada: sin personas, sin fotos y sin los
// rótulos comerciales. Cada una lleva el título, el año y «diseño propio».
const LABELS = [
  ['ABC', '1970'],
  ['Christmas Album', '1970'],
  ['The Jacksons', '1976'],
  ['Off the Wall', '1979'],
  ['Diana Ross Presents', '1969'],
];

/** Fondos de cada funda (lienzo de PX × PX). */
const PAINT = [
  // 1970: tres cubos de juguete con colores primarios sobre papel crema.
  (c) => {
    c.fillStyle = '#f3ead7';
    c.fillRect(0, 0, PX, PX);
    [['A', '#e63946', 90, 250, -0.12], ['B', '#1d6fd1', 210, 210, 0.08], ['C', '#f4b400', 330, 255, -0.05]].forEach(([l, col, x, y, r]) => {
      c.save();
      c.translate(x + 50, y + 50);
      c.rotate(r);
      c.fillStyle = col;
      c.fillRect(-50, -50, 100, 100);
      c.strokeStyle = '#2b2b2b';
      c.lineWidth = 5;
      c.strokeRect(-50, -50, 100, 100);
      c.fillStyle = '#ffffff';
      c.font = '900 70px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(l, 0, 4);
      c.restore();
    });
  },
  // 1970: verde abeto, copos de nieve y una cinta roja.
  (c) => {
    c.fillStyle = '#0f4d2e';
    c.fillRect(0, 0, PX, PX);
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.lineWidth = 3;
    for (let i = 0; i < 26; i += 1) {
      const x = (i * 97) % PX;
      const y = (i * 61) % (PX * 0.62);
      const r = 8 + (i % 4) * 4;
      for (let k = 0; k < 3; k += 1) {
        const a = (k * Math.PI) / 3;
        c.beginPath();
        c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        c.stroke();
      }
    }
    c.fillStyle = '#c1121f';
    c.fillRect(0, PX * 0.66, PX, 46);
    c.fillStyle = '#f1c40f';
    c.fillRect(0, PX * 0.66 + 20, PX, 6);
  },
  // 1976: anillos de atardecer en naranja, ocre y marrón.
  (c) => {
    const cols = ['#3d1f0f', '#6e3214', '#a64b1a', '#d9731f', '#f2a33a', '#f7d27a'];
    cols.forEach((col, k) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(PX / 2, PX * 0.78, PX * (0.95 - k * 0.15), Math.PI, 0);
      c.fill();
    });
    c.fillStyle = '#2a1408';
    c.fillRect(0, PX * 0.78, PX, PX * 0.22);
  },
  // 1979: noche con neón rosa (la misma familia que la funda KTX2).
  (c) => {
    const g = c.createLinearGradient(0, 0, 0, PX);
    g.addColorStop(0, '#0e0c22');
    g.addColorStop(1, '#3a1230');
    c.fillStyle = g;
    c.fillRect(0, 0, PX, PX);
    for (let y = PX * 0.7; y < PX; y += 22) {
      for (let x = ((y / 22) % 2) * 22; x < PX; x += 44) {
        c.fillStyle = '#8a3a2c';
        c.fillRect(x + 1, y + 1, 42, 20);
      }
    }
  },
  // 1969: ondas op-art en morado y magenta.
  (c) => {
    for (let y = 0; y < PX; y += 4) {
      for (let x = 0; x < PX; x += 4) {
        const v = Math.sin(Math.hypot(x - PX / 2, y - PX / 2) / 14 + Math.sin(x / 40) * 1.4);
        c.fillStyle = v > 0 ? '#5b1f8a' : '#e0479e';
        c.fillRect(x, y, 4, 4);
      }
    }
  },
];

/** Colores del título de cada funda: [texto, caja]. */
const INK = [
  ['#2b2b2b', 'rgba(243,234,215,0.9)'],
  ['#ffffff', 'rgba(15,77,46,0.85)'],
  ['#fff2d6', 'rgba(42,20,8,0.75)'],
  ['#ffd3e6', 'rgba(14,12,34,0.7)'],
  ['#ffffff', 'rgba(40,10,60,0.8)'],
];

function makeSleeveDataUrl(index) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PX;
  const ctx = canvas.getContext('2d');
  // Sin lienzo 2D (el entorno de pruebas) queda un PNG vacío de 1 × 1.
  if (!ctx) return EMPTY_PNG;
  PAINT[index](ctx);
  const [title, year] = LABELS[index];
  const [ink, box] = INK[index];
  ctx.fillStyle = box;
  ctx.fillRect(0, 34, PX, 104);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${title.length > 14 ? 40 : 52}px system-ui, sans-serif`;
  ctx.fillText(title, PX / 2, 78);
  ctx.font = '500 20px system-ui, sans-serif';
  ctx.fillText(`${year} · diseño propio`, PX / 2, 118);
  return canvas.toDataURL('image/png');
}

export const COVER_URLS = LABELS.map((_, index) => makeSleeveDataUrl(index));

const SLOTS = COVER_URLS.length;

/** @param {import('three').Texture[]} covers */
export function createSleeves(covers) {
  const canvas = document.createElement('canvas');
  canvas.width = PX * covers.length;
  canvas.height = PX;
  const context = canvas.getContext('2d');
  covers.forEach((cover, index) => context.drawImage(cover.image, index * PX, 0, PX, PX));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Plano de funda: 0 ABC, 1 Christmas, 2 The Jacksons, 3 Off the Wall, 4 Diana Ross Presents. */
export function sleeveGeometry(slot) {
  const g = new PlaneGeometry(0.31, 0.31);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setX(i, (uv.getX(i) + slot) / SLOTS);
  return g;
}

/** Etiqueta circular con agujero y UV de un rectángulo de la textura. */
export function labelGeometry(innerRadius, outerRadius, rect) {
  const geometry = new RingGeometry(innerRadius, outerRadius, 64);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, rect.x + uv.getX(i) * rect.width, rect.y + uv.getY(i) * rect.height);
  }
  return geometry;
}

export function sleeveLabelGeometry(slot) {
  return labelGeometry(0.0045, 0.055, { x: slot / SLOTS, y: 0, width: 1 / SLOTS, height: 1 });
}

export function setSleeveLabelSlot(geometry, slot) {
  const uv = geometry.attributes.uv;
  const position = geometry.attributes.position;
  for (let i = 0; i < uv.count; i += 1) {
    uv.setX(i, (slot + (position.getX(i) / 0.055 + 1) / 2) / SLOTS);
  }
  uv.needsUpdate = true;
}
