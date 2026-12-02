// แทนที่รูปไดโน (ท่าปกติ/ท่าอื่น) ด้วยรูปที่เจนใหม่จาก Gemini บนพื้นเขียวสด (#00FF00)
//   วางรูปดิบไว้ที่ scripts/.outfit-raw/dino-base/<ชื่อรูปเดิม>.png  เช่น diplo-adult.png, diplo-blink.png
//   รัน  node scripts/dino-base.mjs            ทำทุกรูปที่วางไว้
//        node scripts/dino-base.mjs diplo      เฉพาะชื่อที่มีคำนี้
// ผลลัพธ์: src/assets/dino/<ชื่อ>.webp — กว้างเท่ารูปเดิม (ตัดขอบว่าง ลบพื้นเขียว) ทับไฟล์เดิม
// ท่าอื่น (blink happy eat sleep ...) ที่เจนพร้อม <พันธุ์>-adult ในรอบเดียวกัน จะใช้มาตราส่วนเดียวกับ <พันธุ์>-adult ตัวไดโนจะได้ขนาดเท่ากันทุกท่า
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false); // Windows: ไม่ให้ sharp ถือไฟล์เดิมค้างไว้ ตอนเขียนทับจะได้ไม่ error

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const RAW = `${ROOT}scripts/.outfit-raw/dino-base/`;
const OUT = `${ROOT}src/assets/dino/`;
mkdirSync(RAW, { recursive: true });
const filter = process.argv[2];

/** ลบพื้นเขียว: เติมจากขอบเฉพาะส่วนที่ต่อกัน + ช่องเขียวชัดๆ ที่ล้อมด้วยตัว + ขอบนุ่ม + ล้างเงาเขียว → RGBA ตัดขอบแล้ว */
async function cutout(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const edge = [];
  for (let x = 0; x < w; x += 2) edge.push(x * 4, ((h - 1) * w + x) * 4);
  for (let y = 0; y < h; y += 2) edge.push(y * w * 4, (y * w + w - 1) * 4);
  const med = c => edge.map(i => data[i + c]).sort((a, b) => a - b)[edge.length >> 1];
  const key = [med(0), med(1), med(2)];
  const dist = i => Math.hypot(data[i] - key[0], data[i + 1] - key[1], data[i + 2] - key[2]);
  const HARD = 100, SOFT = 170;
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
    // ล้างเงาสีเขียวที่สะท้อนติดตัว
    if (data[i + 1] > Math.max(data[i], data[i + 2])) data[i + 1] = Math.max(data[i], data[i + 2]);
    const x = p % w;
    const near = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (p >= w && bg[p - w]) || (p < w * (h - 1) && bg[p + w]);
    if (near) { const d = dist(i); if (d < SOFT) data[i + 3] = Math.round(255 * Math.max(.25, (d - HARD) / (SOFT - HARD))); }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
}

const raws = readdirSync(RAW).filter(f => /\.(png|jpe?g|webp)$/i.test(f) && (!filter || f.includes(filter)))
  // ท่าปกติ (-adult/-teen/-baby) ก่อน ท่าอื่นจะได้ใช้มาตราส่วนเดียวกัน
  .sort((a, b) => Number(/-(adult|teen|baby)\./.test(b)) - Number(/-(adult|teen|baby)\./.test(a)));
if (!raws.length) console.log(`ยังไม่มีรูปใน ${RAW}`);
const scaleOf = {}; // พันธุ์ → มาตราส่วนที่ใช้กับท่าปกติ (สำหรับท่า blink ให้ทับกันพอดี)

for (const f of raws) {
  const name = f.replace(/\.(png|jpe?g|webp)$/i, '');
  const species = name.split('-')[0];
  const orig = `${OUT}${name}.webp`;
  const W0 = existsSync(orig) ? (await sharp(orig).metadata()).width : 560;
  const cut = await cutout(`${RAW}${f}`);
  const m = await sharp(cut).metadata();
  const k = !/-(adult|teen|baby)$/.test(name) && scaleOf[species] ? scaleOf[species] : W0 / m.width;
  if (/-adult$/.test(name)) scaleOf[species] = k;
  const out = await sharp(cut).resize(Math.round(m.width * k), Math.round(m.height * k)).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toBuffer();
  writeFileSync(orig, out);
  const o = await sharp(out).metadata();
  console.log(`✓ ${name}.webp (${o.width}×${o.height}, ${(out.length / 1024).toFixed(0)} KB)`);
}
