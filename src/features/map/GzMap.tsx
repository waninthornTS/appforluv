// แผนที่กวางโจวแบบภาพประกอบ (SVG ใช้ออฟไลน์ได้): ลากเลื่อน / ถ่างนิ้วซูม / กดหมุดดูรายละเอียด
// มาตราส่วนโดยประมาณ ใช้ดูภาพรวมว่าที่ไหนอยู่แถวไหน — จะเดินทางจริงให้กด "นำทาง"
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CAT, type CityId, type Place } from './places';

type LL = [number, number];
export type Proj = (lat: number, lng: number) => [number, number];
interface CityCfg { W: number; H: number; b: { lat0: number; lat1: number; lng0: number; lng1: number }; init: LL; initDiv: number; airportBanner: boolean; Base: (p: { P: Proj }) => ReactNode }
const mkProj = (c: Pick<CityCfg, 'W' | 'H' | 'b'>): Proj => (lat, lng) => [(lng - c.b.lng0) / (c.b.lng1 - c.b.lng0) * c.W, (c.b.lat0 - lat) / (c.b.lat0 - c.b.lat1) * c.H];
const smooth = (p: [number, number][]) => p.reduce((d, [x, y], i, a) => {
  if (!i) return `M${x},${y}`;
  const [px, py] = a[i - 1], mx = (px + x) / 2, my = (py + y) / 2;
  return d + ` Q${px},${py} ${mx},${my}` + (i === a.length - 1 ? ` T${x},${y}` : '');
}, '');
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
const area = (p: [number, number][]) => line(p) + 'Z';
const Blob = ({ P, c, rx, ry, fill }: { P: Proj; c: LL; rx: number; ry: number; fill: string }) => { const [x, y] = P(...c); return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} />; };
const Name = ({ P, t, c, s = 22, rot = 0, fill = '#B8A98A' }: { P: Proj; t: string; c: LL; s?: number; rot?: number; fill?: string }) => { const [x, y] = P(...c); return <text x={x} y={y} fontSize={s} fontWeight="700" fill={fill} textAnchor="middle" opacity=".9" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{t}</text>; };

// ---------- กวางโจว ----------
function GzBase({ P }: { P: Proj }) {
  const pts = (ll: LL[]) => ll.map(([a, b]) => P(a, b));
  const RIVER = pts([[23.06, 113.17], [23.083, 113.205], [23.097, 113.232], [23.105, 113.25], [23.108, 113.27], [23.106, 113.295], [23.103, 113.32], [23.096, 113.345], [23.085, 113.372], [23.07, 113.43]]);
  const RIVER_REAR = pts([[23.097, 113.30], [23.083, 113.33], [23.077, 113.36], [23.083, 113.40], [23.075, 113.43]]);
  const METRO1 = pts([[23.075, 113.215], [23.1115, 113.2447], [23.1255, 113.2435], [23.1275, 113.2545], [23.1255, 113.265], [23.1285, 113.2815], [23.1305, 113.2905], [23.1325, 113.30], [23.1365, 113.3185], [23.1385, 113.3265], [23.15, 113.325]]);
  const METRO2 = pts([[23.198, 113.285], [23.165, 113.265], [23.1425, 113.2655], [23.1255, 113.265], [23.1195, 113.263], [23.1, 113.265], [23.05, 113.27], [22.989, 113.269]]);
  const rv = P(23.0975, 113.2985);
  return (
    <>
      <rect width="1000" height="1050" fill="#F5EFDF" />
      <Blob P={P} c={[23.185, 113.301]} rx={105} ry={82} fill="#CFE6C2" />
      <Blob P={P} c={[23.1425, 113.2655]} rx={34} ry={26} fill="#C4E0B8" />
      <Blob P={P} c={[23.065, 113.355]} rx={85} ry={48} fill="#D3E9C7" />
      <Blob P={P} c={[23.0, 113.33]} rx={70} ry={52} fill="#D7EACB" />
      <path d={smooth(RIVER_REAR)} fill="none" stroke="#BFE0F3" strokeWidth="18" strokeLinecap="round" />
      <path d={smooth(RIVER)} fill="none" stroke="#A8D6F0" strokeWidth="40" strokeLinecap="round" />
      <path d={smooth(RIVER)} fill="none" stroke="#C6E6F7" strokeWidth="22" strokeLinecap="round" />
      <path d={line(METRO2)} fill="none" stroke="#7FB2E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".65" />
      <path d={line(METRO1)} fill="none" stroke="#F2C14E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
      <text x={rv[0]} y={rv[1] - 26} fontSize="17" fill="#6FA7C9" fontWeight="700" transform={`rotate(-4 ${rv[0]} ${rv[1]})`}>แม่น้ำจูเจียง</text>
      {([['เยฺว่ซิ่ว', 23.133, 113.255], ['ลี่วาน', 23.12, 113.228], ['เทียนเหอ', 23.14, 113.335], ['ไห่จู้', 23.075, 113.285], ['พานยวี๋', 23.02, 113.3, 24], ['ไป๋หยุน', 23.2, 113.34]] as [string, number, number, number?][]).map(([t, la, ln, s]) => <Name key={t} P={P} t={t} c={[la, ln]} s={s || 22} />)}
    </>
  );
}

