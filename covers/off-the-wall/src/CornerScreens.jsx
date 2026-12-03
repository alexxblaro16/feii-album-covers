// Las pantallas del rincón de 1982, animadas con un lienzo cada una:
//  - La recreativa, en modo demostración, como en los salones: un laberinto
//    de neón rosa con notas musicales por el que corre un personaje
//    inventado (un muñequito con sombrero), el título del juego
//    y el «INSERT COIN» que se enciende y se apaga. Juego inventado.
//  - La tele: tres escenas que se alternan cada 9 s: dos propias dibujadas en
//    código, «Noche de baile» (un robot bailarín inventado) y «Noche de
//    niebla» (luna, niebla y murciélagos), y unas «Noticias» con el vídeo real
//    de Michael en la Casa Blanca el 14/05/1984 (White House Television Office,
//    dominio público; ../public/casa-blanca-1984.webm, sin sonido).
// Las texturas se repintan unas 24 veces por segundo. Dos llamadas de dibujo.

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

const ARCADE = { position: [3.7, 1.36, 9.588], rotation: [0.12, Math.PI, 0], size: [0.5, 0.4] };
const TV = { position: [2.6, 0.75, 9.695], rotation: [0, Math.PI, 0], size: [0.46, 0.34] };
/** Segundos de cada escena de la tele. */
const TV_SCENE_SECONDS = 9;
/** Vídeo de dominio público de las «Noticias» (8,5 s, en bucle). */
const NEWS_URL = new URL('../public/casa-blanca-1984.webm', import.meta.url).href;

/** Laberinto (1 = pared) de 15 x 11 casillas. */
const MAZE = [
  '111111111111111',
  '100000010000001',
  '101110010011101',
  '100000000000001',
  '101101111101101',
  '100000010000001',
  '111011010110111',
  '100000000000001',
  '101110111011101',
  '100000000000001',
  '111111111111111',
];
/** Recorrido del personaje por los pasillos (casillas [columna, fila]). */
const LOOP = [
  [1, 1], [6, 1], [6, 3], [8, 3], [8, 1], [13, 1], [13, 3], [13, 5], [8, 5], [8, 7], [13, 7], [13, 9],
  [8, 9], [6, 9], [1, 9], [1, 7], [6, 7], [6, 5], [1, 5], [1, 3], [1, 1],
];

