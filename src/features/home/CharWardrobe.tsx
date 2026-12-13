// ตู้เสื้อผ้า Ploy / Dream (ปุ่มไม้แขวนเสื้อมุมขวาล่างของฉากหน้าแรก) — เลือกคน แล้วเลือกชุด + หัว (หมวก/ทรงผม) ใส่คู่กันได้ ขึ้นในฉากทันที
import { useState } from 'react';
import { Character } from '../../characters/Character';
import { CHAR_ITEMS, hasCombo, itemName, itemThumb, setWorn, SLOT_NAME, useWearImage, useWorn, type Slot } from '../../characters/hats';
import type { CharKey } from '../../characters/svg';
import { PROFILE } from '../../lib/store';
import { Seg } from '../../ui/controls';
import { openSheet, toast } from '../../ui/overlays';
import { HangerIcon } from '../dino/wardrobe';
import { sfx } from '../dino/sfx';

export { HangerIcon };

function Preview({ who }: { who: CharKey }) {
  const img = useWearImage(who, useWorn(who), 110, 150);
  return (
    <div className="cw-person">
      {img ? <img className="char char-img" src={img.src} style={img.style} alt={who} draggable={false} /> : <Character who={who} />}
    </div>
  );
}

let lastSlot: Slot = 'body';
function CharWardrobe() {
  const [who, setWho] = useState<CharKey>('ploy');
  const [slot, setSlotS] = useState<Slot>(lastSlot);
  const setSlot = (s: Slot) => { lastSlot = s; setSlotS(s); };
  const worn = useWorn(who);
  const name = who === 'ploy' ? PROFILE.nameA : PROFILE.nameB;
  const pick = (id?: string) => {
    sfx.click();
    setWorn(who, slot, id);
    if (id) toast(`${name}ใส่${itemName(id)}แล้ว ✨`);
  };
  const missing = (worn.body || worn.head) && !hasCombo(who, worn);
  return (
    <div className="wardrobe">
      <div className="ward-stage cw-stage"><Preview who="ploy" /><Preview who="dream" /></div>
      {missing && <p className="small muted ward-note">รูปแบบที่ใส่ครบทั้งชุดและหัวคู่นี้กำลังจะมาเร็วๆ นี้ ✨</p>}
      <Seg<CharKey> value={who} onChange={setWho} options={[['ploy', PROFILE.nameA], ['dream', PROFILE.nameB]]} />
      <Seg<Slot> value={slot} onChange={setSlot} options={(['body', 'head'] as Slot[]).map(s => [s, SLOT_NAME[s]])} />
      <div className="ward-grid">
        <button className={`ward-item none ${!worn[slot] ? 'on' : ''}`} onClick={() => pick(undefined)}><span className="ofit-thumb emo">🚫</span><b>ไม่ใส่</b></button>
        {CHAR_ITEMS.filter(i => i.slot === slot).map(i => (
          <button key={i.id} className={`ward-item ${worn[slot] === i.id ? 'on' : ''}`} onClick={() => pick(worn[slot] === i.id ? undefined : i.id)}>
            <ItemThumb id={i.id} emoji={i.emoji} /><b>{i.name}</b>
          </button>
        ))}
        <div className="ward-item soon-slot" aria-label="Coming soon"><span>Coming soon</span></div>
      </div>
    </div>
  );
}

export function openCharWardrobe() {
  sfx.click();
  openSheet({ title: 'แต่งตัว 👗', render: () => <CharWardrobe /> });
}

function ItemThumb({ id, emoji }: { id: string; emoji: string }) {
  const src = itemThumb(id);
  return src ? <img className="ofit-thumb" src={src} alt="" draggable={false} /> : <span className="ofit-thumb emo">{emoji}</span>;
}
