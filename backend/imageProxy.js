// Miniatures des photos de la Boutique UK.
// Les photos d'origine des boutiques sont très lourdes (jusqu'à 2600 px et 800 Ko, en WebP ou PNG) :
// sur téléphone, elles restaient vides le temps du chargement, voire ne s'affichaient pas.
// Le serveur les télécharge une fois, les réduit à 800 px en JPEG (≈ 50 Ko, lisible partout)
// et les garde sur le disque (dossier .image-cache, non versionné).
//
// Seules les photos des articles déjà connus sont servies (pas d'URL libre) : le serveur
// ne peut pas être utilisé pour télécharger n'importe quoi.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const CACHE_DIR = path.join(__dirname, '.image-cache');
const MAX_SIZE = 800;
const TIMEOUT_MS = 15000;

fs.mkdirSync(CACHE_DIR, { recursive: true });

const pending = new Map(); // évite de traiter deux fois la même image en parallèle

async function buildThumbnail(sourceUrl, file) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(sourceUrl, { signal: controller.signal });
    if (!response.ok) throw new Error(`image ${response.status}`);
    const input = Buffer.from(await response.arrayBuffer());
    const output = await sharp(input)
      .rotate() // respecte l'orientation de la photo
      .resize(MAX_SIZE, MAX_SIZE, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }) // fond blanc pour les PNG transparents
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    await fs.promises.writeFile(file, output);
    return output;
  } finally {
    clearTimeout(timer);
  }
}

// Renvoie la miniature (Buffer JPEG) d'une URL d'image d'origine.
async function getThumbnail(sourceUrl) {
  const hash = crypto.createHash('sha1').update(sourceUrl).digest('hex');
  const file = path.join(CACHE_DIR, `${hash}.jpg`);
  try {
    return await fs.promises.readFile(file);
  } catch {
    // pas encore en cache
  }
  if (!pending.has(hash)) {
    pending.set(hash, buildThumbnail(sourceUrl, file).finally(() => pending.delete(hash)));
  }
  return pending.get(hash);
}

module.exports = { getThumbnail };
