// แต่งตัว Ploy / Dream ที่หน้าแรก — 2 ช่องที่ใส่คู่กันได้: ชุด (body) + หัว (head = หมวก/ทรงผม)
// รูปตัวละครแต่งตัวเจนจาก Gemini (scripts/char-hat.mjs) เก็บที่ src/assets/characters/hats/<ploy|dream>-<ชื่อรูป>.webp
//   ชื่อรูป: <ชุด> | <หัว> | <ชุด>_<หัว>  เช่น outfit-santa, hat-santa, outfit-santa_hat-santa
//   พร้อม char-hats.json (ตำแหน่ง/ขนาดเทียบกับรูปเดิม)
//   ที่ใส่อยู่เก็บเป็นรายการเดียว (settings / char-wear) ซิงก์ให้ทั้งสองเครื่องเห็นตรงกัน + สำเนาใน localStorage ไว้เปิดแอปแล้วเห็นทันที/ใช้ตอนออฟไลน์
import { useEffect, useState, type CSSProperties } from 'react';
import { createStore, onDataChange, useStore } from '../lib/signal';
import { coll } from '../lib/store';
import { pull } from '../lib/sync';
import type { Base } from '../lib/types';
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
type Wear = Partial<Record<CharKey, Worn>>;
interface WearDoc extends Base { wear: Wear }
const KEY = 'charWear';
const WEAR_ID = 'char-wear';
function read(): Wear {
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (cur) return cur;
    const old = JSON.parse(localStorage.getItem('charHats') || '{}'); // ของรุ่นก่อน: หัวอย่างเดียว
    return Object.fromEntries(Object.entries(old).map(([k, v]) => [k, { head: v as string }]));
  } catch { return {}; }
}
const store = createStore<Wear>(read());
const EMPTY: Worn = {};
export const useWorn = (who: CharKey): Worn => useStore(store)[who] || EMPTY;

const same = (x: Wear, y: Wear) => JSON.stringify(x) === JSON.stringify(y);
function apply(w: Wear) {
  if (same(w, store.get())) return;
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* ไม่เป็นไร */ }
  store.set(w);
}
const loadDoc = async () => (await coll.get('settings', WEAR_ID)) as unknown as WearDoc | undefined;
async function saveDoc(wear: Wear) {
  await coll.save('settings', { id: WEAR_ID, createdAt: 0, updatedAt: 0, wear } as never, { log: false });
}

/** อ่านจากฐานข้อมูล (ซิงก์จากอีกเครื่อง) มาใช้ — ถ้ายังไม่เคยมีในฐานข้อมูลแต่เครื่องนี้ใส่ไว้แล้ว ส่งของเครื่องนี้ขึ้นไปเป็นค่าเริ่มต้น */
async function fromDb() {
  try {
    const rec = await loadDoc();
    if (rec?.wear) apply(rec.wear);
    else if (Object.keys(store.get()).length) await saveDoc(store.get());
  } catch { /* ไม่เป็นไร ใช้ของในเครื่องต่อ */ }
}
onDataChange(() => { fromDb(); });
fromDb();

let saving: Promise<unknown> = Promise.resolve();
export function setWorn(who: CharKey, slot: Slot, id?: string) {
  const edit = (all: Wear): Wear => {
    const next = { ...all }, w = { ...(next[who] || {}) };
    if (id) w[slot] = id; else delete w[slot];
    next[who] = w;
    return next;
  };
  apply(edit(store.get())); // ให้เห็นทันที
  // บันทึกขึ้นฐานข้อมูล: ดึงของล่าสุดก่อน แล้วใส่เฉพาะที่เปลี่ยนลงไป — กันทับสิ่งที่อีกเครื่องเพิ่งเปลี่ยน (เช่น เราเปลี่ยนของ Ploy พร้อมกับที่อีกคนเปลี่ยนของ Dream)
  saving = saving.then(async () => {
    try {
      await Promise.race([pull().catch(() => undefined), new Promise(r => setTimeout(r, 3000))]);
      const latest = (await loadDoc())?.wear ?? store.get();
      const merged = edit(latest);
      await saveDoc(merged);
      apply(merged);
    } catch { /* ออฟไลน์ ฯลฯ — ค่าในเครื่องยังอยู่ */ }
  });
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
