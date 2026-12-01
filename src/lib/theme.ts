// ธีมของทั้งแอป — ตั้งจากเว็บหลังบ้าน (appdream → #/admin → ธีม) แล้วซิงก์มาทุกเครื่องเอง
//   theme: 'xmas' = ธีมคริสต์มาส (หิมะตก ไฟประดับ สีแดง-เขียว-ทอง) / 'default' = พาสเทลชมพูแบบเดิม
//   bg:    'auto' = ท้องฟ้าเปลี่ยนตามเวลา (แบบเดิม) / หรือสีพื้นหลังที่เลือกไว้ (ดู styles/bg.css)
// เก็บใน items (coll = 'settings', id = 'app-settings') — ยังไม่เคยตั้ง = ใช้ DEFAULT ด้านล่าง
import { db } from './db';
import { createStore, onDataChange, useStore } from './signal';
import type { AppSettings, BgName, ThemeName, Who } from './types';

export type Theme = ThemeName;
export const SETTINGS_ID = 'app-settings';
interface ThemeState { theme: ThemeName; bg: BgName; mood: { A?: string; B?: string } }
const DEFAULT: ThemeState = { theme: 'xmas', bg: 'auto', mood: {} };

// จำค่าล่าสุดไว้ในเครื่อง เปิดแอปครั้งต่อไปจะได้ขึ้นสีถูกตั้งแต่แรก (ไม่กระพริบ)
const CACHE = 'themeCache';
function read(): ThemeState {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(CACHE) || '{}') }; } catch { return DEFAULT; }
}
const store = createStore<ThemeState>(read());

export const useTheme = () => useStore(store);
export const useIsXmas = () => useStore(store).theme === 'xmas';
/** อารมณ์ของตัวละคร (ตั้งจากหลังบ้าน) — undefined = ปกติ */
export const useMood = (who: Who) => useStore(store).mood?.[who];

function apply(s: ThemeState) {
  const el = document.documentElement;
  el.dataset.theme = s.theme;
  if (s.bg && s.bg !== 'auto') el.dataset.bg = s.bg;
  else delete el.dataset.bg;
}

async function refresh() {
  const rec = await db.get<AppSettings>('settings', SETTINGS_ID).catch(() => undefined);
  if (!rec) return; // ยังไม่เคยตั้งจากหลังบ้าน (หรือยังซิงก์ไม่มา) → ใช้ค่าเดิมไปก่อน
  const next: ThemeState = { theme: rec.theme || DEFAULT.theme, bg: rec.bg || DEFAULT.bg, mood: rec.mood || {} };
  if (JSON.stringify(store.get()) === JSON.stringify(next)) return;
  try { localStorage.setItem(CACHE, JSON.stringify(next)); } catch { /* ไม่เป็นไร */ }
  store.set(next);
  apply(next);
}

/** ใส่ data-theme / data-bg ที่ <html> ให้ CSS เปลี่ยนสีตามธีม แล้วคอยฟังการเปลี่ยนจากหลังบ้าน */
export function applyTheme() {
  apply(store.get());
  onDataChange(() => { refresh(); });
  refresh();
}
