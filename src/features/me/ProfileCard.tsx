// การ์ดโปรไฟล์ Ploy / Dream — วันเกิด อายุ จำนวนวันที่คบกัน (อยู่บนสุดของเมนูตั้งค่า แสดงของคนที่ล็อกอินอยู่)
import { Character } from '../../characters/Character';
import { diffDays, fmtDate, nextYearly, todayStr, ymd } from '../../lib/date';
import { PROFILE } from '../../lib/store';
import type { Who } from '../../lib/types';

export function ProfileCard({ who, onClick }: { who: Who; onClick?: () => void }) {
  const today = todayStr();
  const name = who === 'A' ? PROFILE.nameA : PROFILE.nameB;
  const birth = who === 'A' ? PROFILE.birthA : PROFILE.birthB;
  const bdLeft = diffDays(today, nextYearly(birth, today));
  const days = diffDays(PROFILE.startDate, today) + 1;
  const Tag = onClick ? 'button' : 'section';
  return (
    <Tag className="card profile-card" onClick={onClick}>
      <div className="pc-char"><Character who={who === 'A' ? 'ploy' : 'dream'} /></div>
      <div className="grow">
        <h2>{name}</h2>
        <div className="small muted">🎂 เกิด {fmtDate(birth, { long: true })}</div>
        <div className="small muted">อายุ {ymd(birth, today).y} ปี</div>
        <div className="small muted">💕 คบกันมาแล้ว {days.toLocaleString()} วัน</div>
        <span className={`chip ${bdLeft <= 30 ? 'pink' : 'lav'}`} style={{ marginTop: 8 }}>{bdLeft === 0 ? 'วันนี้วันเกิด! 🎉' : `วันเกิดอีก ${bdLeft} วัน`}</span>
      </div>
    </Tag>
  );
}
