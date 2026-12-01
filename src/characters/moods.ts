// อารมณ์ของตัวละคร Ploy / Dream ที่ยืนอยู่หน้าแรก — เลือกได้จากเว็บหลังบ้าน (appdream → #/admin/mood)
// รูปเจนด้วย Gemini จากรูปเดิม (scripts/char-moods.mjs) เก็บที่ src/assets/characters/moods/<ploy|dream>-<id>.webp
// 'normal' = รูปเดิม · ไม่มีไฟล์รูปของอารมณ์ไหน แอปจะใช้รูปเดิมแทน
// ต้องตรงกับ appdream/src/admin/moods.js
export const MOODS = [
  { id: 'normal', e: '🙂', label: 'ปกติ', prompt: '' },
  { id: 'love', e: '🥰', label: 'มีความรัก', prompt: 'a dreamy in-love expression: sparkling eyes with tiny heart-shaped highlights, rosy blushing cheeks, a soft happy smile' },
  { id: 'laugh', e: '😆', label: 'หัวเราะ', prompt: 'laughing happily: eyes closed into upward curved crescents, a wide open joyful smile showing a little tongue' },
  { id: 'shy', e: '😳', label: 'เขิน', prompt: 'shy and embarrassed: strong pink blush across the cheeks, a small bashful wobbly smile, eyes glancing to the side' },
  { id: 'sad', e: '😢', label: 'เศร้า', prompt: 'sad: big glossy teary eyes with one small tear drop, eyebrows tilted up in the middle, a small downturned mouth' },
  { id: 'sulky', e: '😤', label: 'งอน', prompt: 'sulking and grumpy: puffed-out cheeks, furrowed eyebrows, pouting pursed lips, slightly narrowed eyes' },
  { id: 'surprised', e: '😲', label: 'ตกใจ', prompt: 'surprised: very wide round eyes, raised eyebrows, a small round open "o" mouth' },
  { id: 'sleepy', e: '😴', label: 'ง่วง', prompt: 'sleepy: drowsy half-closed heavy eyelids, a small yawn with a tiny open mouth' },
] as const;
export type MoodId = (typeof MOODS)[number]['id'];
export const isMood = (x: unknown): x is MoodId => MOODS.some(m => m.id === x);
