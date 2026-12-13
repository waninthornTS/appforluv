// แผนที่/แผนเที่ยว: การ์ดสถานที่, โชว์คนขับ, เพิ่ม-แก้จุดแวะ, แก้ที่พัก
import { useEffect, useRef, useState } from 'react';
import { deletePhotos, savePhoto } from '../../lib/photos';
import { Field, Photo, PhotoPicker, Seg, usePhotoDraft } from '../../ui/controls';
import { confirmSheet, openLightbox, openSheet, toast } from '../../ui/overlays';
import { addDay, editPlan, newStop, resolvePlace, TRANSPORT, usePlan, type Hotel, type Stop, type Transport } from './plan';
import { amapLink, CAT, CITIES_INFO, googleLink, PLACES, type CityId, type Place } from './places';

/** ปุ่มนำทาง Amap / Google Maps */
export function NavLinks({ p }: { p: Place }) {
  const zh = p.zh || p.th;
  return (
    <div className="btn-row">
      <a className="btn btn-primary btn-sm" href={amapLink(zh, p.city === 'sz' ? '深圳' : '广州')} target="_blank" rel="noreferrer">🧭 นำทาง (Amap)</a>
      <a className="btn btn-ghost btn-sm" href={googleLink(p.zh ? `${p.en} ${p.zh}` : p.en)} target="_blank" rel="noreferrer">Google Maps</a>
    </div>
  );
}

/** ชื่อสถานที่ตัวใหญ่ๆ ให้คนขับ DiDi / ตำรวจ / คนแถวนั้นอ่าน */
export function openDriverCard(p: Place) {
  openSheet({
    title: 'โชว์คนขับ 🚕',
    render: () => (
      <div className="driver-card">
        {p.zh ? <>
          <div className="dz">{p.zh}</div>
          {p.py && <div className="dp">{p.py}</div>}
          <div className="dq">请带我去这里 🙏</div>
          <div className="dt">ช่วยพาไปที่นี่ค่ะ</div>
        </> : <p className="muted center">ยังไม่ได้ใส่ชื่อภาษาจีนของ {p.th}<br />กด “แก้ไขที่พัก” เพื่อใส่ชื่อ/ที่อยู่ก่อน</p>}
        <div className="small muted center">{p.th} · {p.en}</div>
      </div>
    ),
  });
}

/** เพิ่มสถานที่นี้เข้าแผน (เลือกวัน) */
export function openAddToPlan(p: Place) {
  openSheet({ title: `เพิ่ม “${p.th.replace(/\s*\(.*\)/, '')}” ลงแผน`, render: close => <AddToPlan p={p} close={close} /> });
}
function AddToPlan({ p, close }: { p: Place; close: () => void }) {
  const plan = usePlan();
  if (!plan) return null;
  const add = async (dayId: string) => {
    await editPlan(d => { d.days.find(x => x.id === dayId)?.stops.push(newStop(p.id)); });
    close(); toast('เพิ่มลงแผนแล้ว ✨');
  };
  return (
    <div className="stack">
      {plan.days.map(d => <button key={d.id} className="btn btn-ghost btn-block" onClick={() => add(d.id)}>📅 {d.title}{d.date ? ` · ${d.date}` : ''} <span className="muted small">({d.stops.length} จุด)</span></button>)}
      <button className="btn btn-block" onClick={async () => { await addDay(); toast('เพิ่มวันใหม่แล้ว เลือกวันได้เลย'); }}>＋ เพิ่มวันใหม่</button>
    </div>
  );
}

