// ชนิดข้อมูลทั้งหมดของแอป
export type Who = 'A' | 'B'; // A = Ploy, B = Dream

export interface Base {
  id: string;
  createdAt: number;
  updatedAt: number;
}

export type MemoryCat = 'movie' | 'food' | 'date' | 'other';
export interface Memory extends Base {
  cat: MemoryCat;
  title: string;
  date: string; // YYYY-MM-DD
  place?: string;
  picker?: '' | Who | 'both';
  rating?: number; // 0..5
  note?: string;
  photos: string[];
  author?: Who; // คนที่สร้างบันทึกนี้ (บันทึกเก่าก่อนมีระบบล็อกอินจะไม่มี)
}

export type EventType = 'date' | 'special' | 'other';
export interface CalEvent extends Base {
  type: EventType;
  title: string;
  date: string;
  endDate?: string;
  time?: string;
  place?: string;
  note?: string;
}

export type TripScope = 'domestic' | 'international';
export type TripStatus = 'wish' | 'planned' | 'done';
export interface CheckItem { id: string; text: string; done: boolean }
export interface Trip extends Base {
  scope: TripScope;
  status: TripStatus;
  place: string;
  province?: string;
  country?: string;
  countryOther?: string;
  startDate?: string;
  endDate?: string;
  budget?: number | '';
  note?: string;
  photos: string[];
  checklist?: CheckItem[]; // เลิกใช้แล้ว (เก็บไว้ให้ข้อมูลเก่าอ่านได้)
}

export type AboutCat = 'likeDo' | 'dislikeDo' | 'likeEat' | 'dislikeEat';
export interface AboutItem extends Base {
  who: Who;
  cat: AboutCat;
  text: string;
}

/** รูปในเครื่อง: data (ArrayBuffer) คือรูปแบบใหม่, blob คือรูปแบบเก่า */
export interface PhotoRec { id: string; data?: ArrayBuffer; type?: string; blob?: Blob; createdAt: number }

// ---------- เลี้ยงไดโน (เลี้ยงด้วยกันตัวเดียว ซิงก์สองเครื่อง) ----------
export type DinoSpecies = 'trex' | 'styra' | 'pachy' | 'galli' | 'diplo' | 'elas' | 'ptero' | 'flame' | 'galaxy' | 'phoenix' | 'crystal' | 'lava';
/** ค่าพลัง ณ เวลา at (0..100) แล้วค่อยๆ ลดลงตามเวลาจริง */
export interface Meter { v: number; at: number }
export interface Dino extends Base {
  species: DinoSpecies;
  name?: string;
  status: 'egg' | 'alive' | 'grown' | 'star'; // star = จากไปเป็นดาวแล้ว
  warm: { A: number; B: number }; // (แบบเก่า) อุ่นไข่แยกคน — ตอนนี้นับรวมด้วย taps
  taps?: number; // แตะไข่ไปแล้วกี่ครั้ง (รวมทั้งสองคน)
  hatchedAt?: number;
  endedAt?: number; // เวลาที่โตครบ หรือกลายเป็นดาว
  food: Meter;
  fun: Meter;
  bath: Meter;
  energy: Meter;
  poops: number[]; // เวลาที่อึจะโผล่ (ms)
  sleep?: { since: number; until?: number } | null; // until = ตื่นเองตอนพลังงานเต็ม (ไม่มี = กติกาเก่า)
  sickSince?: number | null;
  curedAt?: number;
  everSick?: boolean;
  bathDays: string[]; // YYYY-MM-DD ที่ได้อาบน้ำ
  workoutDays: string[]; // YYYY-MM-DD ที่ได้ออกกำลัง
  pantry?: Record<string, number>; // คลังอาหาร (ได้จากมินิเกมวิ่ง) — ไม่มี = ของเริ่มต้น
  games?: { A?: GameStat; B?: GameStat }; // สถิติมินิเกมวิ่งของแต่ละคน
  shoot?: { A?: GameStat; B?: GameStat }; // สถิติเกมยิงไข่ของแต่ละคน (แยกจากเกมวิ่ง)
  bowl?: DinoBowl | null; // จานอาหาร: ใส่ไว้ หิวเมื่อไหร่เดินมากินเอง (อยู่ได้ครึ่งวันแล้วเน่า)
  fire?: { since: number; until: number } | null; // เตาไฟติดผนัง: เปิดตอน since ดับเองตอน until (ทีละ 4 ชม.)
  paused?: number | null; // พักการเลี้ยงชั่วคราวตั้งแต่เวลานี้ (เวลาหยุด) — null/ไม่มี = เลี้ยงปกติ
  outfit?: DinoOutfit; // ชุดที่ใส่อยู่ (แต่งตัวได้ทั้งตัวที่เลี้ยงอยู่และตัวในสวน)
}
/** ชุดที่ไดโนใส่ — id ของแต่ละชิ้น (ดู features/dino/outfits.tsx) ไม่ใส่ = ไม่มีฟิลด์ */
export interface DinoOutfit { hat?: string; body?: string; shoes?: string }
/** จานอาหาร: food = อาหารที่ใส่ไว้, at = เวลาที่ใส่, ate = กินจากจานครั้งล่าสุด, n = กินไปแล้วกี่รอบ */
export interface DinoBowl { food: string; at: number; ate?: number; n?: number }
export interface GameStat { plays: number; best: number; total: number; food: number }