// ---------- เสินเจิ้น ----------
function SzBase({ P }: { P: Proj }) {
  const pts = (ll: LL[]) => ll.map(([a, b]) => P(a, b));
  const SEA_W = pts([[22.85, 113.78], [22.70, 113.795], [22.64, 113.815], [22.585, 113.845], [22.53, 113.875], [22.49, 113.915], [22.47, 113.935], [22.485, 113.97], [22.50, 114.0], [22.512, 114.045], [22.45, 114.05], [22.45, 113.78]]);
  const SEA_E = pts([[22.535, 114.15], [22.555, 114.2], [22.575, 114.255], [22.595, 114.295], [22.60, 114.33], [22.61, 114.42], [22.45, 114.42], [22.45, 114.17], [22.50, 114.17]]);
  const HK = pts([[22.512, 114.045], [22.52, 114.066], [22.527, 114.10], [22.531, 114.115], [22.535, 114.15], [22.50, 114.17], [22.45, 114.17], [22.45, 114.05]]);
  const METRO1 = pts([[22.531, 114.114], [22.545, 114.1], [22.549, 114.07], [22.5385, 114.055], [22.535, 114.03], [22.5365, 114.0], [22.538, 113.975], [22.543, 113.95], [22.538, 113.92], [22.55, 113.89], [22.585, 113.855], [22.639, 113.815]]);
  const METRO4 = pts([[22.5195, 114.066], [22.54, 114.0585], [22.57, 114.06], [22.61, 114.03]]);
  const BORDER = pts([[22.5195, 114.066], [22.527, 114.10], [22.531, 114.115]]);
  return (
    <>
      <rect width="1000" height="680" fill="#F5EFDF" />
      <Blob P={P} c={[22.79, 114.2]} rx={170} ry={48} fill="#D3E9C7" />
      <Blob P={P} c={[22.575, 114.185]} rx={62} ry={40} fill="#CFE6C2" />
      <Blob P={P} c={[22.64, 113.985]} rx={52} ry={38} fill="#D3E9C7" />
      <Blob P={P} c={[22.555, 114.058]} rx={20} ry={14} fill="#C4E0B8" />
      <Blob P={P} c={[22.74, 114.3]} rx={80} ry={36} fill="#D7EACB" />
      <path d={area(SEA_W)} fill="#C6E6F7" stroke="#A8D6F0" strokeWidth="6" />
      <path d={area(SEA_E)} fill="#C6E6F7" stroke="#A8D6F0" strokeWidth="6" />
      <path d={area(HK)} fill="#ECE5D2" />
      <Blob P={P} c={[22.703, 114.352]} rx={22} ry={13} fill="#B9DDF3" />
      <path d={line(BORDER)} fill="none" stroke="#C9A06A" strokeWidth="3" strokeDasharray="7 6" />
      <path d={line(METRO4)} fill="none" stroke="#E3615F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
      <path d={line(METRO1)} fill="none" stroke="#6DBE6D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".75" />
      <Name P={P} t="🇭🇰 ฮ่องกง" c={[22.485, 114.105]} s={20} fill="#A8987A" />
      <Name P={P} t="อ่าวเสินเจิ้น" c={[22.485, 113.99]} s={16} rot={-8} fill="#6FA7C9" />
      <Name P={P} t="ทะเลจีนใต้" c={[22.52, 114.3]} s={17} fill="#6FA7C9" />
      {([['ฝูเทียน', 22.535, 114.04], ['หลัวหู', 22.555, 114.135], ['หนานซาน', 22.515, 113.915], ['เป่าอัน', 22.69, 113.88], ['หลงกั่ง', 22.675, 114.2], ['ผิงซาน', 22.755, 114.35], ['หลงหัว', 22.66, 114.04]] as [string, number, number][]).map(([t, la, ln]) => <Name key={t} P={P} t={t} c={[la, ln]} />)}
    </>
  );
}

