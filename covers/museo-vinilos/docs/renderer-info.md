# renderer.info — museo-vinilos

Escena (2026-11-30): sala «Winter Loft» de noche en `room.glb` (108 625 triángulos, 8,5 MB, texturas JPEG), mueble de discos con tocadiscos, estante con 8 fundas (cada una con un plano de relieve), 2 lámparas de pie, 7 luces puntuales (las dos de pie y cinco en las lámparas que trae el modelo), brazo de Steve y, durante la secuencia, el disco y partículas. Los materiales de la sala pasan de unlit a estándar al cargar. Sin luz de entorno ni sombras. DPR tope 1,25. Un pase de bloom suave en modo completo.

Techo del curso, cualquier escena: escritorio ≤ 200 calls, móvil ≤ 80.

Medir: abrir `/covers/museo-vinilos?budget`.

| Run | Machine, date | Shadows | calls | triangles | geometries | textures | Accepted |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Vista de entrada, fotograma completo con bloom | Chromium headless, WebGL por software (SwiftShader), VPS, 1440×900, 2026-11-30 | off | 56 | 51 901 | 42 | 47 | escritorio y móvil, por conteo |
| Secuencia, tres muestras | igual | off | 28 a 35 | 28 500 a 42 720 | 47 a 50 | 52 a 54 | escritorio y móvil, por conteo |
| fps | **sin medir** en esta versión | — | — | — | — | — | — |

Los conteos de la secuencia son tres muestras, no un máximo. Con WebGL por software el panel marcó 1 fps: no sirve como medida de rendimiento. **Sin medir:** fps con GPU real, un portátil con GPU integrada y un móvil. La sala ahora usa 7 luces puntuales sobre materiales estándar, así que las medidas de fps, memoria y texturas hechas con la sala anterior (historial de git de este archivo) no valen para esta.

Adaptación automática de calidad: si el equipo da menos de 38 fps sostenidos, apaga primero el bloom y luego baja la resolución. No se ha probado en un equipo lento real.
