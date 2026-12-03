#!/usr/bin/env node
// covers/off-the-wall/tools/make-sleeve.mjs — dibuja la funda ORIGINAL de la
// ruta, covers/off-the-wall/public/sleeve.png (D8: hecha para este repositorio;
// no es la portada del disco ni copia ninguna: no hay persona, ni foto, ni el
// rótulo comercial).
//
//   node covers/off-the-wall/tools/make-sleeve.mjs [ruta/a/msedge.exe]
//
// Dibuja en un <canvas> de Edge sin ventana (puppeteer-core) y guarda el PNG
// que devuelve canvas.toDataURL: 8 bits, RGBA, sin gAMA ni iCCP (colores de
// pantalla sin etiqueta), 512 × 512.
//
// Composición: fondo de noche con degradado, pista de baile en perspectiva,
// franja de ladrillo propia abajo, neón con el título en letra del sistema,
// tres parches planos (comprobación de color) y un cuadrado en cada esquina
// (comprobación de orientación: verde = uv 0,0 abajo a la izquierda).

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { SLEEVE_PROBE } from '../src/sleeveProbe.js';

const OUT = fileURLToPath(new URL('../public/sleeve.png', import.meta.url));
const EDGE = process.argv[2] ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

/** Se ejecuta dentro de la página: devuelve el PNG como data URL. */
function paint(probe) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const c = canvas.getContext('2d');

  // Generador con semilla: la funda sale igual cada vez.
  let seed = 1979;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // 1. Noche: azul tinta arriba, granate abajo.
  const sky = c.createLinearGradient(0, 0, 0, S);
  sky.addColorStop(0, '#0e0c22');
  sky.addColorStop(0.62, '#3a1230');
  sky.addColorStop(1, '#170a10');
  c.fillStyle = sky;
  c.fillRect(0, 0, S, S);

  // 2. Haz de luz en diagonal desde arriba a la derecha.
  c.save();
  c.globalCompositeOperation = 'lighter';
  const beam = c.createLinearGradient(S, 0, S * 0.35, S * 0.75);
  beam.addColorStop(0, 'rgba(255,214,150,0.30)');
  beam.addColorStop(1, 'rgba(255,214,150,0)');
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(S * 0.78, 0);
  c.lineTo(S, 0);
  c.lineTo(S * 0.62, S * 0.78);
  c.lineTo(S * 0.18, S * 0.78);
  c.closePath();
  c.fill();
  c.restore();

  // 3. Pista de baile en perspectiva (baldosas que se encienden al azar).
  const horizon = S * 0.61;
  const floor = S * 0.8;
  const cols = 9;
  for (let r = 0; r < 5; r += 1) {
    const y0 = horizon + ((floor - horizon) * r) / 5;
    const y1 = horizon + ((floor - horizon) * (r + 1)) / 5;
    const w0 = S * (0.5 + 0.5 * (r / 5));
    const w1 = S * (0.5 + 0.5 * ((r + 1) / 5));
    for (let k = 0; k < cols; k += 1) {
      const lit = rnd() < 0.3;
      c.fillStyle = lit
        ? ['#ff5fa2', '#ffd166', '#5ef2d6'][Math.floor(rnd() * 3)]
        : (r + k) % 2 ? '#24112a' : '#1a0d20';
      c.beginPath();
      c.moveTo(S / 2 - w0 / 2 + (w0 * k) / cols, y0);
      c.lineTo(S / 2 - w0 / 2 + (w0 * (k + 1)) / cols, y0);
      c.lineTo(S / 2 - w1 / 2 + (w1 * (k + 1)) / cols, y1);
      c.lineTo(S / 2 - w1 / 2 + (w1 * k) / cols, y1);
      c.closePath();
      c.fill();
    }
  }

  // 4. Franja de ladrillo abajo, dibujada aquí (aparejo a soga).
  const bh = 16;
  const bw = 44;
  for (let row = 0; row * bh < S - floor; row += 1) {
    const y = floor + row * bh;
    for (let x = -(row % 2) * (bw / 2); x < S; x += bw) {
      const t = 0.75 + rnd() * 0.35;
      c.fillStyle = `rgb(${Math.round(150 * t)},${Math.round(62 * t)},${Math.round(44 * t)})`;
      c.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    }
  }

  // 5. Grano fino en todo, como una foto (le da trabajo al codificador).
  const img = c.getImageData(0, 0, S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rnd() - 0.5) * 18;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  c.putImageData(img, 0, 0);

  // 6. Neón con el título (letra del sistema) y la firma.
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'italic 800 74px "Segoe UI", system-ui, sans-serif';
  c.shadowColor = '#ff5fa2';
  c.shadowBlur = 22;
  c.lineWidth = 4;
  c.strokeStyle = '#ffd3e6';
  c.strokeText('OFF THE', S / 2, 132);
  c.strokeText('WALL', S / 2, 212);
  c.shadowBlur = 0;
  c.fillStyle = '#ffffff';
  c.font = '600 19px "Segoe UI", system-ui, sans-serif';
  c.fillText('UNA RUTA 3D DE ALEJANDRO BLANCO', S / 2, 268);
  c.font = '500 14px Consolas, monospace';
  c.fillStyle = '#ffd166';
  c.fillText('FE II · UDIT · 2026 · ARTE PROPIO', S / 2, 294);

  // 7. Parches planos que lee la comprobación de color (sin grano encima).
  for (const p of probe.patches) {
    c.fillStyle = `rgb(${p.rgb.join(',')})`;
    c.fillRect(p.x, p.y, p.size, p.size);
  }

  // 8. Cuadrados de esquina para la orientación (coordenadas de lienzo: y hacia abajo).
  const M = probe.corner;
  const P = 10;
  const sq = (x, y, rgb) => {
    c.fillStyle = `rgb(${rgb.join(',')})`;
    c.fillRect(x, y, M, M);
  };
  sq(P, S - P - M, probe.corners.u0v0); // abajo izquierda
  sq(S - P - M, S - P - M, probe.corners.u1v0); // abajo derecha
  sq(P, P, probe.corners.u0v1); // arriba izquierda
  sq(S - P - M, P, probe.corners.u1v1); // arriba derecha

  return canvas.toDataURL('image/png');
}

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true });
try {
  const page = await browser.newPage();
  const url = await page.evaluate(paint, SLEEVE_PROBE);
  writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`make-sleeve: ${OUT}`);
} finally {
  await browser.close();
}
