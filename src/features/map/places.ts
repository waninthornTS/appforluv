// สถานที่ในกวางโจว (กวางตุ้ง จีน) สำหรับแผนที่ + แผนการเที่ยว
// พิกัดเป็นค่าโดยประมาณ ใช้วางหมุดบนแผนที่ภาพประกอบเท่านั้น — จะไปจริงให้กด "นำทาง" (เปิด Amap / Google Maps ด้วยชื่อสถานที่)
export type PlaceCat = 'travel' | 'sight' | 'culture' | 'food' | 'shop' | 'nature' | 'fun' | 'stay';
export const CAT: Record<PlaceCat, { label: string; emoji: string; color: string }> = {
  travel: { label: 'เดินทาง', emoji: '✈️', color: '#6E9BD6' },
  stay: { label: 'ที่พัก', emoji: '🏨', color: '#F2548A' },
  sight: { label: 'ไฮไลต์', emoji: '🌟', color: '#F5A623' },
  culture: { label: 'วัฒนธรรม', emoji: '🏯', color: '#B7791F' },
  food: { label: 'กิน', emoji: '🥟', color: '#E8604C' },
  shop: { label: 'ช้อป', emoji: '🛍️', color: '#9B6DE0' },
  nature: { label: 'ธรรมชาติ', emoji: '🌳', color: '#3FA060' },
  fun: { label: 'เล่น', emoji: '🎡', color: '#17A2B8' },
};

export type CityId = 'gz' | 'sz';
export const CITIES_INFO: Record<CityId, { name: string; zh: string; emoji: string }> = {
  gz: { name: 'กวางโจว', zh: '广州', emoji: '🗼' },
  sz: { name: 'เสินเจิ้น', zh: '深圳', emoji: '🦖' },
};

export interface Place {
  id: string;
  city: CityId;
  cat: PlaceCat;
  emoji: string;
  th: string; // ชื่อไทย
  zh: string; // ชื่อจีน — โชว์ให้คนขับ/เสิร์ชใน Amap
  py?: string; // พินอิน
  en: string;
  lat?: number;
  lng?: number;
  area: string; // เขต/ย่าน
  desc: string;
  tip?: string;
}