/** แก้ไขที่พัก (ชื่อจีน ที่อยู่ พิกัด) */
export function openHotelEditor() {
  openSheet({ title: 'ที่พักของเรา 🏨', render: close => <HotelEditor close={close} /> });
}
function HotelEditor({ close }: { close: () => void }) {
  const plan = usePlan();
  const [h, setH] = useState<Hotel | undefined>();
  const [coord, setCoord] = useState<string | undefined>();
  if (!plan) return null;
  const cur = h ?? plan.hotel ?? {};
  const coordText = coord ?? (cur.lat != null ? `${cur.lat}, ${cur.lng}` : '');
  const save = async () => {
    const m = coordText.match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);
    const next: Hotel = { ...cur, lat: m ? +m[1] : undefined, lng: m ? +m[2] : undefined };
    await editPlan(p => { p.hotel = next; });
    close(); toast('บันทึกที่พักแล้ว');
  };
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }}>
      <Field label="ชื่อภาษาจีน (โชว์คนขับ)"><input value={cur.zh || ''} onChange={e => setH({ ...cur, zh: e.target.value })} placeholder="เช่น 亿程… (ก๊อปจากใบจอง/ Agoda)" /></Field>
      <Field label="ที่อยู่ภาษาจีน / ย่าน"><input value={cur.address || ''} onChange={e => setH({ ...cur, address: e.target.value })} placeholder="เลขที่ ถนน เขต" /></Field>
      <Field label="พิกัด (วางจาก Google Maps ได้ เช่น 23.12, 113.27)"><input value={coordText} onChange={e => setCoord(e.target.value)} inputMode="decimal" placeholder="lat, lng" /></Field>
      <p className="small muted">ใส่พิกัดแล้วหมุดโรงแรมจะขึ้นบนแผนที่ ส่วนชื่อ/ที่อยู่ภาษาจีนใช้โชว์คนขับ DiDi</p>
      <button className="btn btn-primary btn-block" type="submit">บันทึก</button>
    </form>
  );
}

/** เพิ่ม / แก้จุดแวะของวัน */
export function openStopEditor(dayId: string, stop?: Stop) {
  const remove = async (close: () => void) => {
    if (!stop || !await confirmSheet({ message: 'ลบจุดนี้ออกจากแผน?', ok: 'ลบ' })) return;
    await deletePhotos(stop.photos);
    await editPlan(p => { const d = p.days.find(x => x.id === dayId); if (d) d.stops = d.stops.filter(x => x.id !== stop.id); });
    close();
  };
  openSheet({
    title: stop ? 'แก้จุดแวะ' : 'เพิ่มจุดแวะ 📍',
    headerRight: stop ? close => <button type="button" className="icon-btn danger" onClick={() => remove(close)} aria-label="ลบจุดนี้">🗑️</button> : undefined,
    render: close => <StopEditor dayId={dayId} initial={stop} close={close} /> });
}
function StopEditor({ dayId, initial, close }: { dayId: string; initial?: Stop; close: () => void }) {
  const plan = usePlan();
  const [s, setS] = useState<Stop>(() => initial ? { ...initial } : { ...newStop('canton-tower') });
  const [custom, setCustom] = useState(!!initial && !initial.placeId);
  const draft = usePhotoDraft(initial?.photos);
  const saved = useRef(false);
  const rollback = useRef(draft.rollback);
  rollback.current = draft.rollback;
  useEffect(() => () => { if (!saved.current) rollback.current(); }, []); // ปิดโดยไม่บันทึก → ลบรูปที่เพิ่งเพิ่ม
  if (!plan) return null;
  const save = async () => {
    if (custom && !s.custom?.trim()) { toast('ใส่ชื่อที่จะไปด้วยนะ'); return; }
    if (draft.busy) { toast('รอรูปอัปโหลดแป๊บนึงน้า'); return; }
    const rec: Stop = { ...s, placeId: custom ? undefined : s.placeId, custom: custom ? s.custom?.trim() : undefined, photos: draft.ids };
    await draft.commit();
    saved.current = true;
    await editPlan(p => {
      const d = p.days.find(x => x.id === dayId);
      if (!d) return;
      const i = d.stops.findIndex(x => x.id === rec.id);
      if (i >= 0) d.stops[i] = rec; else d.stops.push(rec);
    });
    close();
  };
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }}>
      <Seg<'place' | 'custom'> value={custom ? 'custom' : 'place'} onChange={v => setCustom(v === 'custom')} options={[['place', '📍 เลือกจากรายการ'], ['custom', '✏️ พิมพ์เอง']]} />
      <div style={{ height: 12 }} />
      {custom
        ? <Field label="ชื่อที่จะไป"><input value={s.custom || ''} onChange={e => setS({ ...s, custom: e.target.value })} placeholder="เช่น ร้านชานมที่เจอ / ตลาดเสื้อผ้า" autoFocus /></Field>
        : <Field label="สถานที่"><select value={s.placeId} onChange={e => setS({ ...s, placeId: e.target.value })}>
          {(Object.keys(CITIES_INFO) as CityId[]).map(c => <optgroup key={c} label={`${CITIES_INFO[c].emoji} ${CITIES_INFO[c].name}`}>{PLACES.filter(p => p.city === c).map(p => <option key={p.id} value={p.id}>{p.emoji} {p.th}</option>)}</optgroup>)}
        </select></Field>}
      <Field label="เวลา (ไม่ใส่ก็ได้)"><input type="time" value={s.time || ''} onChange={e => setS({ ...s, time: e.target.value })} /></Field>
      <div className="field"><span>ไปที่นี่ยังไง</span>
        <div className="via-pick">{(Object.keys(TRANSPORT) as Transport[]).map(t => (
          <button type="button" key={t} className={s.via === t ? 'on' : ''} onClick={() => setS({ ...s, via: s.via === t ? undefined : t })}>{TRANSPORT[t].emoji} {TRANSPORT[t].label}</button>
        ))}</div>
      </div>
      <Field label="โน้ต (เช่น ใช้เวลา ต้องจอง ร้านปิดวันไหน)"><textarea value={s.note || ''} onChange={e => setS({ ...s, note: e.target.value })} /></Field>
      <div className="field"><span>รูปตัวอย่างสถานที่ (ไม่เกิน 2 รูป)</span><PhotoPicker draft={draft} max={2} label="เพิ่มรูป" /></div>
      <button className="btn btn-primary btn-block" type="submit">บันทึก</button>
    </form>
  );
}