const CITY: Record<CityId, CityCfg> = {
  gz: { W: 1000, H: 1050, b: { lat0: 23.22, lat1: 22.97, lng0: 113.17, lng1: 113.43 }, init: [23.122, 113.285], initDiv: 620, airportBanner: true, Base: GzBase },
  sz: { W: 1000, H: 680, b: { lat0: 22.85, lat1: 22.45, lng0: 113.78, lng1: 114.42 }, init: [22.6, 114.12], initDiv: 1000, airportBanner: false, Base: SzBase },
};
export const projectFor = (city: CityId): Proj => mkProj(CITY[city]);

interface View { k: number; tx: number; ty: number }
const short = (t: string) => t.replace(/\s*\(.*\)/, '').replace(/^(โรงแรม |สนามบิน|สถานี)/, m => m);

export interface MapPin { place: Place; n?: number }
export function GzMap({ city, pins, route, selectedId, focus, fit, onSelect }: {
  city: CityId; pins: Place[]; route: MapPin[]; selectedId?: string; focus?: { id: string; t: number }; fit?: { box: ReturnType<typeof boundsOf>; t: number }; onSelect: (p: Place) => void;
}) {
  const cfg = CITY[city], MAP_W = cfg.W, MAP_H = cfg.H;
  const project = useMemo(() => mkProj(cfg), [cfg]);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 520 });
  const [view, setView] = useState<View>({ k: 0.6, tx: 0, ty: 0 });
  const inited = useRef(false);
  const minK = Math.max(size.w / MAP_W, size.h / MAP_H);

  const clamp = useCallback((v: View, s = size): View => {
    const mk = Math.max(s.w / MAP_W, s.h / MAP_H);
    const k = Math.min(4, Math.max(mk, v.k));
    return { k, tx: Math.min(0, Math.max(s.w - MAP_W * k, v.tx)), ty: Math.min(0, Math.max(s.h - MAP_H * k, v.ty)) };
  }, [size]);
  const center = useCallback((x: number, y: number, k: number, s = size) => setView(clamp({ k, tx: s.w / 2 - x * k, ty: s.h / 2 - y * k }, s)), [clamp, size]);

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => {
      const s = { w: el.clientWidth, h: el.clientHeight };
      setSize(s);
      if (!inited.current && s.w) { inited.current = true; const [x, y] = project(...cfg.init); center(x, y, Math.max(s.w / cfg.initDiv, s.w / MAP_W, s.h / MAP_H), s); }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [center]);

  // กดเลือกจากรายการ → เลื่อนไปที่หมุด
  useEffect(() => {
    if (!focus) return;
    const p = pins.find(x => x.id === focus.id);
    if (p?.lat != null && p.lng != null) { const [x, y] = project(p.lat, p.lng); center(x, y, Math.max(view.k, 1.4)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.t]);

  // ซูมให้เห็นทั้งเส้นทางของวันที่เลือก
  useEffect(() => {
    const b = fit?.box;
    if (b) center(b.cx, b.cy, Math.min(2.6, Math.min(size.w / (b.w + 220), size.h / (b.h + 260))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fit?.t]);

  // ลากเลื่อน + ถ่างนิ้วซูม + ล้อเมาส์
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ d: number; k: number } | null>(null);
  const moved = useRef(false);
  const rect = () => box.current!.getBoundingClientRect();
  const zoomAt = (cx: number, cy: number, f: number) => setView(v => {
    const k = Math.min(4, Math.max(minK, v.k * f)), r = k / v.k;
    return clamp({ k, tx: cx - (cx - v.tx) * r, ty: cy - (cy - v.ty) * r });
  });
  const down = (e: React.PointerEvent) => { ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved.current = false; gesture.current = null; };
  const move = (e: React.PointerEvent) => {
    const p = ptrs.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (gesture.current) zoomAt((a.x + b.x) / 2 - rect().left, (a.y + b.y) / 2 - rect().top, d / gesture.current.d);
      gesture.current = { d, k: view.k }; moved.current = true;
    } else if (ptrs.current.size === 1) {
      if (Math.abs(dx) + Math.abs(dy) > 1) moved.current = true;
      if (moved.current) setView(v => clamp({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
    }
  };
  const up = (e: React.PointerEvent) => { ptrs.current.delete(e.pointerId); gesture.current = null; };
  const wheel = (e: React.WheelEvent) => zoomAt(e.clientX - rect().left, e.clientY - rect().top, e.deltaY < 0 ? 1.2 : 1 / 1.2);

  const { k, tx, ty } = view;
  const sx = (x: number) => x * k + tx, sy = (y: number) => y * k + ty;
  const routePts = useMemo(() => route.filter(r => r.place.lat != null).map(r => project(r.place.lat!, r.place.lng!)), [route]);
  const nOf = useMemo(() => { const m = new Map<string, number[]>(); route.forEach(r => { if (r.n) m.set(r.place.id, [...(m.get(r.place.id) || []), r.n]); }); return m; }, [route]);
  const showLabels = k > 1.25;
  const airport = cfg.airportBanner ? pins.find(p => p.id === 'airport') : undefined;

  return (
    <div className="gzmap" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}>
      <svg width={size.w} height={size.h} role="img" aria-label="แผนที่">
        <g transform={`translate(${tx} ${ty}) scale(${k})`}>
          <cfg.Base P={project} />
          {routePts.length > 1 && <path d={line(routePts)} fill="none" stroke="#F2548A" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />}
        </g>

        {pins.filter(p => p.lat != null && !(cfg.airportBanner && p.id === 'airport')).map(p => {
          const [x, y] = project(p.lat!, p.lng!), on = selectedId === p.id, c = CAT[p.cat].color, ns = nOf.get(p.id);
          return (
            <g key={p.id} className={`gz-pin ${on ? 'on' : ''}`} transform={`translate(${sx(x)} ${sy(y)})`} onClick={() => { if (!moved.current) onSelect(p); }} role="button" aria-label={p.th}>
              <circle r={on ? 21 : 17} fill="#fff" stroke={on ? '#F2548A' : c} strokeWidth={on ? 4 : 3} />
              <text y="6.5" textAnchor="middle" fontSize={on ? 22 : 19}>{p.emoji}</text>
              {ns && <g transform="translate(14 -15)"><circle r="10" fill="#F2548A" stroke="#fff" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{ns.join(',')}</text></g>}
              {(showLabels || on || ns) && <text y="35" textAnchor="middle" fontSize={11.5 / Math.max(.8, Math.min(1.2, k))} fontWeight="700" className="gz-lbl">{short(p.th)}</text>}
            </g>
          );
        })}
        {airport && (
          <g className={`gz-pin ${selectedId === 'airport' ? 'on' : ''}`} transform={`translate(${Math.min(size.w - 60, Math.max(60, sx(project(23.17, 113.29)[0])))} 30)`} onClick={() => onSelect(airport)} role="button" aria-label={airport.th}>
            <rect x="-52" y="-18" width="104" height="36" rx="18" fill="#fff" stroke={CAT.travel.color} strokeWidth="3" />
            <text x="-32" y="7" textAnchor="middle" fontSize="19">✈️</text>
            <text x="8" y="-1" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4A6FA5">สนามบิน</text>
            <text x="12" y="11" textAnchor="middle" fontSize="10" fill="#8A7B88">↑ เหนือ ~35กม.</text>
          </g>
        )}
        <g transform={`translate(${size.w - 26} ${size.h - 30})`} className="gz-north"><circle r="15" fill="#fff" opacity=".85" /><path d="M0-11 L5 3 L0 0 L-5 3Z" fill="#F2548A" /><text y="12" textAnchor="middle" fontSize="8" fontWeight="800" fill="#8A7B88">N</text></g>
      </svg>
      <div className="gz-zoom">
        <button onClick={() => zoomAt(size.w / 2, size.h / 2, 1.5)} aria-label="ซูมเข้า">＋</button>
        <button onClick={() => zoomAt(size.w / 2, size.h / 2, 1 / 1.5)} aria-label="ซูมออก">－</button>
      </div>
    </div>
  );
}

/** ซูมให้เห็นทุกหมุดของรายการนี้ */
export function boundsOf(city: CityId, places: Place[]) {
  const project = projectFor(city);
  const ps = places.filter(p => p.lat != null).map(p => project(p.lat!, p.lng!));
  if (!ps.length) return null;
  const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
