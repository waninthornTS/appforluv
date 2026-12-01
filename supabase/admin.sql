-- =========================================================
-- เว็บหลังบ้าน (appdream → /admin): บันทึกกิจกรรม + ตั้งค่าธีมจากหลังบ้าน
-- ไม่แตะข้อมูลเดิมเลย:
--   1) เพิ่มตาราง activity_log (ใครล็อกอินเป็นใคร ทำอะไร เมื่อไหร่ — เช่น ให้อาหารไดโน)
--   2) อนุญาตให้ตาราง items เก็บการตั้งค่าแอป (coll = 'settings') เช่น ธีม/สีพื้นหลัง
-- รันครั้งเดียว "ก่อน" อัปเวอร์ชันที่มี log ขึ้นเว็บ:
--   Supabase Dashboard → SQL Editor → New query → วางทั้งไฟล์ → Run
-- =========================================================
begin;

-- 1) บันทึกกิจกรรม — เพิ่มได้อย่างเดียว (แก้/ลบไม่ได้จากแอป)
create table if not exists public.activity_log (
  id          text primary key,
  who         text check (who in ('A', 'B')),   -- A = Ploy, B = Dream (null = ยังไม่ได้ล็อกอิน)
  who_name    text,
  action      text not null,                    -- เช่น login, dino.feed, memories.create
  coll        text,
  item_id     text,
  detail      jsonb not null default '{}'::jsonb,
  device      text,
  at          timestamptz not null default now(), -- เวลาที่ทำจริงในเครื่อง (ออฟไลน์แล้วค่อยส่งก็ยังตรง)
  created_at  timestamptz not null default now()  -- เวลาที่ถึงเซิร์ฟเวอร์
);
create index if not exists activity_log_at_idx on public.activity_log (at desc);
create index if not exists activity_log_action_idx on public.activity_log (action);

alter table public.activity_log enable row level security;
drop policy if exists "app can read log" on public.activity_log;
drop policy if exists "app can add log" on public.activity_log;
create policy "app can read log" on public.activity_log for select to anon, authenticated using (true);
create policy "app can add log"  on public.activity_log for insert to anon, authenticated with check (true);

-- หลังบ้านเห็น log ใหม่ทันที
do $$ begin
  alter publication supabase_realtime add table public.activity_log;
exception when duplicate_object then null; end $$;

-- 2) การตั้งค่าแอป (ธีม/สีพื้นหลัง) เก็บใน items เหมือนข้อมูลอื่น → ซิงก์ไปทุกเครื่องเอง
alter table public.items drop constraint if exists items_coll_check;
alter table public.items add constraint items_coll_check
  check (coll in ('memories', 'events', 'trips', 'about', 'dino', 'songs', 'spotify', 'letters', 'settings'));

commit;
