// แผนการเที่ยวรายวัน: อ่านง่ายเป็นไทม์ไลน์ — ไปจากไหน → ไปที่ไหน → ด้วยอะไร
import { useState } from 'react';
import { Photo } from '../../ui/controls';
import { openLightbox } from '../../ui/overlays';
import { addDay, editPlan, resolvePlace, TRANSPORT, usePlan, type DayPlan } from './plan';
import { CAT } from './places';
import { openDayEditor, openDriverCard, openHotelEditor, openStopEditor } from './sheets';

const dayLabel = (d: DayPlan, i: number) => d.title.startsWith('วัน') ? d.title : `วันที่ ${i + 1} · ${d.title}`;
const fmt = (s?: string) => s ? new Date(s + 'T00:00').toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

let lastDay = 0;

export function PlanView({ onShowRoute }: { onShowRoute: (dayId: string) => void }) {
  const plan = usePlan();
  const [sel, setSelS] = useState(lastDay);
  const setSel = (i: number) => { lastDay = i; setSelS(i); };
  if (!plan) return <div className="page-loading"><div className="spinner" /></div>;
  const cur = Math.min(sel, plan.days.length - 1);
  return (
    <div className="plan">
      <div className="day-tabs" role="tablist">
        {plan.days.map((d, i) => (
          <button key={d.id} role="tab" aria-selected={i === cur} className={i === cur ? 'on' : ''} onClick={() => setSel(i)}>
            <b>Day {i + 1}</b>{d.stops.length > 0 && <i>{d.stops.length}</i>}
          </button>
        ))}
        <button className="add" onClick={async () => { await addDay(); setSel(plan.days.length); }} aria-label="เพิ่มวัน">＋</button>
      </div>
      {plan.days.map((d, di) => {
        if (di !== cur) return null;
        const done = d.stops.filter(s => s.done).length;
        return (
          <section key={d.id} className="card day-card">
            <header className="day-head">
              <div className="grow">
                <div className="day-no">DAY {di + 1}{d.date ? ` · ${fmt(d.date)}` : ''}</div>
                <h3>{dayLabel(d, di).replace(/^วันที่ \d+ · /, '')}</h3>
              </div>
              {d.stops.length > 0 && <span className="chip lav">{done}/{d.stops.length}</span>}
              <button className="icon-btn" onClick={() => openDayEditor(d.id)} aria-label="แก้ไขวัน">✏️</button>
            </header>

            {d.stops.length ? (
              <ol className="tl">
                {d.stops.map((s, i) => {
                  const p = resolvePlace(s.placeId, plan.hotel);
                  const emoji = p?.emoji || '📍', name = p?.th || s.custom || 'จุดแวะ';
                  const via = s.via && TRANSPORT[s.via];
                  return (
                    <li key={s.id} className={s.done ? 'done' : ''}>
                      {i > 0 && via && <div className="leg"><span className="via">{via.emoji} {via.label}</span></div>}
                      <div className="stop">
                        <button className="dot" style={{ '--c': p ? CAT[p.cat].color : '#F2548A' } as React.CSSProperties} onClick={() => editPlan(pl => { const x = pl.days.find(q => q.id === d.id)?.stops.find(q => q.id === s.id); if (x) x.done = !x.done; })} aria-label={s.done ? 'ยังไม่ไป' : 'ไปแล้ว'}>
                          {s.done ? '✓' : emoji}
                        </button>
                        <button className="body" onClick={() => openStopEditor(d.id, s)}>
                          <div className="t">{s.time && <b className="tm">{s.time}</b>}{name}</div>
                          {p?.zh && <div className="zh">{p.zh}</div>}
                          {i === 0 && via && <div className="small muted">{via.emoji} {via.label}</div>}
                          {s.note && <div className="nt">{s.note}</div>}
                        </button>
                        {p && <button className="mini" onClick={() => p.id === 'hotel' && !p.zh ? openHotelEditor() : openDriverCard(p)} aria-label="โชว์คนขับ">🚕</button>}
                      </div>
                      {(() => { const ph = (s.photos?.length ? s.photos : plan.placePhotos?.[s.placeId || ''] || []).slice(0, 2); return ph.length > 0 && (
                        <div className="stop-photos">{ph.map((id, k) => <Photo key={id} id={id} onClick={() => openLightbox(ph, k)} />)}</div>
                      ); })()}
                    </li>
                  );
                })}
              </ol>
            ) : <p className="muted small center" style={{ margin: '12px 0' }}>ยังไม่มีจุดแวะ — กดเพิ่มด้านล่างได้เลย</p>}

            <div className="btn-row">
              <button className="btn btn-ghost btn-sm" onClick={() => openStopEditor(d.id)}>＋ เพิ่มจุดแวะ</button>
              {d.stops.length > 1 && <button className="btn btn-sm" onClick={() => onShowRoute(d.id)}>🗺️ ดูเส้นทางบนแผนที่</button>}
            </div>
          </section>
        );
      })}
      <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={openHotelEditor}>🏨 แก้ไขที่พัก (ชื่อจีน/พิกัด)</button>
    </div>
  );
}
