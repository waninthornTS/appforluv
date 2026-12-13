// รูป Ploy / Dream ใส่หมวก (เจนจาก Gemini) → ลบพื้นหลัง → ปรับให้ตัวทับรูปเดิมพอดี → src/assets/characters/hats/<ploy|dream>-<id หมวก>.webp
//   node scripts/char-hat.mjs --source          สร้างรูปต้นแบบบนพื้นม่วงแดง (#FF00FF) ไว้ส่งให้ Gemini → scripts/.outfit-raw/char/<ploy|dream>-source.png
//   (เจนใน Gemini แล้วบันทึกเป็น scripts/.outfit-raw/char/<ploy|dream>--<id หมวก>.png เช่น ploy--hat-santa.png)
//   node scripts/char-hat.mjs [ชื่อ]            ลบพื้นหลัง + จัดตำแหน่ง + เขียน src/characters/char-hats.json
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = `${ROOT}src/assets/characters/`;
const RAW = `${ROOT}scripts/.outfit-raw/char/`;
const OUT = `${SRC}hats/`;
const META = `${ROOT}src/characters/char-hats.json`;
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });
const BG = { r: 255, g: 0, b: 255 };

if (process.argv.includes('--source')) {
  for (const who of ['ploy', 'dream']) {
    const img = sharp(`${SRC}${who}.png`);
    const { width, height } = await img.metadata();
    const pad = Math.round(Math.max(width, height) * 0.12);
    const buf = await sharp(await img.png().toBuffer()).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { ...BG, alpha: 1 } }).flatten({ background: BG }).png().toBuffer();
    writeFileSync(`${RAW}${who}-source.png`, buf);
    console.log(`✓ ${RAW}${who}-source.png`);
  }
  process.exit(0);
}

/** ลบพื้นหลังสีเดียวจากขอบรูป (ไม่กินสีบนตัว) + ขอบนุ่ม + ล้างสีม่วงที่ติดขอบ — เหมือน char-moods.mjs */
async function cutout(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const edge = [];
  for (let x = 0; x < w; x += 2) edge.push(x * 4, ((h - 1) * w + x) * 4);
  for (let y = 0; y < h; y += 2) edge.push(y * w * 4, (y * w + w - 1) * 4);
  const med = c => edge.map(i => data[i + c]).sort((a, b) => a - b)[edge.length >> 1];
  const key = [med(0), med(1), med(2)];
  const dist = i => Math.hypot(data[i] - key[0], data[i + 1] - key[1], data[i + 2] - key[2]);
  const HARD = 110, SOFT = 190;
  const bg = new Uint8Array(w * h);
  const st = [];
  for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
  while (st.length) {
    const p = st.pop();
    if (bg[p] || dist(p * 4) > HARD) continue;
    bg[p] = 1;
    const x = p % w;
    if (x > 0) st.push(p - 1); if (x < w - 1) st.push(p + 1);
    if (p >= w) st.push(p - w); if (p < w * (h - 1)) st.push(p + w);
  }
  for (let p = 0; p < w * h; p++) if (!bg[p] && dist(p * 4) < 60) bg[p] = 1;
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (bg[p]) { data[i + 3] = 0; continue; }
    const x = p % w;
    const near = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (p >= w && bg[p - w]) || (p < w * (h - 1) && bg[p + w]);
    if (!near) continue;
    const d = dist(i);
    if (d < SOFT) data[i + 3] = Math.round(255 * Math.max(0.25, (d - HARD) / (SOFT - HARD)));
    const g = data[i + 1];
    data[i] = Math.min(data[i], Math.max(g + 40, data[i] - 40));
    data[i + 2] = Math.min(data[i + 2], Math.max(g + 40, data[i + 2] - 40));
  }
  const trimmed = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
  return sharp(trimmed).raw().toBuffer({ resolveWithObject: true });
}
const box = ({ data, info: { width: w, height: h } }) => {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
};
function band(img, yFrom, yTo) {
  const { data, info: { width: w } } = img;
  let a = Infinity, b = -1;
  for (let y = Math.max(0, Math.floor(yFrom)); y <= Math.floor(yTo); y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 40) { if (x < a) a = x; if (x > b) b = x; }
  return { width: Math.max(1, b - a + 1), center: (a + b) / 2 };
}

const meta = existsSync(META) ? JSON.parse(readFileSync(META, 'utf8')) : {};
const filter = process.argv[2];
const raws = readdirSync(RAW).filter(f => /^(ploy|dream)--.+\.(png|jpe?g|webp)$/i.test(f) && (!filter || f.includes(filter)));
if (!raws.length) console.log(`ยังไม่มีรูปใน ${RAW} (ตั้งชื่อแบบ ploy--hat-santa.png)`);

for (const f of raws) {
  const [who, id] = f.replace(/\.(png|jpe?g|webp)$/i, '').split('--');
  try {
    const base = await sharp(`${SRC}${who}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const bb = box(base), bodyH = bb.y1 - bb.y0, BAND = +process.env.BAND || .5; // รูปที่หัว/ฮู้ดกว้างผิดปกติ ใช้ BAND=0.3 (เทียบเฉพาะลำตัวช่วงล่าง)
    const bBand = band(base, bb.y1 - bodyH * BAND, bb.y1);
    const dr = await cutout(`${RAW}${f}`), dh = dr.info.height;
    // ย่อ/ขยายให้ช่วงลำตัวล่าง (ไม่มีหมวก) กว้างเท่ารูปเดิม
    let k = (bb.x1 - bb.x0) / dr.info.width;
    for (let i = 0; i < 6; i++) k = bBand.width / band(dr, dh - (bodyH * BAND) / k, dh - 1).width;
    const dBand = band(dr, dh - (bodyH * BAND) / k, dh - 1);
    const W = Math.round(dr.info.width * k), H = Math.round(dh * k);
    const left = Math.round(bBand.center - dBand.center * k), top = Math.round(bb.y1 + 1 - H);
    const minX = Math.min(0, left), minY = Math.min(0, top);
    const cw = Math.max(base.info.width, left + W) - minX, ch = Math.max(base.info.height, top + H) - minY;
    const scaled = await sharp(dr.data, { raw: dr.info }).resize(W, H).png().toBuffer();
    const out = await sharp({ create: { width: cw, height: ch, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: scaled, left: left - minX, top: top - minY }]).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
    const key = `${who}-${id}`;
    writeFileSync(`${OUT}${key}.webp`, out);
    meta[key] = { w: cw, h: ch, bw: base.info.width, bh: base.info.height, ox: -minX, oy: -minY };
    console.log(`✓ ${key} (${cw}×${ch}, ${(out.length / 1024).toFixed(0)} KB, ${k.toFixed(2)}×)`);
  } catch (e) { console.error(`✗ ${f}: ${e.message}`); }
}
writeFileSync(META, JSON.stringify(Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
