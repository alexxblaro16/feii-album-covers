// D8: la ruta ya no muestra portadas comerciales, tampoco enlazadas desde Apple
// (enlazar una imagen también la expone en la exposición). Las fundas se quedan
// con su diseño propio y el monitor, con el directo de la cámara del trípode.
// Se mantiene la función para que quien la llama no cambie.

/** Antes pedía la portada a Apple Music; ahora siempre resuelve null. */
export function loadCover() {
  return Promise.resolve(null);
}
