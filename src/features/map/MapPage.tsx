// แผนที่กวางโจว: ดูภาพรวมที่เที่ยว + แผนเที่ยวรายวัน (ใช้ตอนไปเที่ยวจีน)
import { useMemo, useState } from 'react';
import { Seg } from '../../ui/controls';
import { boundsOf, GzMap, type MapPin } from './GzMap';
import { PlanView } from './PlanView';
import { resolvePlace, usePlan } from './plan';
import { CAT, CITIES_INFO, PLACES, type CityId, type Place, type PlaceCat } from './places';
import { NavLinks, openAddToPlan, openDriverCard, openHotelEditor } from './sheets';
import './map.css';

let lastView: 'map' | 'plan' = 'map';
let lastCity: CityId = 'gz';

export default function MapPage() {
  const plan = usePlan();
  const [view, setViewS] = useState(lastView);
  const setView = (v: typeof view) => { lastView = v; setViewS(v); };
  const [city, setCityS] = useState<CityId>(lastCity);
  const setCity = (c: CityId) => { lastCity = c; setCityS(c); setSel(undefined); setRouteDay(undefined); setCat('all'); };
  const [cat, setCat] = useState<PlaceCat | 'all'>('all');
  const [sel, setSel] = useState<Place>();
  const [routeDay, setRouteDay] = useState<string>();
  const [focus, setFocus] = useState<{ id: string; t: number }>();
  const [fit, setFit] = useState<{ box: ReturnType<typeof boundsOf>; t: number }>();

  const places = useMemo(() => PLACES.map(p => resolvePlace(p.id, plan?.hotel)!), [plan?.hotel]);
  const inCity = places.filter(p => p.city === city);
  const shown = inCity.filter(p => cat === 'all' || p.cat === cat || p.cat === 'stay' || p.cat === 'travel');
  const day = plan?.days.find(d => d.id === routeDay);
  const route: MapPin[] = useMemo(() => (day?.stops || []).flatMap((s, i) => { const p = resolvePlace(s.placeId, plan?.hotel); return p ? [{ place: p, n: i + 1 }] : []; }), [day, plan?.hotel]);
  const pins = routeDay ? inCity.filter(p => route.some(r => r.place.id === p.id) || p.id === sel?.id) : shown;
  const pick = (p: Place) => { setSel(p); setFocus({ id: p.id, t: Date.now() }); };
  const showRoute = (id: string) => {
    const d = plan?.days.find(x => x.id === id);
    const ps = (d?.stops || []).map(s => resolvePlace(s.placeId, plan?.hotel)).filter(Boolean) as Place[];
    const c = ps.find(p => p.city !== 'gz')?.city ?? ps[0]?.city ?? city; // วันที่มีจุดในเสินเจิ้น → เปิดแผนที่เสินเจิ้น
    lastCity = c; setCityS(c); setCat('all');
    setRouteDay(id); setView('map'); setSel(undefined);
    const inC = ps.filter(p => p.city === c);
    setFit({ box: boundsOf(c, inC), t: Date.now() });
  };
  const list = inCity.filter(p => (cat === 'all' || p.cat === cat) && p.cat !== 'stay' && p.cat !== 'travel');

  return (
    <>
      <header className="page-head"><div><h1>แผนที่จีน 🗺️</h1><div className="eyebrow">{CITIES_INFO[city].name} · {CITIES_INFO[city].zh}</div></div></header>
      <Seg<CityId | 'plan'> className="top-seg" value={view === 'plan' ? 'plan' : city} onChange={v => { if (v === 'plan') setView('plan'); else { setView('map'); if (v !== city) setCity(v); } }} options={[['gz', '🗼 แผนที่กวางโจว'], ['sz', '🦖 แผนที่เสินเจิ้น'], ['plan', '📅 แผนการเที่ยว']]} />

      {view === 'plan' ? <PlanView onShowRoute={showRoute} /> : (
        <>
          <div className="chips map-chips">
            <button className={`filter-chip ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>ทั้งหมด</button>
            {(Object.keys(CAT) as PlaceCat[]).filter(c => c !== 'stay' && c !== 'travel').map(c => (
              <button key={c} className={`filter-chip ${cat === c ? 'active' : ''}`} onClick={() => { setCat(c); setRouteDay(undefined); }}>{CAT[c].emoji} {CAT[c].label}</button>
            ))}
          </div>
          {plan && plan.days.some(d => d.stops.length > 1) && (
            <div className="chips map-chips route-chips">
              <span className="small muted">เส้นทาง</span>
              <button className={`filter-chip ${!routeDay ? 'active' : ''}`} onClick={() => setRouteDay(undefined)}>ปิด</button>
              {plan.days.filter(d => d.stops.length > 1).map(d => <button key={d.id} className={`filter-chip ${routeDay === d.id ? 'active' : ''}`} onClick={() => showRoute(d.id)}>Day {plan.days.indexOf(d) + 1}</button>)}
            </div>
          )}

          <div className="gz-wrap">
            <GzMap key={city} city={city} pins={pins} route={route} selectedId={sel?.id} focus={focus} fit={fit} onSelect={pick} />
            {sel && (
              <div className="gz-card">
                <button className="x" onClick={() => setSel(undefined)} aria-label="ปิด">✕</button>
                <div className="hd"><span className="em">{sel.emoji}</span><div><h3>{sel.th}</h3>{sel.zh && <div className="zh">{sel.zh}</div>}</div></div>
                <div className="meta"><span className="chip" style={{ background: CAT[sel.cat].color + '22', color: CAT[sel.cat].color }}>{CAT[sel.cat].emoji} {CAT[sel.cat].label}</span><span className="small muted">📍 {sel.area}</span></div>
                <p>{sel.desc}</p>
                {sel.tip && <p className="tip">💡 {sel.tip}</p>}
                <NavLinks p={sel} />
                <div className="btn-row" style={{ marginTop: 8 }}>
                  <button className="btn btn-sm" onClick={() => sel.id === 'hotel' && !sel.zh ? openHotelEditor() : openDriverCard(sel)}>🚕 โชว์คนขับ</button>
                  {sel.id === 'hotel' ? <button className="btn btn-sm" onClick={openHotelEditor}>✏️ แก้ไขที่พัก</button> : <button className="btn btn-primary btn-sm" onClick={() => openAddToPlan(sel)}>＋ เพิ่มลงแผน</button>}
                </div>
              </div>
            )}
          </div>
          <p className="small muted center" style={{ margin: '6px 0 0' }}>แผนที่ภาพประกอบ ตำแหน่งโดยประมาณ · ลาก/ถ่างนิ้วเพื่อซูม</p>

          <div className="section-title" style={{ marginTop: 18 }}><h2>ที่เที่ยว{CITIES_INFO[city].name}</h2><span className="small muted">{list.length} ที่</span></div>
          <div className="place-list">
            {list.map(p => (
              <button key={p.id} className={`card place-card ${sel?.id === p.id ? 'on' : ''}`} onClick={() => { pick(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <span className="em" style={{ background: CAT[p.cat].color + '22' }}>{p.emoji}</span>
                <span className="tx"><b>{p.th.replace(/\s*\(.*\)/, '')}</b><small>{p.zh} · {p.area}</small></span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