type Raw = Omit<Place, 'city'>;
const GZ: Raw[] = [
  { id: 'airport', cat: 'travel', emoji: '✈️', th: 'สนามบินกวางโจวไป๋หยุน', zh: '广州白云国际机场', py: 'Guǎngzhōu Báiyún Guójì Jīchǎng', en: 'Guangzhou Baiyun International Airport (CAN)', lat: 23.392, lng: 113.299, area: 'เขตไป๋หยุน (ทางเหนือ)', desc: 'สนามบินหลักของกวางโจว ห่างตัวเมืองประมาณ 30–40 กม.', tip: 'ไป–กลับตัวเมืองด้วย DiDi หรือรถไฟฟ้าสาย 3 / สาย 18 ก็ได้ ช่วงเร่งด่วนรถอาจติด' },
  { id: 'gz-south', cat: 'travel', emoji: '🚄', th: 'สถานีรถไฟกวางโจวใต้', zh: '广州南站', py: 'Guǎngzhōu Nánzhàn', en: 'Guangzhou South Railway Station', lat: 22.989, lng: 113.269, area: 'เขตพานยวี๋ (ทางใต้)', desc: 'สถานีรถไฟความเร็วสูงหลัก ไปฮ่องกง/เซินเจิ้น/เมืองอื่นๆ', tip: 'ไปตัวเมืองได้ทางรถไฟฟ้าสาย 2 / สาย 7' },
  { id: 'gz-east', cat: 'travel', emoji: '🚆', th: 'สถานีรถไฟกวางโจวตะวันออก', zh: '广州东站', py: 'Guǎngzhōu Dōngzhàn', en: 'Guangzhou East Railway Station', lat: 23.150, lng: 113.325, area: 'เทียนเหอ', desc: 'สถานีรถไฟที่ไปฮ่องกง (สายตรง) และเมืองในกวางตุ้ง' },
    { id: 'hotel', cat: 'stay', emoji: '🏨', th: 'โรงแรม E-Charm Plus', zh: '广州市大南路82号', py: 'Guǎngzhōu Shì Dànán Lù 82 Hào', en: 'Echarm Plus Hotel, No. 82 Danan Road, Guangzhou', lat: 23.1185, lng: 113.2695, area: 'ถนน大南路 (ต้านหนานลู่) เลขที่ 82 · ใกล้ถนนคนเดินปักกิ่ง', desc: 'ที่พักของเรา ที่อยู่: 82 大南路 กวางโจว กวางตุ้ง ตำแหน่งหมุดเป็นค่าประมาณตามถนน ถ้าได้พิกัดจริงจาก Agoda/Google Maps กด "แก้ไขที่พัก" เพื่อแก้', tip: 'โชว์ชื่อ/ที่อยู่ภาษาจีนนี้ให้คนขับ DiDi — ถ้ามีชื่อโรงแรมภาษาจีนจากใบจอง ใส่เพิ่มในแก้ไขที่พักได้' },
  { id: 'canton-tower', cat: 'sight', emoji: '🗼', th: 'หอคอยกวางโจว (Canton Tower)', zh: '广州塔', py: 'Guǎngzhōu Tǎ', en: 'Canton Tower', lat: 23.109, lng: 113.3245, area: 'ไห่จู้ / จูเจียงนิวทาวน์', desc: 'แลนด์มาร์กของเมือง ขึ้นชมวิวเมือง ไฟสวยตอนกลางคืน', tip: 'ไปตอนพระอาทิตย์ตกแล้วอยู่ดูไฟ จะได้เห็นทั้งวิวกลางวันและกลางคืน' },
  { id: 'huacheng', cat: 'sight', emoji: '🌃', th: 'จัตุรัสฮวาเฉิง (Flower City Square)', zh: '花城广场', py: 'Huāchéng Guǎngchǎng', en: 'Huacheng Square, Zhujiang New Town', lat: 23.1175, lng: 113.3215, area: 'จูเจียงนิวทาวน์', desc: 'ลานกว้างกลางย่านตึกสูง เดินเล่นถ่ายรูปกับ Canton Tower ใกล้โรงอุปรากร/พิพิธภัณฑ์' },
  { id: 'gd-museum', cat: 'culture', emoji: '🏛️', th: 'พิพิธภัณฑ์มณฑลกวางตุ้ง', zh: '广东省博物馆', py: 'Guǎngdōng Shěng Bówùguǎn', en: 'Guangdong Museum', lat: 23.1155, lng: 113.3295, area: 'จูเจียงนิวทาวน์', desc: 'พิพิธภัณฑ์ใหญ่ ประวัติศาสตร์และศิลปะกวางตุ้ง เข้าฟรี (อาจต้องจองหรือสแกนบัตรตามช่วง)', tip: 'เช็กวันหยุด/การจองล่วงหน้าก่อนไป' },
  { id: 'shamian', cat: 'culture', emoji: '⛪', th: 'เกาะซาเมี่ยน', zh: '沙面岛', py: 'Shāmiàn Dǎo', en: 'Shamian Island', lat: 23.1072, lng: 113.2435, area: 'ลี่วาน', desc: 'เกาะเล็กๆ อาคารยุโรปยุคเก่า ร่มรื่น เดินถ่ายรูปชิลล์ๆ มีคาเฟ่เยอะ' },
  { id: 'shangxiajiu', cat: 'shop', emoji: '🏮', th: 'ถนนคนเดินซ่างเซี่ยจิ่ว', zh: '上下九步行街', py: 'Shàngxiàjiǔ Bùxíngjiē', en: 'Shangxiajiu Pedestrian Street', lat: 23.1135, lng: 113.2448, area: 'ลี่วาน', desc: 'ถนนคนเดินเก่าแก่ ตึกอาเขต ร้านขนมและของกิน คึกคักตอนเย็น' },
  { id: 'yongqingfang', cat: 'culture', emoji: '🏘️', th: 'ย่านหย่งชิ่งฟาง', zh: '永庆坊', py: 'Yǒngqìng Fāng', en: 'Yongqing Fang', lat: 23.1162, lng: 113.2398, area: 'ลี่วาน', desc: 'ย่านบ้านเก่าสไตล์หลิ่งหนาน ปรับเป็นร้านคาเฟ่/งานคราฟต์ ริมแม่น้ำ' },
  { id: 'taotaoju', cat: 'food', emoji: '🥟', th: 'เถาเถาจวี๋ (ติ่มซำเก่าแก่)', zh: '陶陶居', py: 'Táotáojū', en: 'Tao Tao Ju (dim sum)', lat: 23.1166, lng: 113.2467, area: 'ลี่วาน (ใกล้ซ่างเซี่ยจิ่ว)', desc: 'ร้านติ่มซำ/น้ำชาแบบกวางตุ้งเก่าแก่ — กินเช้าถึงสาย คนเยอะ ควรมาเช้า', tip: 'สาขา/เวลาเปิดเปลี่ยนได้ ลองเช็กใน Amap ก่อนไป' },
  { id: 'chen-clan', cat: 'culture', emoji: '🏯', th: 'วัดตระกูลเฉิน (Chen Clan Academy)', zh: '陈家祠', py: 'Chénjiācí', en: 'Chen Clan Ancestral Hall', lat: 23.1257, lng: 113.243, area: 'ลี่วาน', desc: 'ศาลบรรพบุรุษตระกูลเฉิน สถาปัตยกรรมกวางตุ้ง แกะสลักละเอียดมาก', tip: 'รถไฟฟ้า สาย 1 / สาย 8 สถานี Chenjiaci (陈家祠)' },
  { id: 'sacred-heart', cat: 'culture', emoji: '⛪', th: 'โบสถ์เซนต์ฮาร์ท (Sacred Heart Cathedral)', zh: '石室圣心大教堂', py: 'Shíshì Shèngxīn Dàjiàotáng', en: 'Sacred Heart Cathedral', lat: 23.1243, lng: 113.2582, area: 'เยฺว่ซิ่ว', desc: 'โบสถ์หินแบบโกธิกกลางเมือง ถ่ายรูปสวย ใกล้ถนนคนเดินปักกิ่ง' },
  { id: 'beijing-rd', cat: 'shop', emoji: '🛍️', th: 'ถนนคนเดินปักกิ่ง (Beijing Road)', zh: '北京路步行街', py: 'Běijīnglù Bùxíngjiē', en: 'Beijing Road Pedestrian Street', lat: 23.1272, lng: 113.2697, area: 'เยฺว่ซิ่ว', desc: 'ย่านช้อป/ของกินใจกลางเมือง มีซากถนนโบราณใต้พื้นกระจก ใกล้โบสถ์และห้างต่างๆ' },
  { id: 'sysu-hall', cat: 'culture', emoji: '🏛️', th: 'หอรำลึกซุนยัตเซ็น', zh: '中山纪念堂', py: 'Zhōngshān Jìniàntáng', en: 'Sun Yat-sen Memorial Hall', lat: 23.1388, lng: 113.2685, area: 'เยฺว่ซิ่ว', desc: 'อาคารหลังคาสีฟ้าสไตล์จีนผสมตะวันตก สวนสวยรอบๆ' },
  { id: 'nanyue', cat: 'culture', emoji: '🏺', th: 'พิพิธภัณฑ์สุสานเจ้าเยว่ใต้ (Nanyue)', zh: '南越王博物院', py: 'Nányuè Wáng Bówùyuàn', en: "Museum of the Nanyue King's Tomb", lat: 23.1385, lng: 113.2625, area: 'เยฺว่ซิ่ว', desc: 'สุสานกษัตริย์ราชวงศ์ฮั่นยุคโบราณและโบราณวัตถุ (ถ้าชอบประวัติศาสตร์)' },
  { id: 'yuexiu-park', cat: 'nature', emoji: '🌳', th: 'สวนเยฺว่ซิ่ว (แพะห้าตัว)', zh: '越秀公园', py: 'Yuèxiù Gōngyuán', en: 'Yuexiu Park', lat: 23.1425, lng: 113.2655, area: 'เยฺว่ซิ่ว', desc: 'สวนใหญ่กลางเมือง มีรูปปั้นแพะทั้งห้า สัญลักษณ์ของกวางโจว', tip: 'รถไฟฟ้า สาย 2 สถานี Yuexiu Park (越秀公园)' },
  { id: 'baiyun-mt', cat: 'nature', emoji: '⛰️', th: 'ภูเขาไป๋หยุน', zh: '白云山', py: 'Báiyún Shān', en: 'Baiyun Mountain', lat: 23.185, lng: 113.301, area: 'ไป๋หยุน', desc: 'ภูเขา "ปอดของเมือง" เดินป่า/นั่งกระเช้า วิวทั้งเมือง', tip: 'ใช้เวลาครึ่งวัน เตรียมรองเท้าสบาย' },
  { id: 'taikoo', cat: 'shop', emoji: '🏬', th: 'ไท่กู่ฮุ่ย / เทียนเหอ', zh: '太古汇', py: 'Tàigǔ Huì', en: 'Taikoo Hui, Tianhe', lat: 23.1348, lng: 113.332, area: 'เทียนเหอ', desc: 'ห้างหรูและย่านช้อปหลักของเทียนเหอ ร้านอาหารและคาเฟ่เยอะ' },
  { id: 'chimelong', cat: 'fun', emoji: '🎡', th: 'ฉางหลงพาราไดซ์ / ซาฟารี', zh: '长隆旅游度假区', py: 'Chánglóng Lǚyóu Dùjiàqū', en: 'Chimelong Resort', lat: 23.002, lng: 113.331, area: 'พานยวี๋ (ทางใต้)', desc: 'สวนสนุก ซาฟารีปาร์ค และสวนสัตว์ — ต้องใช้เวลาทั้งวัน', tip: 'ซื้อตั๋วล่วงหน้าออนไลน์ มักถูกกว่าและไม่ต้องรอคิว' },
];