function drawArcade(c, w, h, t) {
  c.fillStyle = '#12061c';
  c.fillRect(0, 0, w, h);
  const cell = Math.floor(Math.min(w / 15, (h * 0.78) / 11));
  const ox = (w - cell * 15) / 2;
  const oy = h * 0.18;
  // Paredes de neón rosa (solo el contorno, como tubos), sobre fondo violeta.
  c.strokeStyle = '#ff4fd8';
  c.lineWidth = 2;
  MAZE.forEach((row, y) => {
    [...row].forEach((v, x) => {
      if (v !== '1') return;
      c.strokeRect(ox + x * cell + 2, oy + y * cell + 2, cell - 4, cell - 4);
    });
  });
  // Posición del personaje a lo largo del recorrido.
  const seg = (t * 2.2) % (LOOP.length - 1);
  const i = Math.floor(seg);
  const f = seg - i;
  const [ax, ay] = LOOP[i];
  const [bx, by] = LOOP[i + 1];
  const steps = Math.abs(bx - ax) + Math.abs(by - ay) || 1;
  const px = ax + (bx - ax) * f;
  const py = ay + (by - ay) * f;
  // Notas musicales en los pasillos (las que va recogiendo el bailarín).
  c.fillStyle = '#7ef9ff';
  c.textAlign = 'center';
  c.font = `${cell * 0.7}px serif`;
  MAZE.forEach((row, y) => {
    [...row].forEach((v, x) => {
      if (v !== '0' || (x + y) % 2) return;
      c.fillText('♪', ox + (x + 0.5) * cell, oy + (y + 0.8) * cell);
    });
  });
  // El personaje inventado: un muñequito blanco con sombrero negro que baila.
  const cx = ox + (px + 0.5) * cell;
  const cy = oy + (py + 0.5) * cell;
  const bob = Math.sin(t * 18) * cell * 0.06;
  c.fillStyle = '#ffffff';
  c.fillRect(cx - cell * 0.18, cy - cell * 0.1 + bob, cell * 0.36, cell * 0.42);
  c.beginPath();
  c.arc(cx, cy - cell * 0.22 + bob, cell * 0.15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#111';
  c.fillRect(cx - cell * 0.22, cy - cell * 0.36 + bob, cell * 0.44, cell * 0.06);
  c.fillRect(cx - cell * 0.12, cy - cell * 0.5 + bob, cell * 0.24, cell * 0.15);
  // Rastro de brillos del moonwalk.
  c.fillStyle = '#ff4fd8';
  for (let k = 1; k < 4; k += 1) {
    const back = Math.max(0, f - k * 0.18 / steps);
    c.globalAlpha = 0.5 / k;
    c.fillRect(ox + (ax + (bx - ax) * back + 0.4) * cell, oy + (ay + (by - ay) * back + 0.6) * cell, cell * 0.2, cell * 0.2);
  }
  c.globalAlpha = 1;
  // Título y «INSERT COIN» que parpadea (y la pantalla entera se apaga un
  // instante cada pocos segundos, como en el modo demostración).
  c.textAlign = 'center';
  c.fillStyle = '#ffd400';
  c.font = `bold ${h * 0.085}px monospace`;
  c.fillText('DISCO MAZE', w / 2, h * 0.11);
  if (Math.sin(t * 5) > 0) {
    c.fillStyle = '#ff3b3b';
    c.font = `bold ${h * 0.065}px monospace`;
    c.fillText('INSERT COIN', w / 2, h * 0.975);
  }
  if (t % 7 > 6.4) {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
  }
}

/** Robot bailarín inventado: cabeza de caja con antena, ojos de luz y brazos que se mueven. */
function drawRobot(c, x, y, u, t) {
  const bob = Math.abs(Math.sin(t * 4)) * u * 0.6;
  const arm = Math.sin(t * 4);
  const leg = Math.sin(t * 4 + 1);
  y -= bob;
  c.lineCap = 'round';
  c.strokeStyle = '#2f3540';
  c.lineWidth = u * 0.9;
  // Piernas y brazos.
  c.beginPath();
  c.moveTo(x - u * 1.2, y - u * 4);
  c.lineTo(x - u * 1.6 - leg * u, y);
  c.moveTo(x + u * 1.2, y - u * 4);
  c.lineTo(x + u * 1.6 - leg * u, y);
  c.moveTo(x - u * 2.2, y - u * 8);
  c.lineTo(x - u * 4, y - u * (9.5 + arm * 2.5));
  c.moveTo(x + u * 2.2, y - u * 8);
  c.lineTo(x + u * 4, y - u * (9.5 - arm * 2.5));
  c.stroke();
  // Cuerpo con un panel de luces y cabeza de caja con antena.
  c.fillStyle = '#ffb020';
  c.fillRect(x - u * 2.4, y - u * 9.2, u * 4.8, u * 5.4);
  ['#ff4d8d', '#3ee6c8', '#7a7cff'].forEach((col, k) => {
    c.fillStyle = Math.floor(t * 6 + k) % 3 === k ? col : '#5b4320';
    c.fillRect(x - u * 1.6 + k * u * 1.2, y - u * 7.4, u * 0.8, u * 0.8);
  });
  c.fillStyle = '#d8dde6';
  c.fillRect(x - u * 1.8, y - u * 12.6, u * 3.6, u * 3.2);
  c.fillStyle = '#3ee6c8';
  c.fillRect(x - u * 1.2, y - u * 11.6, u * 0.8, u * 0.8);
  c.fillRect(x + u * 0.4, y - u * 11.6, u * 0.8, u * 0.8);
  c.strokeStyle = '#d8dde6';
  c.lineWidth = u * 0.3;
  c.beginPath();
  c.moveTo(x, y - u * 12.6);
  c.lineTo(x, y - u * 14);
  c.stroke();
  c.fillStyle = '#ff4d8d';
  c.beginPath();
  c.arc(x, y - u * 14.2, u * 0.5, 0, Math.PI * 2);
  c.fill();
}

/** Escena 1, «Noche de baile»: pista de colores, focos que barren y el robot. */
function drawDance(c, w, h, t) {
  c.fillStyle = '#120a24';
  c.fillRect(0, 0, w, h);
  // Focos que barren de lado a lado.
  c.save();
  c.globalCompositeOperation = 'lighter';
  [[0.2, '#ff4d8d'], [0.8, '#3ee6c8']].forEach(([u, col], k) => {
    const sway = Math.sin(t * 0.9 + k * 2) * w * 0.25;
    const g = c.createLinearGradient(w * u, 0, w * u + sway, h);
    g.addColorStop(0, `${col}88`);
    g.addColorStop(1, `${col}00`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(w * u - 6, 0);
    c.lineTo(w * u + 6, 0);
    c.lineTo(w * u + sway + 50, h);
    c.lineTo(w * u + sway - 50, h);
    c.fill();
  });
  c.restore();
  // Pista: baldosas que se encienden al ritmo.
  const rows = 4;
  const cols = 8;
  const top = h * 0.58;
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < cols; k += 1) {
      const on = (k + r + Math.floor(t * 3)) % 4 === 0;
      c.fillStyle = on ? ['#ff4d8d', '#ffb020', '#3ee6c8', '#7a7cff'][(k + r) % 4] : (k + r) % 2 ? '#22163a' : '#1a1030';
      c.fillRect((k * w) / cols, top + (r * (h - top)) / rows, w / cols - 1, (h - top) / rows - 1);
    }
  }
  drawRobot(c, w * 0.5, h * 0.86, h * 0.032, t);
  // Estrellitas que parpadean.
  for (let i = 0; i < 18; i += 1) {
    const a = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
    c.fillStyle = `rgb(255 255 255 / ${a * 0.8})`;
    c.fillRect((i * 71) % w, (i * 37) % (h * 0.45), 2, 2);
  }
}

