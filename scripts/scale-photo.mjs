// Repère la photo « sur la balance » d'un post : le produit posé sur sa boîte, elle-même sur la balance du vendeur.
// On la reconnaît à l'afficheur de la balance : des chiffres vert vif sur un bandeau noir, dans la moitié basse de la photo.
// Mesuré sur les 316 articles du site (décembre 2026) : une telle photo dans 267 posts, la dernière du post 241 fois ;
// pour les autres elle est avant un gros plan (ceinture Hermès : photo 7 sur 9) : la position seule ne suffit donc pas.
import sharp from 'sharp';

const W = 400, H = 300;

/** @param {string|Buffer} file photo du post → true si c'est la photo sur la balance */
export async function onScale(file) {
  const px = await sharp(file).removeAlpha().resize(W, H, { fit: 'fill' }).raw().toBuffer();
  const xs = [], ys = [];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (g > 130 && g - r > 55 && g - b > 15 && b >= r - 10) { xs.push(x); ys.push(y); }
  }
  if (xs.length < 6) return false;
  const pct = (a, p) => { const s = [...a].sort((m, n) => m - n); return s[Math.min(s.length - 1, Math.floor((s.length - 1) * p))]; };
  const x0 = Math.max(0, pct(xs, 0.05) - 5), x1 = Math.min(W - 1, pct(xs, 0.95) + 5);
  const y0 = pct(ys, 0.05), y1 = Math.min(H - 1, pct(ys, 0.95) + 5);
  if (y0 < H * 0.5) return false; // l'afficheur est toujours en bas de la photo
  let dark = 0, all = 0;
  for (let y = Math.max(0, y0 - 5); y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 3;
    all++;
    if ((px[i] + px[i + 1] + px[i + 2]) / 3 < 80) dark++;
  }
  return dark / all >= 0.55;
}

/** Numéros des photos sur la balance parmi inputs = [{ n, path }] (une photo illisible est ignorée). */
export async function scalePhotos(inputs) {
  const out = [];
  for (const i of inputs) { try { if (await onScale(i.path)) out.push(i.n); } catch {} }
  return out;
}

/** Ordre d'essai des photos avec la photo sur la balance en tête (la plus tardive s'il y en a plusieurs) ; inchangé sinon. */
export function scaleFirst(order, scale) {
  const n = (scale || []).at(-1);
  return n ? [n, ...order.filter((x) => x !== n)] : order;
}
