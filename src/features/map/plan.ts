// แผนเที่ยวกวางโจว: หลายวัน แต่ละวันมีจุดแวะเรียงลำดับ + วิธีเดินทางไปจุดนั้น
// เก็บเป็นรายการเดียวในคอลเลกชัน 'settings' (id = gz-plan) → ซิงก์ข้ามเครื่องของสองคนเหมือนข้อมูลอื่น
import { useEffect, useState } from 'react';
import { uid } from '../../lib/db';
import { coll, useDataVersion } from '../../lib/store';
import type { Base } from '../../lib/types';
import { PLACE_BY_ID, type Place } from './places';

export type Transport = 'didi' | 'metro' | 'walk' | 'bus' | 'train' | 'plane';
export const TRANSPORT: Record<Transport, { emoji: string; label: string }> = {
  didi: { emoji: '🚕', label: 'DiDi' },
  metro: { emoji: '🚇', label: 'รถไฟฟ้า' },
  walk: { emoji: '🚶', label: 'เดิน' },
  bus: { emoji: '🚌', label: 'รถเมล์' },
  train: { emoji: '🚄', label: 'รถไฟ' },
  plane: { emoji: '✈️', label: 'เครื่องบิน' },
};

export interface Stop { id: string; placeId?: string; custom?: string; time?: string; via?: Transport; note?: string; done?: boolean }
export interface DayPlan { id: string; title: string; date?: string; stops: Stop[] }
export interface Hotel { zh?: string; address?: string; lat?: number; lng?: number }
export interface PlanDoc extends Base { days: DayPlan[]; hotel?: Hotel }

export const PLAN_ID = 'gz-plan';

const seed = (): Omit<PlanDoc, keyof Base> => ({
  days: [
    {
      id: uid(), title: 'ถึงกวางโจว',
      stops: [
        { id: uid(), placeId: 'airport', via: 'plane', note: 'ลงเครื่อง ผ่านตม. รับกระเป๋า' },
        { id: uid(), placeId: 'hotel', via: 'didi', note: 'เรียก DiDi จากสนามบิน (ประมาณ 45–60 นาที) · โชว์ที่อยู่ภาษาจีนให้คนขับ' },
      ],
    },
    { id: uid(), title: 'เที่ยวกวางโจว', stops: [] },
    { id: uid(), title: 'ไปเสินเจิ้น', stops: [] },
    { id: uid(), title: 'เที่ยวเสินเจิ้น · เดินทางกลับ', stops: [] },
  ],
});

let cache: PlanDoc | undefined;
async function load(): Promise<PlanDoc> {
  const rec = (await coll.get('settings', PLAN_ID)) as unknown as PlanDoc | undefined;
  return rec && Array.isArray(rec.days) ? rec : ({ id: PLAN_ID, createdAt: 0, updatedAt: 0, ...seed() } as PlanDoc);
}

export function usePlan(): PlanDoc | undefined {
  const v = useDataVersion();
  const [plan, setPlan] = useState<PlanDoc | undefined>(cache);
  useEffect(() => {
    let alive = true;
    load().then(p => { cache = p; if (alive) setPlan(p); });
    return () => { alive = false; };
  }, [v]);
  return plan;
}

/** แก้แผนแล้วบันทึก (ซิงก์ให้อีกเครื่องเอง) */
export async function editPlan(fn: (p: PlanDoc) => void) {
  const p = structuredClone(await load());
  fn(p);
  cache = (await coll.save('settings', p as never, { log: false })) as unknown as PlanDoc;
}

export const addDay = () => editPlan(p => { p.days.push({ id: uid(), title: `วันที่ ${p.days.length + 1}`, stops: [] }); });
export const newStop = (placeId?: string): Stop => ({ id: uid(), placeId, via: 'didi' });

/** ข้อมูลสถานที่ + ค่าที่แก้ที่พักไว้ */
export function resolvePlace(placeId: string | undefined, hotel?: Hotel): Place | undefined {
  const p = placeId ? PLACE_BY_ID[placeId] : undefined;
  if (p && p.id === 'hotel' && hotel) return { ...p, zh: hotel.zh || p.zh, area: hotel.address || p.area, lat: hotel.lat ?? p.lat, lng: hotel.lng ?? p.lng };
  return p;
}