/** การ์ดแก้ไขวัน (ชื่อ/วันที่/ลบ) */
export function openDayEditor(dayId: string) {
  openSheet({ title: 'แก้ไขวัน', render: close => <DayEditor dayId={dayId} close={close} /> });
}
function DayEditor({ dayId, close }: { dayId: string; close: () => void }) {
  const plan = usePlan();
  const day = plan?.days.find(d => d.id === dayId);
  const [title, setTitle] = useState<string>();
  const [date, setDate] = useState<string>();
  const [order, setOrder] = useState<string[]>();
  const [dragging, setDragging] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  if (!plan || !day) return null;
  const ids = order ?? day.stops.map(x => x.id);
  const byId = new Map(day.stops.map(x => [x.id, x]));
  const label = (id: string) => { const st = byId.get(id); const p = resolvePlace(st?.placeId, plan.hotel); return { emoji: p?.emoji || '📍', name: p?.th || st?.custom || 'จุดแวะ' }; };
  // ลากที่ไอคอน ☰ เพื่อสลับลำดับ — ปล่อยแล้วบันทึกทันที
  const startDrag = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(id); setOrder(ids);
  };
  const moveDrag = (id: string) => (e: React.PointerEvent) => {
    if (dragging !== id || !list.current) return;
    const rows = [...list.current.querySelectorAll<HTMLElement>('[data-sid]')];
    let to = rows.findIndex(r => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
    if (to < 0) to = rows.length - 1;
    const cur = order ?? ids, from = cur.indexOf(id);
    if (to !== from) { const n = cur.filter(x => x !== id); n.splice(to, 0, id); setOrder(n); }
  };
  const endDrag = async () => {
    if (!dragging) return;
    setDragging(undefined);
    const final = order ?? ids;
    await editPlan(p => { const d = p.days.find(x => x.id === dayId); if (d) { const m = new Map(d.stops.map(x => [x.id, x])); d.stops = final.map(i => m.get(i)!).filter(Boolean); } });
  };
  const save = async () => { await editPlan(p => { const d = p.days.find(x => x.id === dayId); if (d) { d.title = (title ?? day.title).trim() || day.title; d.date = (date ?? day.date) || undefined; } }); close(); };
  const remove = async () => {
    if (!await confirmSheet({ message: `ลบ “${day.title}” ทั้งวัน (${day.stops.length} จุด)?`, ok: 'ลบวันนี้' })) return;
    await deletePhotos(day.stops.flatMap(x => x.photos || []));
    await editPlan(p => { p.days = p.days.filter(x => x.id !== dayId); }); close();
  };
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }}>
      <Field label="ชื่อวัน"><input value={title ?? day.title} onChange={e => setTitle(e.target.value)} placeholder="เช่น วันที่ 2 · เมืองเก่า" /></Field>
      <Field label="วันที่ (ไม่ใส่ก็ได้)"><input type="date" value={date ?? day.date ?? ''} onChange={e => setDate(e.target.value)} /></Field>
      {ids.length > 1 && (
        <div className="field"><span>ลำดับจุดแวะ · ลากที่ ☰ เพื่อสลับขึ้นลง</span>
          <div className="sort-list" ref={list}>
            {ids.map((id, i) => { const l = label(id); return (
              <div key={id} data-sid={id} className={`sort-row ${dragging === id ? 'drag' : ''}`}>
                <b className="no">{i + 1}</b><span className="nm">{l.emoji} {l.name}</span>
                <button type="button" className="grip" aria-label="ลากเพื่อสลับ" onPointerDown={startDrag(id)} onPointerMove={moveDrag(id)} onPointerUp={endDrag} onPointerCancel={endDrag}>☰</button>
              </div>
            ); })}
          </div>
        </div>
      )}
      <button className="btn btn-primary btn-block" type="submit">บันทึก</button>
      <button type="button" className="btn btn-danger btn-block" style={{ marginTop: 10 }} onClick={remove}>🗑️ ลบวันนี้</button>
    </form>
  );
}