/** Escena 2, «Noche de niebla»: luna, árbol pelado, niebla y murciélagos, en blanco y negro. */
function drawFog(c, w, h, t) {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0b0b0b');
  sky.addColorStop(1, '#3a3a3a');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#e8e8e8';
  c.beginPath();
  c.arc(w * 0.72, h * 0.3, h * 0.16, 0, Math.PI * 2);
  c.fill();
  // Colina y árbol pelado.
  c.fillStyle = '#111111';
  c.beginPath();
  c.moveTo(0, h);
  c.quadraticCurveTo(w * 0.3, h * 0.62, w, h * 0.8);
  c.lineTo(w, h);
  c.fill();
  c.strokeStyle = '#111111';
  c.lineCap = 'round';
  const branch = (x, y, len, ang, d) => {
    if (d === 0) return;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    c.lineWidth = d * 1.4;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
    branch(x2, y2, len * 0.7, ang - 0.45, d - 1);
    branch(x2, y2, len * 0.7, ang + 0.4, d - 1);
  };
  branch(w * 0.2, h * 0.78, h * 0.18, -Math.PI / 2, 5);
  // Murciélagos en vuelo.
  c.fillStyle = '#050505';
  for (let i = 0; i < 4; i += 1) {
    const bx = ((t * 40 + i * 90) % (w + 40)) - 20;
    const by = h * (0.2 + 0.08 * i) + Math.sin(t * 3 + i) * 6;
    const flap = Math.sin(t * 14 + i) * 5;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx - 9, by - 4 - flap);
    c.lineTo(bx - 4, by + 1);
    c.lineTo(bx, by - 2);
    c.lineTo(bx + 4, by + 1);
    c.lineTo(bx + 9, by - 4 - flap);
    c.fill();
  }
  // Niebla en capas que se desliza.
  for (let k = 0; k < 3; k += 1) {
    c.fillStyle = `rgb(220 220 220 / ${0.1 + k * 0.05})`;
    for (let i = -1; i < 6; i += 1) {
      const fx = ((t * (8 + k * 5) + i * 80) % (w + 80)) - 40;
      c.beginPath();
      c.ellipse(fx, h * (0.82 + k * 0.05), 60, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** Escena 3, «Noticias»: el vídeo de la Casa Blanca con su rótulo de informativo. */
function drawNews(c, w, h, video) {
  c.fillStyle = '#060606';
  c.fillRect(0, 0, w, h);
  if (video && video.readyState >= 2) c.drawImage(video, 0, 0, w, h);
  c.fillStyle = 'rgb(160 20 30 / 0.9)';
  c.fillRect(0, h * 0.8, w, h * 0.12);
  c.fillStyle = '#ffffff';
  c.textAlign = 'left';
  c.font = `600 ${h * 0.055}px sans-serif`;
  c.fillText('Casa Blanca · 14 de mayo de 1984', w * 0.04, h * 0.875);
}

function drawTv(c, w, h, t, video) {
  const scene = Math.floor(t / TV_SCENE_SECONDS) % 3;
  if (scene === 0) drawDance(c, w, h, t);
  else if (scene === 1) drawFog(c, w, h, t);
  else drawNews(c, w, h, video);
  // Rótulo de la escena, rayas de tubo y un leve parpadeo.
  c.textAlign = 'left';
  c.fillStyle = 'rgb(255 255 255 / 0.85)';
  c.font = `${h * 0.07}px sans-serif`;
  c.fillText(['Canal 6 · Noche de baile', 'Canal 6 · Noche de niebla', 'Canal 6 · Noticias'][scene], w * 0.05, h * 0.1);
  c.fillStyle = 'rgb(0 0 0 / 0.22)';
  for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
  c.fillStyle = `rgb(255 255 255 / ${0.02 + Math.random() * 0.03})`;
  c.fillRect(0, 0, w, h);
}

/** @param {{ reduced: boolean }} props */
export default function CornerScreens({ reduced }) {
  const res = useMemo(() => {
    const make = (w, h) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      return { canvas, texture, mat: new MeshBasicMaterial({ map: texture, toneMapped: false }) };
    };
    return {
      arcade: make(300, 240),
      tv: make(320, 236),
      geo: { arcade: new PlaneGeometry(...ARCADE.size), tv: new PlaneGeometry(...TV.size) },
    };
  }, []);
  useEffect(
    () => () => {
      [res.arcade, res.tv].forEach((s) => {
        s.texture.dispose();
        s.mat.dispose();
      });
      res.geo.arcade.dispose();
      res.geo.tv.dispose();
    },
    [res],
  );
  // El vídeo de las «Noticias»: sin sonido y en bucle. Se crea dentro del
  // efecto (con useMemo, el doble montaje de React en desarrollo lo dejaba sin
  // fuente) y se libera al salir.
  const news = useRef(/** @type {HTMLVideoElement | null} */ (null));
  useEffect(() => {
    if (reduced) return undefined;
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.src = NEWS_URL;
    video.play().catch((error) => console.error('No se pudo poner el vídeo de la tele:', error));
    news.current = video;
    return () => {
      news.current = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [reduced]);
  const last = useRef(-1);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - last.current < 1 / 24) return;
    last.current = t;
    paintScreens(res, reduced ? 1 : t, news.current);
  });
  return (
    <group>
      <mesh geometry={res.geo.arcade} material={res.arcade.mat} position={ARCADE.position} rotation={ARCADE.rotation} />
      <mesh geometry={res.geo.tv} material={res.tv.mat} position={TV.position} rotation={TV.rotation} />
    </group>
  );
}

/** Repinta las dos pantallas (fuera del componente: cambia las texturas). */
function paintScreens(res, t, news) {
  drawArcade(res.arcade.canvas.getContext('2d'), 300, 240, t);
  res.arcade.texture.needsUpdate = true;
  drawTv(res.tv.canvas.getContext('2d'), 320, 236, t, news);
  res.tv.texture.needsUpdate = true;
}
