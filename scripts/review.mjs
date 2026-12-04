// Contrôle visuel des couvertures par Claude (demande de Vytoxx du 04/12/2026 : chaque couverture est regardée, plus
// aucune ne reste en ligne sans avoir été vue). Le robot choisit et détoure seul ; ce script dit quelles couvertures
// n'ont jamais été regardées, ou ont été refaites depuis, et fabrique les planches à regarder.
//   node scripts/review.mjs liste            → articles à contrôler
//   node scripts/review.mjs planches <dossier> → une image par groupe de 6 : couverture puis toutes les photos du post
//   node scripts/review.mjs vu <id…|tout>    → marque comme contrôlées (data/reviewed.json) les couvertures actuelles
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const FILE = path.join(ROOT, 'data', 'reviewed.json');
const json = async (f, d) => JSON.parse(await readFile(f, 'utf8').catch(() => d));

/** Empreinte de la couverture affichée : change dès que le robot la refait. Sans couverture : la photo d'origine montrée. */
export async function coverKey(a, root = ROOT) {
  if (!a.cover) return `origine:${a.front || 1}`;
  try { return createHash('sha1').update(await readFile(path.join(root, a.cover))).digest('hex').slice(0, 12); } catch { return 'manquante'; }
}

/** Articles visibles sur le site (ni masqués, ni doublons, ni indisponibles). */
export const shown = (articles, prices) => articles.filter((a) => !a.hidden && !a.dupOf && !prices?.items?.[a.id]?.off);

/** Articles dont la couverture actuelle n'a pas été regardée : [{ a, key }]. */
export async function pending(articles, prices, reviewed, keyOf = coverKey) {
  const out = [];
  for (const a of shown(articles, prices)) { const key = await keyOf(a); if (reviewed?.[a.id] !== key) out.push({ a, key }); }
  return out.sort((x, y) => y.a.id - x.a.id);
}

async function sheets(list, dir) {
  const { default: sharp } = await import('sharp');
  await mkdir(dir, { recursive: true });
  const H = 190, W = 2000, files = [];
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  for (let p = 0; p < list.length; p += 6) {
    const rows = list.slice(p, p + 6), parts = [];
    let svg = '';
    for (const [r, { a }] of rows.entries()) {
      const y = r * (H + 22);
      svg += `<text x="4" y="${y + 15}" font-size="14" font-family="sans-serif">${esc(`${a.id} ${a.title} | ${a.category} | couverture = photo ${a.coverFrom ?? `${a.front} (non détourée)`}`)}</text>`;
      let x = 0;
      if (a.cover) {
        const c = await sharp(path.join(ROOT, a.cover)).resize({ width: 150, height: H, fit: 'contain', background: '#cdcdd2' }).flatten({ background: '#cdcdd2' }).png().toBuffer();
        parts.push({ input: c, left: 0, top: y + 22 });
      }
      x = 160;
      for (const [i, ph] of a.photos.slice(0, 10).entries()) {
        const t = await sharp(path.join(ROOT, ph)).resize({ height: H, width: 260, fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
        if (x + t.info.width > W) break;
        parts.push({ input: t.data, left: x, top: y + 22 });
        svg += `<rect x="${x}" y="${y + 22}" width="18" height="18" fill="#ff0"/><text x="${x + 4}" y="${y + 36}" font-size="14" font-family="sans-serif">${i + 1}</text>`;
        x += t.info.width + 5;
      }
    }
    const height = rows.length * (H + 22);
    parts.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}">${svg}</svg>`), left: 0, top: 0 });
    const out = path.join(dir, `controle-${String(p / 6 + 1).padStart(2, '0')}.png`);
    await sharp({ create: { width: W, height, channels: 3, background: '#ffffff' } }).composite(parts).png().toFile(out);
    files.push(out);
  }
  return files;
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  const { articles = [] } = await json(path.join(ROOT, 'data', 'articles.json'), '{}');
  const prices = await json(path.join(ROOT, 'data', 'prices.json'), '{}');
  const reviewed = await json(FILE, '{}');
  const todo = await pending(articles, prices, reviewed);
  if (cmd === 'vu') {
    const all = args.includes('tout'), ids = new Set(args.map(Number));
    const next = {};
    // on ne garde que les articles encore sur le site
    for (const a of shown(articles, prices)) {
      const key = await coverKey(a);
      if (all || ids.has(a.id)) next[a.id] = key; else if (reviewed[a.id]) next[a.id] = reviewed[a.id];
    }
    await writeFile(FILE, JSON.stringify(next, null, 0).replace(/,"/g, ',\n"') + '\n');
    console.log(`${all ? Object.keys(next).length : ids.size} couverture(s) marquée(s) comme contrôlée(s)`);
  } else if (cmd === 'planches') {
    const files = await sheets(todo, args[0] || path.join(ROOT, '.controle'));
    console.log(`${todo.length} couverture(s) à contrôler${files.length ? ` :\n${files.join('\n')}` : ''}`);
  } else {
    console.log(`${todo.length} couverture(s) à contrôler`);
    for (const { a } of todo) console.log(`  ${a.id} ${a.title} (${a.category}, photo ${a.coverFrom ?? `${a.front} non détourée`})`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