/** เพลงบนกระดานเพลง (หน้าแรก) — ลิงก์จาก Spotify, เลือกละ 1 รายการ สองเครื่องเห็นเหมือนกัน */
export type SpotifyKind = 'track' | 'album' | 'playlist' | 'episode' | 'show';
export interface SongPick extends Base {
  kind: SpotifyKind;
  sid: string; // id ของ Spotify
  who: Who;
  title?: string;
  artist?: string;
  cover?: string;
}
/** การเชื่อม Spotify (ใช้ค้นหาเพลงอย่างเดียว ไม่ขอสิทธิ์อะไรในบัญชี) — มีรายการเดียว id = 'spotify' ใช้ร่วมกันทั้งสองเครื่อง */
export interface SpotifyAuth extends Base {
  access: string;
  expiresAt: number;
  refresh: string;
}

/** จดหมายในตู้จดหมาย (หน้าแรก) — ล็อกไว้จนถึงวันเปิดอ่าน, ส่งแล้วแก้ไม่ได้ (ลบได้) */
export interface LetterDoc extends Base {
  from: Who;
  openDate: string; // YYYY-MM-DD เปิดอ่านได้ตั้งแต่วันนี้
  message: string;
  photos: string[];
  /** เวลาที่ผู้รับเปิดอ่านครั้งแรก — null = ยังไม่เปิด, ไม่มีฟิลด์นี้ = จดหมายเก่าก่อนมีระบบล็อกอิน (นับเป็นจดหมายเก่า) */
  openedAt?: number | null;
}

/** การตั้งค่าแอปที่หลังบ้าน (appdream /admin) เปลี่ยนได้ — มีรายการเดียว id = 'app-settings' */
export type ThemeName = 'default' | 'xmas';
export type BgName = 'auto' | 'pink' | 'sky' | 'mint' | 'lav' | 'peach' | 'cream' | 'night';
export interface AppSettings extends Base {
  theme?: ThemeName;
  bg?: BgName; // auto = ท้องฟ้าเปลี่ยนตามเวลา (แบบเดิม)
  mood?: { A?: string; B?: string }; // อารมณ์ของตัวละครที่ยืนหน้าแรก (ดู characters/moods.ts) ไม่มี = ปกติ
  updatedBy?: string;
}

export interface Collections {
  memories: Memory;
  events: CalEvent;
  trips: Trip;
  about: AboutItem;
  dino: Dino;
  songs: SongPick;
  spotify: SpotifyAuth;
  letters: LetterDoc;
  settings: AppSettings;
}
export type CollectionName = keyof Collections;

export type Color = 'pink' | 'blue' | 'yellow' | 'mint' | 'lav' | 'red';