// ---------- เสินเจิ้น ----------
const SZ: Raw[] = [
  { id: 'sz-airport', cat: 'travel', emoji: '✈️', th: 'สนามบินเสินเจิ้นเป่าอัน', zh: '深圳宝安国际机场', py: 'Shēnzhèn Bǎo’ān Guójì Jīchǎng', en: "Shenzhen Bao'an International Airport (SZX)", lat: 22.639, lng: 113.811, area: 'เป่าอัน (ฝั่งตะวันตก)', desc: 'สนามบินหลักของเสินเจิ้น ไปตัวเมืองด้วยรถไฟฟ้าสาย 11 (ถึง Futian/Shekou) หรือ DiDi', tip: 'ไป Futian/Luohu ด้วย DiDi ประมาณ 45–60 นาที' },
  { id: 'sz-north', cat: 'travel', emoji: '🚄', th: 'สถานีรถไฟเสินเจิ้นเหนือ', zh: '深圳北站', py: 'Shēnzhèn Běizhàn', en: 'Shenzhen North Railway Station', lat: 22.609, lng: 114.029, area: 'หลงหัว', desc: 'สถานีรถไฟความเร็วสูงหลัก จากกวางโจวใต้มาประมาณ 30–40 นาที', tip: 'เข้าเมืองได้ด้วยรถไฟฟ้าสาย 4 / 5 / 6' },
  { id: 'sz-futian-st', cat: 'travel', emoji: '🚆', th: 'สถานีรถไฟฝูเทียน', zh: '福田站', py: 'Fútián Zhàn', en: 'Futian High-Speed Station', lat: 22.5375, lng: 114.056, area: 'ฝูเทียน (ใจกลางเมือง)', desc: 'สถานีใต้ดินกลางเมือง ต่อรถไฟไปกวางโจวและฮ่องกง (West Kowloon)' },
  { id: 'luohu', cat: 'travel', emoji: '🛂', th: 'ด่านหลัวหู (Lo Wu)', zh: '罗湖口岸', py: 'Luóhú Kǒu’àn', en: 'Luohu / Lo Wu Border Crossing', lat: 22.531, lng: 114.1135, area: 'หลัวหู', desc: 'ด่านข้ามไปฮ่องกงที่นิยมที่สุด ติดสถานีรถไฟฟ้า Luohu', tip: 'เตรียมพาสปอร์ต และเผื่อเวลาต่อคิวตม. อีกช่วงเทศกาล/วันหยุดคนเยอะ' },
  { id: 'nhm', cat: 'culture', emoji: '🦖', th: 'พิพิธภัณฑ์ธรรมชาติวิทยาเสินเจิ้น (มีโซนไดโนเสาร์!)', zh: '深圳自然博物馆', py: 'Shēnzhèn Zìrán Bówùguǎn', en: 'Shenzhen Natural History Museum', lat: 22.700, lng: 114.352, area: 'ผิงซาน (ตะวันออกไกล) · ริมทะเลสาบเยี่ยนจื่อ', desc: 'พิพิธภัณฑ์ใหญ่เพิ่งเปิดปี 2026 มี 8 ห้องจัดแสดงถาวร รวมห้อง Dinosaur Hall ซากฟอสซิลและโครงกระดูกไดโนเสาร์ยุคครีเทเชียส (พบในกวางตุ้ง–เจียงซี) ไฮไลต์ของทริปคนรักไดโน 🦖', tip: 'ที่อยู่: 文祥路6号 ผิงซาน · ไปด้วยรถไฟฟ้าสาย 16 ลง Shabo (沙壆) ออกทาง D หรือนั่ง SkyShuttle ไปสถานี Natural History Museum West · เปิดใหม่ เช็กเวลาเปิด/ปิดวันจันทร์/จองตั๋วล่วงหน้าก่อนไป · ไกลจากตัวเมือง กันไว้ครึ่งวันถึงเต็มวัน' },
  { id: 'wotw', cat: 'fun', emoji: '🌍', th: 'หน้าต่างโลก (Window of the World)', zh: '世界之窗', py: 'Shìjiè Zhī Chuāng', en: 'Window of the World', lat: 22.5365, lng: 113.9745, area: 'หนานซาน · ย่านฮวาเฉียวเฉิง', desc: 'สวนสนุกจำลองแลนด์มาร์กโลก มีหอไอเฟลจำลองและพีระมิด เดินถ่ายรูปสนุกๆ ไฟสวยตอนค่ำ', tip: 'รถไฟฟ้าสาย 1/2 สถานี Window of the World · ใช้เวลาครึ่งวัน' },
  { id: 'octloft', cat: 'shop', emoji: '🎨', th: 'OCT-LOFT ย่านอาร์ตคาเฟ่', zh: '华侨城创意文化园', py: 'Huáqiáochéng Chuàngyì Wénhuàyuán', en: 'OCT-LOFT Creative Culture Park', lat: 22.5445, lng: 113.9895, area: 'หนานซาน · ฮวาเฉียวเฉิง', desc: 'โรงงานเก่าปรับเป็นย่านคาเฟ่ แกลเลอรี ร้านงานคราฟต์ ถ่ายรูปชิลล์ๆ', tip: 'อยู่ใกล้ Window of the World ไปควบกันได้' },
  { id: 'szbay', cat: 'nature', emoji: '🌅', th: 'สวนอ่าวเสินเจิ้น (Shenzhen Bay Park)', zh: '深圳湾公园', py: 'Shēnzhènwān Gōngyuán', en: 'Shenzhen Bay Park', lat: 22.5105, lng: 113.9575, area: 'หนานซาน (ริมอ่าว มองเห็นฮ่องกง)', desc: 'ทางเดิน/ปั่นจักรยานริมอ่าวยาวหลายกิโล ชมพระอาทิตย์ตก เห็นฝั่งฮ่องกงตรงข้าม' },
  { id: 'pingan', cat: 'sight', emoji: '🏙️', th: 'ตึกผิงอัน (Ping An Finance Centre)', zh: '平安金融中心', py: 'Píng’ān Jīnróng Zhōngxīn', en: 'Ping An Finance Centre', lat: 22.5365, lng: 114.0515, area: 'ฝูเทียน', desc: 'ตึกระฟ้าสูงที่สุดของเมือง มีจุดชมวิวชั้นบน (Free Sky) มองเห็นทั้งเมือง', tip: 'ขึ้นชมวิวตอนเย็นแล้วอยู่ดูไฟ · ซื้อตั๋วล่วงหน้า' },
  { id: 'szmuseum', cat: 'culture', emoji: '🏛️', th: 'พิพิธภัณฑ์เสินเจิ้น (สาขาใหม่)', zh: '深圳博物馆新馆', py: 'Shēnzhèn Bówùguǎn Xīnguǎn', en: 'Shenzhen Museum (Civic Center)', lat: 22.5425, lng: 114.0575, area: 'ฝูเทียน · ศูนย์ราชการ', desc: 'ประวัติศาสตร์ของเสินเจิ้นจากหมู่บ้านชาวประมงสู่มหานคร เข้าฟรี (เช็กการจอง)', tip: 'ติดกับสวนเหลียนฮวาซาน เดินต่อกันได้' },
  { id: 'lianhuashan', cat: 'nature', emoji: '🌳', th: 'สวนเหลียนฮวาซาน (ภูเขาดอกบัว)', zh: '莲花山公园', py: 'Liánhuāshān Gōngyuán', en: 'Lianhuashan Park', lat: 22.5545, lng: 114.0585, area: 'ฝูเทียน', desc: 'สวนกลางเมือง ขึ้นเขาเตี้ยๆ ชมวิวตึกสูง มีรูปปั้นเติ้งเสี่ยวผิง', tip: 'ชมวิวสวยตอนเย็น' },
  { id: 'huaqiangbei', cat: 'shop', emoji: '🔌', th: 'ตลาดอิเล็กทรอนิกส์หัวเฉียงเป่ย', zh: '华强北', py: 'Huáqiángběi', en: 'Huaqiangbei Electronics Market', lat: 22.5455, lng: 114.0865, area: 'ฝูเทียน', desc: 'ตลาดอุปกรณ์อิเล็กทรอนิกส์ใหญ่ที่สุดในโลก ของแก็ดเจ็ต/ของแปลกให้เดินเล่น' },
  { id: 'dongmen', cat: 'food', emoji: '🍢', th: 'ถนนคนเดินตงเหมิน', zh: '东门步行街', py: 'Dōngmén Bùxíngjiē', en: 'Dongmen Pedestrian Street', lat: 22.5465, lng: 114.1185, area: 'หลัวหู', desc: 'ย่านช้อปปิ้งและของกินคึกคัก เดินเพลินตอนเย็น ใกล้ด่านหลัวหู', tip: 'รถไฟฟ้าสาย 1/3 สถานี Laojie (老街)' },
  { id: 'dafen', cat: 'culture', emoji: '🖼️', th: 'หมู่บ้านภาพวาดสีน้ำมันต้าเฟิน', zh: '大芬油画村', py: 'Dàfēn Yóuhuà Cūn', en: 'Dafen Oil Painting Village', lat: 22.5985, lng: 114.1275, area: 'หลงกั่ง', desc: 'หมู่บ้านศิลปินวาดภาพสีน้ำมัน ร้านภาพนับร้อยร้าน ซื้อภาพสั่งวาดได้', tip: 'ต่อรองราคาได้ · รถไฟฟ้าสาย 3 สถานี Dafen' },
  { id: 'dameisha', cat: 'nature', emoji: '🏖️', th: 'หาดต้าเหมยซา (Dameisha)', zh: '大梅沙海滨公园', py: 'Dàméishā Hǎibīn Gōngyuán', en: 'Dameisha Beach Park', lat: 22.5965, lng: 114.3025, area: 'เยี่ยนเถียน (ริมอ่าวตะวันออก)', desc: 'หาดทรายใหญ่ของเมือง ชิลล์ริมทะเล ถ่ายรูปวิวชายฝั่ง', tip: 'ไกลจากตัวเมือง ไปช่วงวันธรรมดาคนน้อยกว่า' },
  { id: 'happyvalley', cat: 'fun', emoji: '🎢', th: 'เสินเจิ้นแฮปปี้วัลเลย์', zh: '深圳欢乐谷', py: 'Shēnzhèn Huānlègǔ', en: 'Happy Valley Shenzhen', lat: 22.5445, lng: 113.9805, area: 'หนานซาน', desc: 'สวนสนุกใหญ่ มีรถไฟเหาะหลายแบบ ใกล้ Window of the World', tip: 'ซื้อตั๋วออนไลน์ล่วงหน้า' },
];

export const PLACES: Place[] = [...GZ.map(p => ({ ...p, city: 'gz' as const })), ...SZ.map(p => ({ ...p, city: 'sz' as const }))];
export const PLACE_BY_ID: Record<string, Place> = Object.fromEntries(PLACES.map(p => [p.id, p]));

/** เปิดนำทางใน Amap (Gaode) ด้วยชื่อจีน — ในจีนใช้ Google Maps ไม่ได้ผลเท่า Amap */
export const amapLink = (zh: string, city = '广州') => `https://uri.amap.com/search?keyword=${encodeURIComponent(zh)}&city=${encodeURIComponent(city)}`;
export const googleLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
