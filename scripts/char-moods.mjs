// เจนรูปตัวละคร Ploy / Dream หลายอารมณ์ด้วย Gemini (ใช้รูปเดิมเป็นต้นแบบ เปลี่ยนแค่สีหน้า)
//   → src/assets/characters/moods/<ploy|dream>-<อารมณ์>.webp  (ขนาด/ตำแหน่งเท่ารูปเดิม พื้นหลังโปร่งใส)
//
// ต้องมี .env.local ที่โฟลเดอร์ appforluv:  GEMINI_API_KEY=...   (ห้ามขึ้น GitHub — อยู่ใน .gitignore แล้ว)
// รัน:  node scripts/char-moods.mjs                 ทำทุกตัว ทุกอารมณ์ที่ยังไม่มีไฟล์
//       node scripts/char-moods.mjs dream sad       เฉพาะที่ชื่อมีคำเหล่านี้
//       node scripts/char-moods.mjs --force         เจนใหม่ทับของเดิม
//       node scripts/char-moods.mjs --cut-only      ไม่เรียก Gemini — แค่ตัดพื้นหลังรูปดิบใน scripts/.outfit-raw/char/ ใหม่
//       เปลี่ยนรุ่นโมเดล: GEMINI_IMAGE_MODEL=... (ค่าเริ่มต้น gemini-2.5-flash-image)
// อ่านค่าอารมณ์จาก src/characters/moods.ts (ที่เดียวกับที่แอปใช้)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
try { process.loadEnvFile(`${ROOT}.env.local`); } catch { /* ไม่มีไฟล์ */ }
const KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
const SRC = `${ROOT}src/assets/characters/`;
const RAW = `${ROOT}scripts/.outfit-raw/char/`;
const OUT = `${ROOT}src/assets/characters/moods/`;
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
const force = args.includes('--force'), cutOnly = args.includes('--cut-only');
const filters = args.filter(a => !a.startsWith('--'));

// ดึงรายการอารมณ์จาก moods.ts (ไม่ต้อง build TypeScript)
const moodsSrc = readFileSync(`${ROOT}src/characters/moods.ts`, 'utf8');
const MOODS = [...moodsSrc.matchAll(/\{ id: '([a-z]+)', e: '[^']*', label: '([^']*)', prompt: '([^']*)' \}/g)]
  .map(([, id, label, prompt]) => ({ id, label, prompt })).filter(m => m.prompt);
const WHO = {
  ploy: 'a girl with a black bob haircut and bangs, round glasses, a light blue shirt, blue jeans and a small brown bear-shaped crossbody bag',
  dream: 'a girl with long black hair, a pink dress, hugging a green teddy bear with a shooting-star tummy badge',
};
const BG = { r: 255, g: 0, b: 255 }; // พื้นหลังม่วงแดงสด ไม่มีบนตัวละครเลย (Dream ถือหมีสีเขียว ใช้พื้นเขียวไม่ได้)

const jobs = Object.keys(WHO).flatMap(who => MOODS.map(m => ({ who, m, name: `${who}-${m.id}` })))
  .filter(j => !filters.length || filters.every(f => j.name.includes(f)));
if (!cutOnly && !KEY) { console.error('ไม่พบ GEMINI_API_KEY — ใส่ใน appforluv/.env.local ก่อน'); process.exit(1); }

/** รูปต้นแบบบนพื้นสีเดียว (Gemini อ่านพื้นโปร่งใสไม่ดี) */
async function sourceOnBg(who) {
  const img = sharp(`${SRC}${who}.png`);
  const { width, height } = await img.metadata();
  const pad = Math.round(Math.max(width, height) * 0.12);
  return sharp(await img.png().toBuffer())
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { ...BG, alpha: 1 } })
    .flatten({ background: BG }).png().toBuffer();
}

