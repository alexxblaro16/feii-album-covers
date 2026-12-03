// Colisiones del loft en coordenadas de three.js (x, z). Las genera el montaje de la sala en Blender
// (rejilla de 0,12 m sobre la geometría a la altura del cuerpo, 2026-11-30). Son cajas, no la forma real.

/** Lámparas de pie [x, z]: junto al tocadiscos y en el salón. */
export const LAMPS = [
  [4.65, -4.35],
  [6.3, 0.9],
];

/** [minX, maxX, minZ, maxZ, nombre] */
export const COLLIDERS = [
  [-4.507, 10.596, -4.730, -4.610, 'obstaculo_000'],
  [-4.507, -4.387, -4.610, 2.431, 'obstaculo_001'],
  [-4.387, -4.267, -3.770, -3.530, 'obstaculo_002'],
  [-4.387, 10.596, 2.350, 2.431, 'obstaculo_003'],
  [-2.347, -0.787, -3.290, -3.170, 'obstaculo_004'],
  [-1.987, -0.787, -3.050, -2.930, 'obstaculo_005'],
  [-1.987, -0.907, -2.930, 0.790, 'obstaculo_006'],
  [-0.907, -0.787, -3.170, -3.050, 'obstaculo_007'],
  [-0.907, 6.053, 0.670, 0.790, 'obstaculo_008'],
  [0.173, 1.613, -2.570, -2.210, 'obstaculo_009'],
  [0.293, 1.493, -2.930, -2.570, 'obstaculo_010'],
  [0.293, 1.613, -2.210, -1.970, 'obstaculo_011'],
  [0.413, 1.493, -3.050, -2.930, 'obstaculo_012'],
  [0.413, 1.493, -1.970, 0.670, 'obstaculo_013'],
  [0.653, 1.253, -3.170, -3.050, 'obstaculo_014'],
  [1.013, 4.373, -4.610, -4.250, 'obstaculo_015'],
  [1.493, 1.613, -2.810, -2.570, 'obstaculo_016'],
  [1.493, 1.973, -1.730, -1.250, 'obstaculo_017'],
  [1.493, 1.973, -0.650, -0.170, 'obstaculo_018'],
  [2.693, 6.053, 0.910, 1.030, 'obstaculo_019'],
  [3.053, 5.933, 1.030, 2.350, 'obstaculo_020'],
  [3.173, 4.013, 0.190, 0.670, 'obstaculo_021'],
  [3.293, 4.373, -4.250, -3.890, 'obstaculo_022'],
  [3.413, 4.373, -3.890, -3.770, 'obstaculo_023'],
  [5.213, 6.533, -4.250, -3.650, 'obstaculo_024'],
  [5.333, 6.413, -4.370, -4.250, 'obstaculo_025'],
  [5.333, 6.413, -3.650, -3.410, 'obstaculo_026'],
  [5.453, 6.413, -4.490, -4.370, 'obstaculo_027'],
  [5.453, 6.293, -3.410, -3.290, 'obstaculo_028'],
  [5.573, 6.173, -4.610, -4.490, 'obstaculo_029'],
  [5.573, 6.053, 0.790, 0.910, 'obstaculo_030'],
  [6.653, 8.093, -4.610, -4.370, 'obstaculo_031'],
  [6.773, 7.493, -3.170, -2.690, 'obstaculo_032'],
  [6.773, 8.573, -1.250, -1.130, 'obstaculo_033'],
  [6.773, 8.093, -1.130, -1.010, 'obstaculo_034'],
  [6.773, 7.973, -1.010, -0.890, 'obstaculo_035'],
  [6.773, 7.133, -0.890, -0.770, 'obstaculo_036'],
  [7.133, 8.693, -2.690, -2.570, 'obstaculo_037'],
  [7.133, 8.813, -1.490, -1.370, 'obstaculo_038'],
  [7.133, 8.693, -1.370, -1.250, 'obstaculo_039'],
  [7.253, 7.613, -2.570, -2.450, 'obstaculo_040'],
  [7.253, 8.813, -1.610, -1.490, 'obstaculo_041'],
  [7.373, 8.813, -1.730, -1.610, 'obstaculo_042'],
  [7.493, 8.093, -3.050, -2.690, 'obstaculo_043'],
  [7.493, 8.693, -1.850, -1.730, 'obstaculo_044'],
  [7.493, 7.853, -0.890, -0.770, 'obstaculo_045'],
  [7.613, 7.853, -3.290, -3.050, 'obstaculo_046'],
  [7.733, 8.693, -2.570, -2.210, 'obstaculo_047'],
  [7.733, 8.333, -2.210, -1.850, 'obstaculo_048'],
  [7.853, 7.973, -3.170, -3.050, 'obstaculo_049'],
  [8.093, 8.573, -2.930, -2.690, 'obstaculo_050'],
  [8.573, 10.373, -3.170, -2.930, 'obstaculo_051'],
  [8.573, 8.693, -2.810, -2.690, 'obstaculo_052'],
  [8.693, 10.373, -3.290, -3.170, 'obstaculo_053'],
  [8.693, 10.373, -2.930, -2.810, 'obstaculo_054'],
  [8.813, 10.373, -3.530, -3.290, 'obstaculo_055'],
  [8.813, 10.373, -2.810, -2.690, 'obstaculo_056'],
  [8.933, 9.293, -3.650, -3.530, 'obstaculo_057'],
  [9.053, 10.373, -2.690, -2.570, 'obstaculo_058'],
  [9.173, 9.293, -2.570, -2.450, 'obstaculo_059'],
  [9.293, 10.373, -4.610, -4.490, 'obstaculo_060'],
  [9.293, 10.373, 2.230, 2.350, 'obstaculo_061'],
  [9.413, 10.373, -4.490, -3.530, 'obstaculo_062'],
  [9.413, 10.373, -2.570, 2.230, 'obstaculo_063'],
  // añadidas a mano: al saltar (ojos a 2,39 m) la cámara atravesaba la parte baja de la escalera y el ventanal
  [1.75, 2.55, 1.1, 2.0, 'bajo la escalera'],
  [9.0, 9.1, -0.1, 0.0, 'canto del ventanal'],
  // lámparas de pie (las dibuja scene.js)
  ...LAMPS.map(([x, z]) => [x - 0.22, x + 0.22, z - 0.22, z + 0.22, 'lámpara']),
];

