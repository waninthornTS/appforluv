// แต่งตัว Ploy / Dream ที่หน้าแรก — 2 ช่องที่ใส่คู่กันได้: ชุด (body) + หัว (head = หมวก/ทรงผม)
// รูปตัวละครแต่งตัวเจนจาก Gemini (scripts/char-hat.mjs) เก็บที่ src/assets/characters/hats/<ploy|dream>-<ชื่อรูป>.webp
//   ชื่อรูป: <ชุด> | <หัว> | <ชุด>_<หัว>  เช่น outfit-santa, hat-santa, outfit-santa_hat-santa
//   พร้อม char-hats.json (ตำแหน่ง/ขนาดเทียบกับรูปเดิม) — ใส่แล้วบันทึกในเครื่องนี้ (localStorage)
import { useEffect, useState, type CSSProperties } from 'react';
import { createStore, useStore } from '../lib/signal';
import META_JSON from './char-hats.json';
import type { CharKey } from './svg';

export type Slot = 'body' | 'head';
export interface CharItem { id: string; slot: Slot; name: string; emoji: string }
export const SLOT_NAME: Record<Slot, string> = { body: '👗 ชุด', head: '🎩 หัว' };
export const CHAR_ITEMS: CharItem[] = [
  { id: 'outfit-santa', slot: 'body', name: 'ชุดซานต้า', emoji: '🎅' },
  { id: 'outfit-dino', slot: 'body', name: 'ชุดไดโนเสาร์', emoji: '🦖' },
  { id: 'hat-santa', slot: 'head', name: 'หมวกซานต้า', emoji: '🎄' },
  { id: 'hair-pigtails', slot: 'head', name: 'มัดจุกสองข้าง', emoji: '🎀' },
];
const NAME: Record<string, string> = Object.fromEntries(CHAR_ITEMS.map(i => [i.id, i.name]));
export const itemName = (id: string) => NAME[id] || id;

const files = import.meta.glob<string>('../assets/characters/hats/*.webp', { eager: true, query: '?url', import: 'default' });
const URLS: Record<string, string> = Object.fromEntries(Object.entries(files).map(([p, u]) => [p.split('/').pop()!.replace('.webp', ''), u]));
/** w,h = ขนาดรูปแต่งตัว · bw,bh = ขนาดรูปเดิม · ox,oy = มุมซ้ายบนของรูปเดิมในรูปแต่งตัว */
interface Meta { w: number; h: number; bw: number; bh: number; ox: number; oy: number }
const META = META_JSON as Record<string, Meta>;

export interface Worn { body?: string; head?: string }
const KEY = 'charWear';
function read(): Partial<Record<CharKey, Worn>> {
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (cur) return cur;
    const old = JSON.parse(localStorage.getItem('charHats') || '{}'); // ของรุ่นก่อน: หัวอย่างเดียว
    return Object.fromEntries(Object.entries(old).map(([k, v]) => [k, { head: v as string }]));
  } catch { return {}; }
}
const store = createStore<Partial<Record<CharKey, Worn>>>(read());
const EMPTY: Worn = {};
export const useWorn = (who: CharKey): Worn => useStore(store)[who] || EMPTY;
export function setWorn(who: CharKey, slot: Slot, id?: string) {
  const all = { ...store.get() };
  const w = { ...(all[who] || {}) };
  if (id) w[slot] = id; else delete w[slot];
  all[who] = w;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* ไม่เป็นไร */ }
  store.set(all);
}

/** ชื่อรูปที่ตรงกับที่ใส่อยู่ — ชุด+หัว ถ้าไม่มีรูปคู่นั้น ใช้ชุดอย่างเดียว หรือหัวอย่างเดียวแทน */
export function imageKey(who: CharKey, w: Worn): string | undefined {
  const tries = [w.body && w.head && `${w.body}_${w.head}`, w.body, w.head];
  return tries.find((k): k is string => !!k && !!URLS[`${who}-${k}`] && !!META[`${who}-${k}`]);
}
/** รูปที่ใส่ชุดนี้ได้ครบทุกชิ้นไหม (ใช้บอกว่ายังเจนไม่ครบ) */
export const hasCombo = (who: CharKey, w: Worn) => !!imageKey(who, w) && imageKey(who, w) === [w.body, w.head].filter(Boolean).join('_');

/** รูป + สไตล์ของตัวละครแต่งตัว — ตัวเท่าเดิม ยืนที่เดิม (หมวกยื่นขึ้นไปเหนือกรอบเดิมได้) · boxW/boxH = กรอบที่ใช้แสดงรูปเดิม */
export function wearImage(who: CharKey, w: Worn, boxW = 140, boxH = 188): { src: string; style: CSSProperties } | undefined {
  const k0 = imageKey(who, w);
  if (!k0) return undefined;
  const key = `${who}-${k0}`, m = META[key], k = Math.min(boxH / m.bh, boxW / m.bw);
  return {
    src: URLS[key],
    style: { width: m.w * k, height: m.h * k, maxWidth: 'none', objectFit: 'fill', marginTop: -m.oy * k, marginLeft: (boxW - m.bw * k) / 2 - m.ox * k },
  };
}

/** เหมือน wearImage แต่รอให้รูปโหลดเสร็จก่อนค่อยสลับ — ระหว่างรอยังเห็นรูปเดิม (หรือตัวปกติ) ไม่ใช่ที่ว่างเปล่า */
export function useWearImage(who: CharKey, w: Worn, boxW = 140, boxH = 188) {
  const target = wearImage(who, w, boxW, boxH);
  const [shown, setShown] = useState<typeof target>();
  const src = target?.src;
  useEffect(() => {
    if (!src) { setShown(undefined); return; }
    let on = true, timer: ReturnType<typeof setTimeout> | undefined;
    // โหลดไม่ขึ้น (เน็ตมือถือสะดุด) → ลองใหม่ด้วย URL ที่ต่างออกไปสูงสุด 4 ครั้ง ไม่ให้ค้างเป็นรูปแตก
    const tryLoad = (n: number) => {
      const url = n ? `${src}${src.includes('?') ? '&' : '?'}r=${n}` : src;
      const im = new Image();
      im.onload = () => { if (on) setShown({ ...wearImage(who, w, boxW, boxH)!, src: url }); };
      im.onerror = () => { if (on && n < 4) timer = setTimeout(() => tryLoad(n + 1), 600 * (n + 1)); };
      im.src = url;
    };
    tryLoad(0);
    return () => { on = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, who, boxW, boxH]);
  return src ? shown : undefined; // รอโหลดอยู่/โหลดพลาด → ยังเห็นรูปล่าสุดที่โหลดสำเร็จ (หรือตัวปกติ)
}

// รูปตัวอย่างของชิ้นนั้น (ในตู้) — รูปชิ้นเดี่ยวๆ ไม่มีคนใส่ (src/assets/outfits/<id>.webp, ทำด้วย scripts/item-thumb.mjs)
const THUMBS = import.meta.glob<string>('../assets/outfits/*.webp', { eager: true, query: '?url', import: 'default' });
const THUMB: Record<string, string> = Object.fromEntries(Object.entries(THUMBS).map(([p, u]) => [p.split('/').pop()!.replace('.webp', ''), u]));
export const itemThumb = (id: string) => THUMB[id];