export { resolvePlace, CAT };

/** รูปตัวอย่างของสถานที่ (ไม่เกิน 2 รูป) — เพิ่ม/ลบ/กดดูเต็มจอได้ เก็บในแผนเที่ยว ใช้เป็นรูปตัวอย่างในจุดแวะที่ไม่ได้ใส่รูปเอง */
export function PlacePhotos({ placeId }: { placeId: string }) {
  const plan = usePlan();
  const [busy, setBusy] = useState(false);
  const ids = plan?.placePhotos?.[placeId] || [];
  const add = async (files: File[]) => {
    setBusy(true);
    try {
      for (const f of files.slice(0, 2 - ids.length)) {
        const id = await savePhoto(f);
        await editPlan(p => { const cur = p.placePhotos?.[placeId] || []; if (cur.length < 2) p.placePhotos = { ...p.placePhotos, [placeId]: [...cur, id] }; });
      }
    } catch { toast('อัปโหลดรูปไม่สำเร็จ 😢'); }
    setBusy(false);
  };
  const remove = async (id: string) => {
    await deletePhotos([id]);
    await editPlan(p => { p.placePhotos = { ...p.placePhotos, [placeId]: (p.placePhotos?.[placeId] || []).filter(x => x !== id) }; });
  };
  if (!plan) return null;
  return (
    <div className="place-photos">
      {ids.map((id, i) => (
        <div key={id} className="pp">
          <Photo id={id} onClick={() => openLightbox(ids, i)} />
          <button type="button" className="rm" onClick={() => remove(id)} aria-label="ลบรูป">✕</button>
        </div>
      ))}
      {busy && <div className="pp loading"><div className="spinner" /></div>}
      {ids.length + (busy ? 1 : 0) < 2 && (
        <label className="pp add"><b>＋</b>เพิ่มรูป
          <input type="file" accept="image/*" multiple onChange={e => { const f = [...(e.target.files || [])]; e.target.value = ''; add(f); }} />
        </label>
      )}
    </div>
  );
}