/** Límites caminables: el suelo de la sala. */
export const BOUNDS = { minX: -4.227, maxX: 10.316, minZ: -4.450, maxZ: 2.151 };

export const SPAWN = { x: 2.15, z: -2, yaw: 0 };
/** Frente a las fundas, más a la izquierda de esto están la punta de la encimera y sus ramas. */
export const STAND_MIN_X = 1.75;

/** ¿Se puede ir en línea recta de a a b (puntos {x, z}) sin que el cuerpo toque ninguna caja? */
export function clearLine(a, b) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.04));
  for (let i = 0; i <= steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps;
    const z = a.z + ((b.z - a.z) * i) / steps;
    if (COLLIDERS.some(([x0, x1, z0, z1]) => (x - Math.min(x1, Math.max(x0, x))) ** 2 + (z - Math.min(z1, Math.max(z0, z))) ** 2 < RADIUS ** 2)) return false;
  }
  return true;
}

export const EYE = 1.7;
export const RADIUS = 0.28;

/** Plato del tocadiscos: centro x,z de three.js e y de la superficie. Se ajusta mirando el render. */
export const PLATTER = { x: 3.85, y: 1.447, z: -4.24, r: 0.19 }; // y medida lanzando rayos al modelo (superficie en 1,437)

/** Dónde se planta Steve para poner el disco: delante del mueble, mirando al plato. */
export const TURNTABLE_STAND = { x: 3.85, z: -3.35 }; // a un paso del frente del mueble: las manos llegan al plato
