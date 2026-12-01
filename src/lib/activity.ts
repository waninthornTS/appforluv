// บันทึกกิจกรรม: ใคร (ล็อกอินเป็นใคร) ทำอะไร เมื่อไหร่ → ตาราง activity_log ใน Supabase
// ดูได้ที่เว็บหลังบ้าน (appdream → #/admin) · ต้องรัน supabase/admin.sql ก่อน
// ส่งผ่านคิว outbox เดียวกับการซิงก์ (ออฟไลน์ก็ไม่หาย ต่อเน็ตแล้วส่งเอง) — ส่งไม่ผ่านจะไม่ขวางข้อมูลอื่น
import { getMeOrNull } from './auth';
import { uid } from './db';
import { nameOf } from './store';
import { queueLog } from './sync';
import type { CollectionName, Dino, Who } from './types';

export interface LogOpts {
  coll?: CollectionName;
  itemId?: string;
  detail?: Record<string, unknown>;
  /** ระบุเองได้ (เช่น ตอนล็อกอิน/ออก) — ไม่ใส่ = คนที่ล็อกอินอยู่ในเครื่องนี้ */
  who?: Who | null;
  /** กันบันทึกซ้ำถี่ๆ (เช่น แตะไข่รัวๆ) — ภายในเวลานี้บันทึกครั้งเดียว */
  throttleMs?: number;
}

const lastAt = new Map<string, number>();

function device() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/Android/.test(ua)) return 'Android';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows';
  return 'อื่นๆ';
}

export function logActivity(action: string, o: LogOpts = {}) {
  const now = Date.now();
  if (o.throttleMs) {
    const k = `${action}:${o.itemId || ''}`;
    if (now - (lastAt.get(k) ?? 0) < o.throttleMs) return;
    lastAt.set(k, now);
  }
  const who = o.who !== undefined ? o.who : getMeOrNull();
  queueLog({
    id: uid(),
    who,
    who_name: who ? nameOf(who) : null,
    action,
    coll: o.coll ?? null,
    item_id: o.itemId ?? null,
    detail: o.detail ?? {},
    device: device(),
    at: new Date(now).toISOString(),
  }).catch(() => { /* บันทึกไม่ได้ก็ไม่เป็นไร ไม่ให้กระทบการใช้งาน */ });
}

/** บันทึกการเลี้ยงไดโน เช่น logDino('feed', d, { food: 'เนื้อ' }) → action = dino.feed */
export function logDino(action: string, d: Dino, detail: Record<string, unknown> = {}, throttleMs?: number) {
  logActivity(`dino.${action}`, { coll: 'dino', itemId: d.id, detail: { dino: d.name || null, species: d.species, ...detail }, throttleMs });
}

/** สรุปสั้นๆ ว่าบันทึกอะไร (ไม่เก็บเนื้อหาจดหมาย) */
export function summaryOf(rec: Record<string, unknown> | undefined): Record<string, unknown> {
  if (!rec) return {};
  const pick = (k: string) => (typeof rec[k] === 'string' && rec[k] ? (rec[k] as string).slice(0, 80) : undefined);
  const title = pick('title') ?? pick('place') ?? pick('text') ?? pick('name');
  const out: Record<string, unknown> = {};
  if (title) out.title = title;
  for (const k of ['date', 'openDate', 'cat', 'artist'] as const) if (pick(k)) out[k] = pick(k);
  return out;
}
