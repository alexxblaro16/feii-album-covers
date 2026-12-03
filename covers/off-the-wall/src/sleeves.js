// Procedural sleeve placeholders (instructor D8 strip, 2026-11-30).
// Commercial cover JPGs were removed; each slot is a flat labelled panel.
import { CanvasTexture, PlaneGeometry, RingGeometry, SRGBColorSpace } from 'three';

const PX = 512;
const EMPTY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const LABELS = [
  ['ABC', '#1a1a2e', '#e8e8f0'],
  ['Christmas', '#2a1010', '#f0d0d0'],
  ['The Jacksons', '#102018', '#d0f0e0'],
  ['Off the Wall', '#101018', '#f0e8d0'],
  ['Diana Ross', '#181010', '#f0d8e8'],
];

function makeSleeveDataUrl(title, bg, fg) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PX;
  const ctx = canvas.getContext('2d');
  // Sin lienzo 2D (el entorno de pruebas) queda un PNG vacío de 1 × 1.
  if (!ctx) return EMPTY_PNG;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PX, PX);
  ctx.fillStyle = fg;
  ctx.font = '600 42px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, PX / 2, PX / 2);
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.35;
  ctx.strokeRect(24, 24, PX - 48, PX - 48);
  ctx.globalAlpha = 1;
  return canvas.toDataURL('image/png');
}

export const COVER_URLS = LABELS.map(([title, bg, fg]) => makeSleeveDataUrl(title, bg, fg));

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