async function generate(who, mood) {
  const prompt = [
    `This is a cute 3D chibi character: ${WHO[who]}.`,
    `Edit the image so the character's facial expression becomes ${mood.prompt}.`,
    'Keep EVERYTHING else exactly the same: the same character identity, hairstyle, outfit, accessories, body pose, arms, proportions, size, framing, camera angle, lighting and 3D render style.',
    'Only the face (eyes, eyebrows, mouth, cheeks) may change. Full body must stay fully visible, not cropped.',
    'Background: one flat solid pure magenta color (#FF00FF) everywhere, no shadow, no floor, no gradient, no other objects.',
  ].join(' ');
  const body = {
    contents: [{ parts: [{ inline_data: { mime_type: 'image/png', data: (await sourceOnBg(who)).toString('base64') } }, { text: prompt }] }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = json.error?.message || res.statusText;
      if (res.status === 429 || res.status >= 500) { console.warn(`  ลองใหม่ (${res.status}: ${msg})`); await new Promise(r => setTimeout(r, 8000 * attempt)); continue; }
      throw new Error(`${res.status}: ${msg}`);
    }
    const part = json.candidates?.[0]?.content?.parts?.find(p => p.inlineData || p.inline_data);
    const data = part && (part.inlineData || part.inline_data).data;
    if (data) return Buffer.from(data, 'base64');
    console.warn('  ไม่ได้รูปกลับมา ลองใหม่', json.candidates?.[0]?.finishReason || '');
  }
  throw new Error('Gemini ไม่ส่งรูปกลับมา');
}

/** ลบพื้นหลังสีเดียว: เติมจากขอบรูปเข้าไปเฉพาะส่วนที่ต่อกัน (ไม่กินสีบนตัว) + ขอบนุ่ม + ล้างสีม่วงที่ติดขอบ */
async function cutout(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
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
  // ช่องว่างที่ล้อมด้วยตัว (เช่น ระหว่างแขนกับลำตัว) ที่เป็นสีพื้นชัดๆ ก็ลบด้วย
  for (let p = 0; p < w * h; p++) if (!bg[p] && dist(p * 4) < 60) bg[p] = 1;
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (bg[p]) { data[i + 3] = 0; continue; }
    const x = p % w;
    const near = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (p >= w && bg[p - w]) || (p < w * (h - 1) && bg[p + w]);
    if (!near) continue;
    const d = dist(i);
    if (d < SOFT) data[i + 3] = Math.round(255 * Math.max(0.25, (d - HARD) / (SOFT - HARD)));
    // ล้างสีม่วงแดงที่สะท้อนติดขอบ: ลด R/B ส่วนที่เกิน G
    const g = data[i + 1];
    data[i] = Math.min(data[i], Math.max(g + 40, data[i] - 40));
    data[i + 2] = Math.min(data[i + 2], Math.max(g + 40, data[i + 2] - 40));
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
}

/** วางให้ขนาด/ตำแหน่งเท่ารูปเดิม: สูงเท่ากัน ชิดล่าง กึ่งกลาง → webp */
async function fitToOriginal(who, cut) {
  const orig = sharp(`${SRC}${who}.png`);
  const { width: W, height: H } = await orig.metadata();
  const resized = await sharp(cut).resize({ width: W, height: H, fit: 'inside' }).png().toBuffer();
  const m = await sharp(resized).metadata();
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: resized, left: Math.round((W - m.width) / 2), top: H - m.height }])
    .webp({ quality: 90, alphaQuality: 100 }).toBuffer();
}

let ok = 0, fail = 0;
for (const { who, m, name } of jobs) {
  const out = `${OUT}${name}.webp`, raw = `${RAW}${name}.png`;
  if (existsSync(out) && !force && !cutOnly) { console.log(`ข้าม ${name} (มีแล้ว — ใช้ --force เพื่อเจนใหม่)`); continue; }
  try {
    if (!cutOnly) {
      console.log(`เจน ${name} (${m.label}) ...`);
      writeFileSync(raw, await generate(who, m));
    } else if (!existsSync(raw)) continue;
    writeFileSync(out, await fitToOriginal(who, await cutout(readFileSync(raw))));
    console.log(`  ✓ ${out.replace(ROOT, '')}`);
    ok++;
  } catch (e) {
    console.error(`  ✗ ${name}: ${e.message}`);
    fail++;
  }
}
console.log(`เสร็จ ${ok} รูป${fail ? ` · ไม่สำเร็จ ${fail}` : ''}`);
if (fail) process.exit(1);
