// รูปตัวอย่างของแต่ละชิ้นในตู้แต่งตัว Ploy/Dream (ตัวชุด/หมวกเดี่ยวๆ ไม่มีคนใส่) → ลบพื้นหลังสีม่วงแดง → src/assets/outfits/<id>.webp
//   เจนใน Gemini บนพื้น #FF00FF แล้วบันทึกเป็น scripts/.outfit-raw/item/<id>.jpg (เช่น outfit-santa.jpg)  แล้วรัน: node scripts/item-thumb.mjs
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const RAW = `${ROOT}scripts/.outfit-raw/item/`, OUT = `${ROOT}src/assets/outfits/`;
mkdirSync(RAW, { recursive: true });
const filter = process.argv[2];

async function cutout(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const edge = [];
  for (let x = 0; x < w; x += 2) edge.push(x * 4, ((h - 1) * w + x) * 4);
  for (let y = 0; y < h; y += 2) edge.push(y * w * 4, (y * w + w - 1) * 4);
  const med = c => edge.map(i => data[i + c]).sort((a, b) => a - b)[edge.length >> 1];
  const key = [med(0), med(1), med(2)];
  const dist = i => Math.hypot(data[i] - key[0], data[i + 1] - key[1], data[i + 2] - key[2]);
  const HARD = 110, SOFT = 190, bg = new Uint8Array(w * h), st = [];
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
  for (let p = 0; p < w * h; p++) if (!bg[p] && dist(p * 4) < 60) bg[p] = 1; // ช่องที่ล้อมด้วยตัวชิ้นงาน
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
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
}

for (const f of readdirSync(RAW).filter(f => /\.(png|jpe?g|webp)$/i.test(f) && (!filter || f.includes(filter)))) {
  const id = f.replace(/\.[^.]+$/, '');
  try {
    const out = await sharp(await cutout(RAW + f)).resize({ width: 360, height: 300, fit: 'inside', withoutEnlargement: true }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
    writeFileSync(`${OUT}${id}.webp`, out);
    console.log(`✓ ${id} (${(out.length / 1024).toFixed(0)} KB)`);
  } catch (e) { console.error(`✗ ${f}: ${e.message}`); }
}
