// ข้อมูลของเรา + collections แบบ reactive (บันทึกแล้วทุกหน้าที่ใช้ข้อมูลนั้นอัปเดตเอง)
import { useEffect, useState } from 'react';
import { logActivity, summaryOf } from './activity';
import { db, uid } from './db';
import { notifyChange, useDataVersion } from './signal';
import { queueDelete, queueUpsert } from './sync';
import type { Base, CollectionName, Collections } from './types';

// บันทึกไว้ในโค้ดเลย ไม่ต้องกรอกเอง
export const PROFILE = {
  nameA: 'Ploy', // ใส่แว่น ยืนซ้าย
  nameB: 'Dream', // กอดตุ๊กตาหมี ยืนขวา
  startDate: '2026-08-22', // วันครบรอบ
  birthA: '1997-11-04',
  birthB: '2001-08-18',
} as const;
export const nameOf = (who: 'A' | 'B') => (who === 'A' ? PROFILE.nameA : PROFILE.nameB);

export { notifyChange, useDataVersion };

/** โหลดทั้ง collection และโหลดใหม่อัตโนมัติเมื่อมีการบันทึก (undefined = กำลังโหลด) */
export function useCollection<N extends CollectionName>(name: N): Collections[N][] | undefined {
  const v = useDataVersion();
  const [items, setItems] = useState<Collections[N][]>();
  useEffect(() => {
    let alive = true;
    db.all<Collections[N]>(name).then(rows => { if (alive) setItems(rows); });
    return () => { alive = false; };
  }, [name, v]);
  return items;
}

/** โหลดรายการเดียว (null = ไม่พบ / ถูกลบแล้ว, undefined = กำลังโหลด) */
export function useItem<N extends CollectionName>(name: N, id: string): Collections[N] | null | undefined {
  const v = useDataVersion();
  const [item, setItem] = useState<Collections[N] | null>();
  useEffect(() => {
    let alive = true;
    db.get<Collections[N]>(name, id).then(r => { if (alive) setItem(r ?? null); });
    return () => { alive = false; };
  }, [name, id, v]);
  return item;
}

// พวกนี้ไม่บันทึก log อัตโนมัติ: ไดโนบันทึกเองแยกตามแอ็กชัน (ให้อาหาร/อาบน้ำ/...) เพราะมีบันทึกเบื้องหลังบ่อย
const NO_AUTO_LOG: CollectionName[] = ['dino', 'spotify', 'settings'];
/** log = ชื่อแอ็กชันที่จะบันทึก (ไม่ใส่ = <coll>.create / <coll>.update / <coll>.delete), false = ไม่บันทึก */
export interface SaveOpts { log?: string | false; detail?: Record<string, unknown> }

export const coll = {
  get: <N extends CollectionName>(name: N, id: string) => db.get<Collections[N]>(name, id),
  async save<N extends CollectionName>(name: N, item: Omit<Collections[N], keyof Base> & Partial<Base>, opts: SaveOpts = {}): Promise<Collections[N]> {
    const now = Date.now();
    const rec = { ...item, id: item.id || uid(), createdAt: item.createdAt || now, updatedAt: now } as Collections[N];
    await db.put(name, rec);
    notifyChange();
    queueUpsert(name, rec);
    const action = opts.log ?? (NO_AUTO_LOG.includes(name) ? false : `${name}.${item.createdAt ? 'update' : 'create'}`);
    if (action) logActivity(action, { coll: name, itemId: rec.id, detail: { ...summaryOf(rec as unknown as Record<string, unknown>), ...opts.detail } });
    return rec;
  },
  async remove(name: CollectionName, id: string, opts: SaveOpts = {}) {
    const old = await db.get<Record<string, unknown>>(name, id).catch(() => undefined);
    await db.del(name, id);
    const action = opts.log ?? (NO_AUTO_LOG.includes(name) ? false : `${name}.delete`);
    if (action) logActivity(action, { coll: name, itemId: id, detail: { ...summaryOf(old), ...opts.detail } });
    notifyChange();
    queueDelete(name, id);
  },
};
