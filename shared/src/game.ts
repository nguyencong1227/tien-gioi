// Hằng số gameplay và giao thức tin nhắn client <-> server.
// Đây là "hợp đồng" giữa dev client và dev server: đổi gì ở đây thì báo nhau.
import type { Gender } from "./appearance";
import { expToNext, stepOf } from "./realms";
import type { Element } from "./skills";

export const TICK_MS = 50; // server 20 tick/giây
export const PLAYER_RADIUS = 11;
export const ROOM_NAME = "world";
export const MAX_PLAYERS_PER_ROOM = 100;

export const SKILLS = {
  slash: { cooldown: 400, range: 64, arc: Math.PI * 0.6, mp: 0, mult: 1.0 },
  sword: { cooldown: 1500, range: 260, width: 26, mp: 8, mult: 1.8 },
} as const;

export const MEDITATE = {
  /** Số giây đả tọa (không làm gì khác) để đầy một thanh tu vi, theo cảnh giới */
  secPerBar: [240, 720, 6000],
  /** Từ Kim Đan trở đi: mỗi cảnh giới gấp ngần này lần */
  secPerBarMultAfter: 6,
  hpRegenPct: 0.06,
  mpRegenPct: 0.1,
};

/**
 * Hồi phục chậm lại từ Luyện Khí tầng 5 (mục 130). "Giao chiến" = đánh trúng quái / người hoặc bị đánh. Dưới mốc này giữ tốc độ cũ (`MEDITATE`, trong trấn 8 %/giây);
 * đứng ngoài trấn không đả tọa thì mọi cảnh giới giữ nguyên.
 */
export const SLOW_RECOVERY = {
  /** Mốc áp dụng: cảnh giới 1 (Luyện Khí) tầng chỉ số 4 (tầng 5) trở lên */
  fromRealm: 1,
  fromTier: 4,
  /** Trong trấn, không đả tọa: tỉ lệ khí huyết mỗi giây, chỉ sau `townCalmMs` không giao chiến */
  townHpPct: 0.02,
  townCalmMs: 10_000,
  /** Đả tọa: tỉ lệ khí huyết / linh lực mỗi giây, chỉ sau `meditateCalmMs` không giao chiến (trước đó vẫn ngồi và tích tu vi) */
  meditateHpPct: 0.05,
  meditateMpPct: 0.05,
  meditateCalmMs: 8_000,
} as const;

/** Người ở cảnh giới / tầng này có theo luật hồi phục chậm không. */
export function slowRecovery(realm: number, tier: number): boolean {
  return (
    realm > SLOW_RECOVERY.fromRealm ||
    (realm === SLOW_RECOVERY.fromRealm && tier >= SLOW_RECOVERY.fromTier)
  );
}

/** Tu vi mỗi giây khi đả tọa. Chậm hơn săn quái cùng cấp (xem docs/CAN_BANG.md), dùng để nghỉ và hồi phục. */
export function meditateExpPerSec(realm: number, tier: number): number {
  const t = MEDITATE.secPerBar;
  const sec =
    realm < t.length
      ? t[realm]
      : t[t.length - 1] * Math.pow(MEDITATE.secPerBarMultAfter, realm - t.length + 1);
  return expToNext(realm, tier) / sec;
}

export const RESPAWN_MS = 5000;
export const BREAK_FAIL_EXP_LOSS = 0.3;

export interface MonsterKind {
  id: string;
  name: string;
  /** Độ nguy hiểm khu vực tối thiểu để xuất hiện (0..1) */
  minDanger: number;
  hp: number;
  atk: number;
  speed: number;
  radius: number;
  aggro: number; // tầm phát hiện (px)
  attackRange: number;
  attackCd: number; // ms
  /** Tu vi gốc khi hạ cả con */
  exp: number;
  /** Cấp của quái, tính theo bậc người chơi (stepOf): 0 Phàm Nhân, 1–9 Luyện Khí, 10–12 Trúc Cơ */
  level: number;
  color: number;
  boss?: boolean;
  /**
   * Hành vi (M7.3, docs/PHAN_CONG_M7.md mục 6): bỏ trống = `melee` (đuổi và đánh gần, như trước M7). `ranged` đứng xa bắn đạn (`boltSpeed`,
   * `boltRange`; đạn KHÔNG là state, chỉ có `fx` `bolt`); `charger` đứng gồng `windupMs` rồi lao thẳng; `poisoner` đòn gây trạng thái độc.
   */
  behavior?: MonsterBehavior;
  /** Hệ (`skills.ts`): chiêu khắc / bị khắc theo `elementMult`; bỏ trống = `none` */
  element?: Element;
  /** Thời gian gồng (ms) trước đòn mạnh / lao: người chơi tránh được nhờ `fx` `warn` */
  windupMs?: number;
  /** Tầm xa: tốc độ đạn (px/giây) và tầm bay tối đa (px) */
  boltSpeed?: number;
  boltRange?: number;
  /**
   * Đập đất (M7.3, `server/src/systems/slam.ts`): ĐÒN PHỤ độc lập với `behavior` (quái cận chiến hay `charger` đều có thể kèm đập đất). Khi có người trong `radius`
   * và đã hết hồi, quái đứng gồng `windupMs` (báo trước bằng `fx` `warn` hình tròn), rồi đập: mọi người còn trong vòng LÚC ĐÁP đòn mất `atk` x `mult`.
   */
  slam?: SlamDef;
  /**
   * Hệ HIỂN THỊ của đạn: chỉ quyết định MÀU đạn ở client (`fx` `bolt` gửi `element = boltElement ?? element`), KHÔNG tính khắc / bị khắc (`elementMult` chỉ đọc `element`).
   * Cần vì đặt `element` cho quái làm đổi sát thương chiêu của người chơi lên quái (x1,3 / x0,8): đạn băng của Sương Hồ muốn màu băng mà không đổi cân bằng. Bỏ trống thì
   * dùng `element`, rồi tới màu trung tính (đỏ cam).
   */
  boltElement?: Element;
  /**
   * DÙNG LẠI HÌNH CÓ SẴN (mục 83 / 82: không vẽ hình mới, `docs/COT_TRUYEN.md` mục 11.5 A4): quái này mượn khung hình của quái `like` (một quái ĐÃ có tranh thật trong atlas),
   * tuỳ chọn nhuộm thêm màu `tint` (0xRRGGBB, nhân màu như `Sprite.setTint`). Client dựng khung bí danh `mon-<id>-*` từ khung `mon-<like>-*` lúc khởi động
   * (`client/src/textures.ts`), nên hoạt ảnh đi / đánh / bị đánh / gục chạy như quái có tranh riêng. `like` phải là quái KHÔNG tự mượn (không chuỗi): bộ kiểm `monsterArtViolations`.
   */
  art?: MonsterArt;
}

/** Hình mượn của quái (`MonsterKind.art`). */
export interface MonsterArt {
  /** id quái có tranh thật để mượn khung */
  like: string;
  /** Màu nhuộm thêm (0x000000..0xffffff), bỏ trống = giữ màu gốc */
  tint?: number;
}

/** Đập đất của quái (`MonsterKind.slam`). Tâm vòng là chỗ quái đứng lúc bắt đầu gồng (quái đứng yên suốt lúc gồng). */
export interface SlamDef {
  /** Thời gian gồng (ms): người chơi bước ra khỏi vòng trong khoảng này thì không trúng (>= 600 để kịp tránh) */
  windupMs: number;
  /** Bán kính vùng đập (px), cũng là khoảng cách người chơi tới quái để quái bắt đầu gồng */
  radius: number;
  /** Hệ số sát thương so với `atk` */
  mult: number;
  /** Chờ giữa hai lần đập (ms), tính từ lúc đáp đòn */
  cdMs: number;
}

/** Hành vi quái (M7.3). `melee` là mặc định. */
export type MonsterBehavior = "melee" | "ranged" | "charger" | "poisoner";

/** Đạn của quái tầm xa tối đa mỗi phòng (server giữ danh sách riêng, `World.bolts`; client chỉ nhận `fx` `bolt` lúc bắn). */
export const MAX_BOLTS = 64;
/** Tinh anh: xác suất một lần sinh quái thường thành tinh anh, hệ số, trần đồng thời mỗi phòng (M7.3; M7.9 chỉnh). */
export const ELITE_CHANCE = 0.04;
export const ELITE_MULT = { hp: 2.5, atk: 1.5, exp: 2 } as const;
export const MAX_ELITES = 3;

export const MONSTERS: MonsterKind[] = [
  {
    id: "tho",
    name: "Linh Thố",
    minDanger: 0,
    hp: 40,
    atk: 4,
    speed: 70,
    radius: 10,
    aggro: 0,
    attackRange: 26,
    attackCd: 1200,
    exp: 4,
    level: 0,
    color: 0xf4efe2,
  },
  {
    id: "lang",
    name: "Hôi Lang",
    minDanger: 0.22,
    hp: 140,
    atk: 14,
    speed: 125,
    radius: 13,
    aggro: 170,
    attackRange: 32,
    attackCd: 1100,
    exp: 10,
    level: 1,
    color: 0x8a8f99,
    // M7.3 (#504): sói lao tới: đứng gồng 700 ms (báo trước đường lao), rồi lao thẳng. Số khởi đầu, M7.9 hiệu chỉnh.
    behavior: "charger",
    windupMs: 700,
  },
  {
    id: "ho",
    name: "Hắc Hổ",
    minDanger: 0.5,
    hp: 600,
    atk: 42,
    speed: 135,
    radius: 16,
    aggro: 200,
    attackRange: 38,
    attackCd: 1300,
    exp: 35,
    level: 7,
    color: 0x2e2a30,
    // M7.3 (#504): hổ lao tới, gồng lâu hơn sói một chút (900 ms) vì đòn nặng hơn. Chảy máu nhẹ sau đòn: bước sau. Số khởi đầu, M7.9 hiệu chỉnh.
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "mang",
    name: "Xích Mãng",
    minDanger: 0.78,
    hp: 4000,
    atk: 140,
    speed: 110,
    radius: 24,
    aggro: 240,
    attackRange: 50,
    attackCd: 1600,
    exp: 900,
    level: 12,
    color: 0xb3262a,
    boss: true,
  },
  // Thanh Xà (Lạc Hà, trùm CẦM ĐƯỜNG cấp Luyện Khí; CD5 #1065). Trùm nhỏ bậc thấp: cấp 7 (<= trần Luyện Khí `AMBUSH_FOE_LEVEL_CAP`),
  // KHÔNG sinh ngoài hoang (`MONSTER_CAP` 0, ngoài `WILD_MONSTERS`), chỉ xuất hiện làm kẻ cầm đầu bầy chặn đường Lạc Hà (AMBUSH_FOES `lac_ha`).
  // Số là ĐỀ XUẤT khởi đầu, đo bằng `chan-duong.ts` (docs/CAN_BANG.md mục "Chặn đường"): người đúng bậc `minStep` mặc đồ tốt nhất thắng >= 60%, chết <= 5%.
  {
    id: "thanh_xa",
    name: "Thanh Xà",
    minDanger: 0.55,
    hp: 2600,
    atk: 26,
    speed: 125,
    radius: 22,
    aggro: 240,
    attackRange: 46,
    attackCd: 1500,
    exp: 650,
    level: 7,
    color: 0x3a8c4a,
    boss: true,
  },
  // Quái Kim Đan của Âm Sương Trạch (M6, #403; docs/PHAN_CONG_M6.md). Số đo bằng mô hình ở docs/CAN_BANG.md: bãi "đúng bậc" ~20-35k tu vi / giờ
  // solo (gần Xích Mãng ~30k, không vượt 1,5x), KHÔNG an toàn cho người Trúc Cơ hậu kỳ (mất > 50% khí huyết / trận: không cày sớm được).
  // Chỉ sinh ở bản đồ khai báo trong `MapDef.monsterCap` (`MONSTER_CAP` = 0 ở bản đồ mặc định). Cùng cơ chế cận chiến, khác nhau ở chỉ số.
  {
    id: "suong_ho",
    name: "Sương Hồ",
    minDanger: 0.25,
    hp: 2400,
    atk: 150,
    speed: 150,
    radius: 13,
    aggro: 280,
    attackRange: 34,
    attackCd: 1000,
    exp: 220,
    level: 13,
    color: 0xbfd7e0,
    // M7.3 (#504): hồ tuyết đứng xa bắn đạn băng (đứng bắn cách 0,3-0,85 tầm, lùi khi bị áp sát). Số khởi đầu, M7.9 hiệu chỉnh.
    behavior: "ranged",
    boltSpeed: 280,
    boltRange: 300,
    boltElement: "bang", // chỉ tô màu đạn (băng); `element` của quái vẫn trống nên `elementMult` lên Sương Hồ không đổi
  },
  {
    id: "thach_quy",
    name: "Thạch Quy",
    minDanger: 0.45,
    hp: 9750,
    atk: 70,
    speed: 70,
    radius: 20,
    aggro: 150,
    attackRange: 40,
    attackCd: 1800,
    exp: 430,
    level: 14,
    color: 0x6f7f5e,
  },
  {
    id: "doc_thiem",
    name: "Độc Thiềm",
    minDanger: 0.65,
    hp: 3900,
    atk: 290,
    speed: 110,
    radius: 15,
    aggro: 220,
    attackRange: 42,
    attackCd: 1500,
    exp: 460,
    level: 15,
    color: 0x7a5fa0,
    // M7.3 (#504): cóc độc nhổ đạn độc (chậm, dễ né): đạn TRÚNG thì gắn độc (`POISON_EFFECT`, không giết người). Số khởi đầu, M7.9 hiệu chỉnh.
    behavior: "poisoner",
    boltSpeed: 220,
    boltRange: 260,
    boltElement: "am", // đạn độc màu tím: tách khỏi nền cỏ và khỏi đạn băng (đạn `moc` xanh lá tương phản thấp, B đã chụp Chrome thật)
  },
  // Trùm Kim Đan: một người và đội 2 người không an toàn, đội 3 từ Trung kỳ, đội 4 từ Sơ kỳ; đội 3 nhanh hơn săn solo ~1,15-1,2x
  {
    id: "hac_giao",
    name: "Hắc Giao",
    minDanger: 0.85,
    hp: 75000,
    atk: 150,
    speed: 105,
    radius: 28,
    aggro: 300,
    attackRange: 56,
    attackCd: 1600,
    exp: 6400,
    level: 18,
    color: 0x1d2a3a,
    boss: true,
  },
  // Quái Nguyên Anh ở Hàn Vân Lĩnh (M7.5b, #506; docs/PHAN_CONG_M7.md mục 8). Số khởi đầu: suy từ loài Kim Đan CÙNG VAI theo tỉ lệ chỉ số người chơi giữa
  // hai bậc (máu x ~1,8, công x ~1,76, `exp` x6 theo `REALM_EXP_BASE`), M7.9 hiệu chỉnh bằng `huntFight` ở cảnh giới 4. Có hệ (`element`): người chơi có
  // chiêu khắc thì đánh mạnh hơn (x1,3), bị khắc thì yếu đi (x0,8), đó là lý do bản đồ này có hệ còn các loài trước không.
  {
    id: "han_lang",
    name: "Hàn Lang",
    minDanger: 0.2,
    hp: 4350,
    atk: 264,
    speed: 160,
    radius: 14,
    aggro: 280,
    attackRange: 36,
    attackCd: 1000,
    exp: 1320,
    level: 16,
    color: 0x9fc3e8,
    element: "thuy",
    // Sói băng lao tới: gồng 700 ms rồi lao thẳng (đòn lao x1,5)
    behavior: "charger",
    windupMs: 700,
  },
  {
    id: "phong_nha",
    name: "Phong Nha",
    minDanger: 0.4,
    hp: 4200,
    atk: 309,
    speed: 150,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 1520,
    level: 17,
    color: 0xb8bcc8,
    element: "kim",
    // Chim nanh thép đứng xa bắn đạn kim (màu đạn theo `element`)
    behavior: "ranged",
    boltSpeed: 300,
    boltRange: 320,
  },
  {
    id: "cot_tuong",
    name: "Cốt Tượng",
    minDanger: 0.55,
    hp: 17700,
    atk: 123,
    speed: 70,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 2580,
    level: 17,
    color: 0xd8cdb4,
    element: "tho",
    // Voi xương to, chậm, máu rất cao, công thấp. Cận chiến + ĐẬP ĐẤT báo trước (gồng 1,1 s, vòng 90 px, x2 công, 6 s một lần): đứng sát nó là phải biết bước ra.
    slam: { windupMs: 1100, radius: 90, mult: 2, cdMs: 6000 },
  },
  {
    id: "doc_tuoc",
    name: "Độc Tước",
    minDanger: 0.7,
    hp: 7050,
    atk: 512,
    speed: 115,
    radius: 13,
    aggro: 240,
    attackRange: 42,
    attackCd: 1500,
    exp: 2760,
    level: 18,
    color: 0x4e8a46,
    element: "moc",
    // Sẻ độc nhổ đạn độc (chậm, dễ né): trúng thì gắn độc (`POISON_EFFECT`, không giết người). Công cao, máu thấp như Độc Thiềm.
    behavior: "poisoner",
    boltSpeed: 240,
    boltRange: 280,
    boltElement: "am", // đạn độc màu tím như Độc Thiềm: "tím = độc" nhất quán (đề xuất của B ở #622; `element` mộc của quái vẫn quyết định khắc / bị khắc)
  },
  // Trùm Nguyên Anh: bãi của đội 3-4 người (như Hắc Giao); lao thẳng (đập đất + vòng lạnh thêm ở bước hành vi kế)
  {
    id: "thien_han_vuong",
    name: "Thiên Hàn Vương",
    minDanger: 0.85,
    hp: 123000,
    atk: 240,
    speed: 110,
    radius: 30,
    aggro: 320,
    attackRange: 60,
    attackCd: 1600,
    exp: 38400,
    level: 21,
    color: 0x5aa0d8,
    boss: true,
    element: "thuy",
    behavior: "charger",
    windupMs: 900,
    // Vừa lao vừa ĐẬP ĐẤT vòng lớn (gồng 1,2 s, vòng 140 px, x1,8 công, 7 s một lần): đứng sát trùm thì phải bước ra, đứng xa thì tránh đường lao
    slam: { windupMs: 1200, radius: 140, mult: 1.8, cdMs: 7000 },
  },
  // ---- Quái Hóa Thần của Lang Hoang (mục 75, D1 #1466 lát A1; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 3). `MONSTER_CAP` 0 ở bản đồ mặc định (ngoài `WILD_MONSTERS`) nhưng SINH ở `lang_hoang`
  // (`monsterCap` của `MapDef` trong `map.ts`, lát A3 đã khai). Số suy từ vai mẫu Nguyên Anh theo `docs/KHUNG_HOA_THAN.md` mục 4.1
  // (Gồng lao 7.817 / 464 / 7.920 / cấp 19; Bắn đạn 7.547 / 543 / 9.120 / cấp 20; Dày 31.807 / 216 / 15.480; Đòn nặng 12.669 / 899 / 16.560) nhân hệ số vai của tài liệu đề xuất;
  // `minDanger` tăng cùng `exp` (như Hàn Vân) nên loài tu vi cao nằm sâu hơn về phía bắc. Số là ĐIỂM KHỞI ĐẦU, hiệu chỉnh bằng `huntRate` / `huntFight` ở lát A3.
  {
    id: "da_lang",
    name: "Dã Lang",
    minDanger: 0.15,
    hp: 6644,
    atk: 394,
    speed: 165,
    radius: 14,
    aggro: 280,
    attackRange: 36,
    attackCd: 1000,
    exp: 6732,
    level: 19,
    color: 0xb09a7a,
    // Sói thường của Lang Hoang (nguồn: không hệ, không chiêu): gồng 700 ms rồi lao thẳng như Hàn Lang
    behavior: "charger",
    windupMs: 700,
  },
  {
    id: "hac_phong_lang",
    name: "Hắc Phong Lang",
    minDanger: 0.3,
    hp: 7170,
    atk: 516,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 8664,
    level: 20,
    color: 0x3a3f4a,
    element: "phong",
    // Sói đen chạy ngược gió: đứng xa phóng đao gió (nguồn: `lang_hu_goi_ban` hú gọi bầy là việc của trùm, không làm cho loài thường)
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "huyet_nguyet_lang",
    name: "Huyết Nguyệt Lang",
    minDanger: 0.45,
    hp: 8599,
    atk: 510,
    speed: 175,
    radius: 15,
    aggro: 290,
    attackRange: 38,
    attackCd: 1000,
    exp: 8712,
    level: 21,
    color: 0xb02a2a,
    element: "hoa",
    // Trán có vệt trăng đỏ; nguồn xếp là TINH ANH nhưng Tiên Giới đã có `systems/elite.ts`, nên đây chỉ là loài thường hệ số vai cao (gồng 600 ms, lao nhanh hơn Dã Lang)
    behavior: "charger",
    windupMs: 600,
  },
  {
    id: "xich_diem_lang",
    name: "Xích Diễm Lang",
    minDanger: 0.6,
    hp: 11402,
    atk: 809,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 40,
    attackCd: 1500,
    exp: 14904,
    level: 21,
    color: 0xd9603a,
    element: "hoa",
    // Sói lửa đòn nặng: cận chiến, công cao, máu thấp hơn Ngân Nguyệt Lang (nguồn: `xich_diem_trao` móng lửa)
  },
  {
    id: "thuong_nguyet_lang",
    name: "Thương Nguyệt Lang",
    minDanger: 0.72,
    hp: 31807,
    atk: 216,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 15480,
    level: 20,
    color: 0x7fa8a0,
    element: "phong",
    // Sói già lông ngả xanh: to, chậm, máu rất dày, công thấp; ĐẬP ĐẤT báo trước (gồng 1,1 s, vòng 90 px, x2 công, 6 s một lần) như Cốt Tượng
    slam: { windupMs: 1100, radius: 90, mult: 2, cdMs: 6000 },
  },
  {
    id: "ngan_nguyet_lang",
    name: "Ngân Nguyệt Lang",
    minDanger: 0.85,
    hp: 13936,
    atk: 989,
    speed: 165,
    radius: 15,
    aggro: 280,
    attackRange: 42,
    attackCd: 1400,
    exp: 18216,
    level: 21,
    color: 0xcfd8e8,
    element: "phong",
    // Sói lông bạc, đòn nặng (nguồn có thêm Thiên Lang Khiếu khống chế ngắn: chiêu khống chế là việc của bộ chiêu trùm, loài thường chưa có cơ chế đó)
  },
  // Trùm Lang Hoang (D1 #1466 lát B; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 3): bãi của đội 3-4 người như Thiên Hàn Vương. Số theo hàng "Trùm" của KHUNG mục 4.1 (221.030 / 422 / 230.400 / cấp 24);
  // Lang Vương (trùm nhỏ, thủ lĩnh Lang Lĩnh đứng trước Thiên Lang Vương) ~ 45 %. Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ (lao + đập đất).
  {
    id: "lang_vuong",
    name: "Lang Vương",
    minDanger: 0.78,
    hp: 99500,
    atk: 190,
    speed: 125,
    radius: 28,
    aggro: 300,
    attackRange: 56,
    attackCd: 1500,
    exp: 103680,
    level: 22,
    color: 0xd97a4a,
    boss: true,
    element: "hoa",
    // Thủ lĩnh Lang Lĩnh: lao thẳng và đập đất vòng vừa (gồng 1,1 s, vòng 120 px, x1,8 công)
    behavior: "charger",
    windupMs: 800,
    slam: { windupMs: 1100, radius: 120, mult: 1.8, cdMs: 7000 },
  },
  {
    id: "thien_lang_vuong",
    name: "Thiên Lang Vương",
    minDanger: 0.9,
    hp: 221030,
    atk: 422,
    speed: 120,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 230400,
    level: 24,
    color: 0xe8f0ff,
    boss: true,
    element: "phong",
    // Chúa Lang Hoang: lao thẳng + đập đất (khi `BOSS_MOVES` bật thì dùng bộ chiêu ở `bosses.ts`)
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 140, mult: 1.8, cdMs: 7000 },
  },
  // ---- Quái Hóa Thần của Uy Vân Kinh (mục 75, D1 #1466 lát A1 chương 6; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 4). `MONSTER_CAP` 0 ở bản đồ mặc định (ngoài `WILD_MONSTERS`) nhưng SINH ở `uy_van`
  // (`monsterCap` của `MapDef` trong `map.ts`, lát A3 đã khai). Số = vai Hóa Thần của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai của tài liệu đề xuất (cùng cách làm sói Lang Hoang): Gồng lao 7.817 / 464 /
  // 7.920 / cấp 19; Bắn đạn 7.547 / 543 / 9.120 / cấp 20; Dày 31.807 / 216 / 15.480 / cấp 20; Đòn nặng + độc 12.669 / 899 / 16.560 / cấp 21. `minDanger` tăng cùng `exp` (0,15 / 0,3 / 0,45 / 0,6 / 0,7 / 0,82). Mẫu hành vi theo vai: Gồng lao = Hàn Lang,
  // Bắn đạn = Phong Nha, Dày = Cốt Tượng (không đập đất: nguồn chỉ nói da cứng, chậm), Đòn nặng + độc = Độc Tước (đạn độc). Chiêu riêng của nguồn (huyết tế, phân quang...) để các lát sau, qua khung chiêu.
  {
    id: "luyen_huyet_de_tu",
    name: "Luyện Huyết Đệ Tử",
    minDanger: 0.3,
    hp: 7035,
    atk: 418,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 7128,
    level: 19,
    color: 0xa03030,
    element: "hoa",
    // Đệ tử ngoại môn móng nhuộm đỏ (nguồn: huyết tế tự hồi khi trúng, để lát sau): cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "nga_quy",
    name: "Ngạ Quỷ",
    minDanger: 0.15,
    hp: 6644,
    atk: 394,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 6732,
    level: 19,
    color: 0x3fb6a0,
    element: "hoa",
    // Bụng phình cổ nhỏ, phả lửa xanh, bám đuổi (nguồn: oán niệm triền thân giảm tốc, để lát sau): máu thấp, đàn đông, gồng 600 ms rồi lao nhanh
    behavior: "charger",
    windupMs: 600,
  },
  {
    id: "cuong_thi",
    name: "Cương Thi",
    minDanger: 0.6,
    hp: 30217,
    atk: 205,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 14706,
    level: 20,
    color: 0x6a7a5a,
    element: "tho",
    // Xác chết da cứng như sắt: dày nhất, chậm nhất, công thấp (nguồn: thi độc trảo gắn độc, để lát sau); cận chiến, không đập đất
  },
  {
    id: "huyet_mi",
    name: "Huyết Mị",
    minDanger: 0.7,
    hp: 11402,
    atk: 809,
    speed: 115,
    radius: 13,
    aggro: 240,
    attackRange: 42,
    attackCd: 1500,
    exp: 14904,
    level: 21,
    color: 0xb03a6a,
    element: "hoa",
    // Bóng máu dáng thiếu nữ bám mùi máu (nguồn: phế huyết trảo, huyết chú độc / chảy máu): nhổ đạn máu chậm, dễ né, gắn độc như Độc Tước
    behavior: "poisoner",
    boltSpeed: 240,
    boltRange: 280,
    boltElement: "am",
  },
  {
    id: "huyet_anh",
    name: "Huyết Ảnh",
    minDanger: 0.45,
    hp: 7547,
    atk: 543,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 9120,
    level: 20,
    color: 0x7a2a3a,
    element: "hoa",
    // Bóng đỏ trên đàn tế cũ (nguồn: phân quang bắn đạn, huyết hải phiên đào vòng lớn, để lát sau): đứng xa phóng đạn né được
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "huyet_sat_chan_truyen",
    name: "Huyết Sát Chân Truyền",
    minDanger: 0.82,
    hp: 13936,
    atk: 989,
    speed: 115,
    radius: 14,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 18216,
    level: 21,
    color: 0xc03030,
    element: "hoa",
    // Chân truyền Kết Đan liếm máu trên mu bàn tay rồi mới đánh (nguồn: hút máu, huyết vũ phiêu linh, huyết ảnh đoạt mệnh): đòn nặng + độc, nhổ đạn độc chậm, công cao nhất bãi
    behavior: "poisoner",
    boltSpeed: 240,
    boltRange: 280,
    boltElement: "am",
  },
  // Trùm Uy Vân Kinh (D1 #1466 lát E chương 6; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 4): bãi của đội 3-4 người như Thiên Lang Vương. Số theo hàng "Trùm" của KHUNG mục 4.1 (221.030 / 422 / 230.400 / cấp 24);
  // Huyết Hải Lão Ma (trùm nhỏ, ma tu đổi ba thân xác) ~ 45 %, hệ âm, cùng số với Lang Vương. Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ (gồng rồi lao thẳng, không đập đất: chiêu vùng là của bộ chiêu).
  {
    id: "huyet_hai_lao_ma",
    name: "Huyết Hải Lão Ma",
    minDanger: 0.78,
    hp: 99500,
    atk: 190,
    speed: 125,
    radius: 28,
    aggro: 300,
    attackRange: 56,
    attackCd: 1500,
    exp: 103680,
    level: 22,
    color: 0x8a3aa8,
    boss: true,
    element: "am",
    // Ma tu đổi ba thân xác, giữ huyết hải dưới chân trận: lao thẳng (gồng 800 ms)
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "huyet_ma_ho_phap",
    name: "Huyết Ma Hộ Pháp",
    minDanger: 0.9,
    hp: 221030,
    atk: 422,
    speed: 120,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 230400,
    level: 24,
    color: 0xa82a3a,
    boss: true,
    element: "hoa",
    // Hộ Pháp ngồi sau tông chủ, giữ điện trận: lao thẳng (gồng 900 ms); khi `BOSS_MOVES` bật thì dùng bộ chiêu ở `bosses.ts`
    behavior: "charger",
    windupMs: 900,
  },
  // ---- Quái Luyện Hư của Triều Khư (mục 75, đợt 2, #1663 lát 7-A1; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3). `MONSTER_CAP` 0 ở bản đồ mặc định (ngoài `WILD_MONSTERS`) nhưng SINH ở `trieu_khu`
  // (`monsterCap` của `MapDef` trong `map.ts`, bản đồ đã đăng ký + khai). Số = vai Luyện Hư của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai (cùng cách làm Lang Hoang / Uy Vân Kinh): Gồng lao 13.943 / 805 /
  // 47.520 / cấp 22; Bắn đạn 13.462 / 943 / 54.720 / cấp 23; Dày 56.732 / 375 / 92.880 / cấp 23; Đòn nặng 22.597 / 1.562 / 99.360 / cấp 24. `minDanger` tăng cùng `exp` (0,15 / 0,3 / 0,45 / 0,6 / 0,72 / 0,82).
  // Hành vi theo vai như Hóa Thần: Gồng lao = Hàn Lang (lao thẳng, gồng 600-800 ms), Bắn đạn = Phong Nha, Dày = Cốt Tượng (không đập đất), Đòn nặng = lao gồng lâu (900 ms). Chiêu riêng của nguồn (Hàn Giao
  // Thổ Tức làm chậm, Hải Vụ Mê Chu...) để các lát sau, qua khung chiêu quái.
  {
    id: "han_giao_au",
    name: "Hàn Giao Ấu",
    minDanger: 0.15,
    hp: 11852,
    atk: 684,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 40392,
    level: 22,
    color: 0x3f8fc0,
    element: "bang",
    // Giao non thân dài bằng cột nhà, vảy xanh sẫm phủ sương (nguồn: yêu nha phệ + hàn giao thổ tức làm chậm, để lát sau): cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "nich_hon",
    name: "Nịch Hồn",
    minDanger: 0.3,
    hp: 12549,
    atk: 725,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 42768,
    level: 22,
    color: 0xcfd4e8,
    element: "am",
    // Bàn tay trắng bệch thò lên từ mép nước, nắm cổ chân là không buông (nguồn: u thủy trảo, khiên túc trầm uyên kéo chậm, hút máu nhẹ, để lát sau): đàn đông, gồng 600 ms rồi lao nhanh
    behavior: "charger",
    windupMs: 600,
  },
  {
    id: "hai_u_linh",
    name: "Hải U Linh",
    minDanger: 0.45,
    hp: 13462,
    atk: 943,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 54720,
    level: 23,
    color: 0x9a8ae0,
    element: "am",
    // Hồn thủy thủ thắp đèn dụ thuyền vào bãi đá ngầm (nguồn: âm phong đạn toả, hải vụ mê chu sương mê cả bãi, để lát sau): đứng xa phóng đạn né được
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "thuy_thi",
    name: "Thủy Thi",
    minDanger: 0.6,
    hp: 53895,
    atk: 356,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 88236,
    level: 23,
    color: 0x5f8a7a,
    element: "am",
    // Xác chết đuối trương phềnh, nước rỉ tới đâu đi tới đó (nguồn: u thủy trảo, trầm thủy phược khống chế ngắn, để lát sau): dày nhất, chậm nhất, công thấp; cận chiến, không đập đất
  },
  {
    id: "huyen_bang_giao",
    name: "Huyền Băng Giao",
    minDanger: 0.72,
    hp: 22597,
    atk: 1562,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 99360,
    level: 24,
    color: 0x7fb8ff,
    element: "bang",
    // Trườn lên bờ thì cỏ bạc trắng (nguồn: mãnh phác đòn nặng, hàn giao thổ tức làm chậm, để lát sau): đòn nặng, gồng lâu 900 ms rồi lao thẳng, công cao nhất bãi
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "han_giao_ho_ve",
    name: "Hàn Giao Hộ Vệ",
    minDanger: 0.82,
    hp: 62405,
    atk: 413,
    speed: 85,
    radius: 22,
    aggro: 130,
    attackRange: 46,
    attackCd: 1800,
    exp: 102168,
    level: 24,
    color: 0x2f5f95,
    element: "bang",
    // Canh đầm sâu đã trăm năm, vảy sống lưng mòn bóng như đá lát; không đuổi theo ai, chỉ không cho ai đi qua (nguồn: thổ tức, mãnh phác, yêu hống khống chế; mục tinh anh của nguồn KHÔNG nhân đôi với `elite.ts`): dày, tầm thấy ngắn, cận chiến
  },
  // ---- Năm quái thường Hàn Giao Lĩnh (mục 121, #3478 PR 1; `docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` mục 3). CHƯA SINH (`MONSTER_CAP` 0, bản đồ `han_giao_linh` chưa đăng ký): hình đã duyệt (#3447, I nối #3454).
  // Cùng bậc Luyện Hư (realm 6, `MONSTER_REALM`); số = vai Luyện Hư của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai (cùng cách Triều Khư): Gồng lao 13.943 / 805 / 47.520 / cấp 22; Bắn đạn 13.462 / 943 / 54.720 / cấp 23;
  // Dày 56.732 / 375 / 92.880 / cấp 23; Đòn nặng 22.597 / 1.562 / 99.360 / cấp 24. `minDanger` tăng cùng `exp`. Rơi đồ / Linh thạch TẠM chỉ đan cấp 3 có sẵn; nguyên liệu đặc thù + sách chiêu `reqRealm` 6 thêm khi đăng ký bản đồ.
  {
    id: "boi_son_quy",
    name: "Bối Sơn Quy",
    minDanger: 0.3,
    hp: 14640,
    atk: 845,
    speed: 130,
    radius: 22,
    aggro: 170,
    attackRange: 44,
    attackCd: 1200,
    exp: 49896,
    level: 22,
    color: 0x5a6a4a,
    element: "thuy",
    // Rùa đá bờ hồ băng, mai phủ rêu, gồng rồi lao ngắn (nguồn: bối sơn trấn hải vỗ sóng băng, huyền giáp bế thủ giảm sát thương, thổ tức; để lát sau): thân to, tầm thấy ngắn, gồng 800 ms
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "han_son_quy",
    name: "Hàn Sơn Quỷ",
    minDanger: 0.4,
    hp: 12789,
    atk: 896,
    speed: 160,
    radius: 13,
    aggro: 260,
    attackRange: 34,
    attackCd: 1000,
    exp: 51984,
    level: 23,
    color: 0x9fb8d8,
    element: "bang",
    // Hồn băng sườn núi bão tuyết, hú lở tuyết rồi đứng xa phóng đạn âm (nguồn: hàn phách khiếu đóng băng hơi thở, âm phong đạn; để lát sau): đứng xa bắn đạn né được
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "liet_khong_ung",
    name: "Liệt Không Ưng",
    minDanger: 0.45,
    hp: 13462,
    atk: 943,
    speed: 175,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 950,
    exp: 54720,
    level: 23,
    color: 0xc8b878,
    element: "kim",
    // Ưng kim đỉnh núi, xé bóng phóng lao nhanh (nguồn: ưng kích trường không phóng lao, phong ảnh tập sát xé bóng, yêu hống choáng; để lát sau): nhanh, tầm thấy xa, bắn đạn tốc độ cao
    behavior: "ranged",
    boltSpeed: 340,
    boltRange: 340,
  },
  {
    id: "tran_mon_thach_tuong",
    name: "Trấn Môn Thạch Tướng",
    minDanger: 0.6,
    hp: 56732,
    atk: 375,
    speed: 75,
    radius: 22,
    aggro: 150,
    attackRange: 46,
    attackCd: 1800,
    exp: 92880,
    level: 23,
    color: 0x8a7f6e,
    element: "tho",
    // Thạch tướng canh cổng mộ cổ, đập đất cả vùng (nguồn: sơn băng địa liệt đập đất, lạc thạch ném đá, thạch hoá nhãn; để lát sau): dày nhất, chậm nhất, công thấp; đập đất khi có người trong tầm. Hồi 6 s (slam.test M7.3: hồi >= 4 s)
    slam: { windupMs: 1000, radius: 52, mult: 1.5, cdMs: 6000 },
  },
  {
    id: "co_an_linh",
    name: "Cổ Ấn Linh",
    minDanger: 0.7,
    hp: 21467,
    atk: 1484,
    speed: 130,
    radius: 15,
    aggro: 260,
    attackRange: 44,
    attackCd: 1500,
    exp: 94392,
    level: 24,
    color: 0xc8a040,
    element: "kim",
    // Ấn thiêng giữa điện đổ, đòn nặng gồng lâu đè cả vùng (nguồn: cổ ấn trấn sơn ấn đá, ấn văn phong mạch choáng, cổ ấn kích đòn nặng; để lát sau): đòn nặng, gồng 900 ms rồi lao, công cao
    behavior: "charger",
    windupMs: 900,
  },
  // ---- Ba trùm Giao của Triều Khư (mục 75, đợt 2, #1663 lát 7-A2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `trieu_khu` (`monsterCap` = 1 mỗi trùm trong `map.ts`, bản đồ đã đăng ký): bãi của đội 3-4 người như Thiên Hàn Vương.
  // Số theo hàng "Trùm" Luyện Hư của `docs/KHUNG_HOA_THAN.md` mục 4.1 (394.242 / 732 / 1.382.400 / cấp 27) cho Giao Hoàng (trùm chương 7); hai trùm nhỏ theo hệ số của tài liệu đề xuất:
  // Long Huyết Giao Vương máu x0,6 / công x0,9 / tu vi x0,6 (cấp 26), Trầm Uyên Lão Giao máu x0,4 / công x0,85 / tu vi x0,4 (cấp 25). `minDanger` tăng cùng `exp` (0,76 / 0,80 / 0,90).
  // Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ (gồng rồi lao thẳng, Giao Hoàng và Long Huyết có thêm đập đất). Hình tạm mượn khung có sẵn (xem `gen-assets.mjs`).
  {
    id: "tram_uyen_lao_giao",
    name: "Trầm Uyên Lão Giao",
    minDanger: 0.76,
    hp: 157697,
    atk: 622,
    speed: 110,
    radius: 30,
    aggro: 300,
    attackRange: 58,
    attackCd: 1600,
    exp: 552960,
    level: 25,
    color: 0x5f7f8f,
    boss: true,
    element: "bang",
    // Giao già đã mọc đủ sừng mà chưa chịu hóa rồng, canh cửa đá khắc chữ cổ dưới vực: lao thẳng (gồng 900 ms)
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "long_huyet_giao_vuong",
    name: "Long Huyết Giao Vương",
    minDanger: 0.8,
    hp: 236545,
    atk: 659,
    speed: 125,
    radius: 32,
    aggro: 310,
    attackRange: 60,
    attackCd: 1500,
    exp: 829440,
    level: 26,
    color: 0xc04a6a,
    boss: true,
    element: "thuy",
    // Trong mạch còn một dòng long huyết, giữ luật cổ của Giao tộc dưới đáy Vĩnh Triều Hải: lao thẳng (gồng 800 ms) và đập đất vòng vừa
    behavior: "charger",
    windupMs: 800,
    slam: { windupMs: 1100, radius: 130, mult: 1.8, cdMs: 7000 },
  },
  {
    id: "giao_hoang",
    name: "Giao Hoàng",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 36,
    aggro: 330,
    attackRange: 66,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x2b5fd9,
    boss: true,
    element: "thuy",
    // Vua Giao tộc nằm dưới hồ băng sâu nhất, giữa ngực có mảng vảy cổ xám đá: lao thẳng (gồng 900 ms) và đập đất vòng lớn
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 150, mult: 1.8, cdMs: 7000 },
  },
  // ---- Quái + trùm Hợp Thể của U Hồn Điện (mục 75, đợt 2, #1663 lát 8-A; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 4): Hạt tộc (hệ thổ). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `u_hon_dien`
  // (`monsterCap` của `MapDef` trong `map.ts`, đã khai). Số = vai Hợp Thể của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai (cùng cách làm Triều Khư): Gồng lao 24.717 / 1.391 / 285.120 / cấp 25; Dày 100.571 / 648 / 557.280 / cấp 26; Đòn nặng 40.058 / 2.698 /
  // 596.160 / cấp 27; trùm 698.886 / 1.265 / 8.294.400 / cấp 30. `minDanger` tăng cùng `exp` (0,15 / 0,30 / 0,45 / 0,58 / 0,70 / 0,85; thứ tự bảng đề xuất đã đổi theo `exp`: Mê Hạt Vệ nhẹ hơn Thiết Giáp Hạt). Bán kính theo vai (B vẽ
  // gói `atlas:hop_the` theo đúng các bán kính này). Chiêu riêng của nguồn (Độc Vĩ Châm, Sa Giáp Hộ Thân, Hoàng Sa Phong Bạo...) để các lát sau qua khung chiêu quái.
  {
    id: "sa_hat",
    name: "Sa Hạt",
    minDanger: 0.15,
    hp: 21009,
    atk: 1182,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 242352,
    level: 25,
    color: 0xd9b86a,
    element: "tho",
    // Bọ cạp màu cát chôn mình dưới đá, chỉ lộ cái đuôi (nguồn: yêu nha phệ + độc vĩ châm, để lát sau): cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "me_hat_ve",
    name: "Mê Hạt Vệ",
    minDanger: 0.3,
    hp: 27189,
    atk: 1530,
    speed: 140,
    radius: 15,
    aggro: 220,
    attackRange: 40,
    attackCd: 1200,
    exp: 313632,
    level: 26,
    color: 0x8a7a50,
    element: "tho",
    // Đuôi cong như móc câu, đứng giữa bia đá gãy như người gác mộ già (nguồn: mục tinh anh KHÔNG nhân đôi với `elite.ts`, chỉ chọn hệ số vai cao hơn): gồng lâu hơn 700 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 700,
  },
  {
    id: "thiet_giap_hat",
    name: "Thiết Giáp Hạt",
    minDanger: 0.45,
    hp: 95542,
    atk: 616,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 529416,
    level: 26,
    color: 0xa08040,
    element: "tho",
    // Giáp như đồng đúc, kìm khép là xương gãy, canh phế tích không ngủ (nguồn: sa giáp hộ thân giảm sát thương, để lát sau): dày nhất bãi cùng Cửu Tiết Hạt, chậm, công thấp; cận chiến, không đập đất
  },
  {
    id: "huyet_vi_hat",
    name: "Huyết Vĩ Hạt",
    minDanger: 0.58,
    hp: 36052,
    atk: 2428,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 536544,
    level: 27,
    color: 0xb03a3a,
    element: "tho",
    // Đốt đuôi đỏ sậm như ngâm máu, rê qua cát để lại vệt khói xanh (nguồn: độc vĩ châm độc mạnh hơn, để lát sau): đòn nặng, gồng lâu 900 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "cuu_tiet_hat",
    name: "Cửu Tiết Hạt",
    minDanger: 0.7,
    hp: 100571,
    atk: 648,
    speed: 75,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 557280,
    level: 26,
    color: 0xc08a3a,
    element: "tho",
    // Đuôi chín đốt, vẫy một lần cồn cát trước mặt bay đi nửa (nguồn: hoàng sa phong bạo, để lát sau): dày, chậm, ĐẬP ĐẤT báo trước (gồng 1,1 s, vòng 110 px, x1,8 công, 7 s một lần)
    slam: { windupMs: 1100, radius: 110, mult: 1.8, cdMs: 7000 },
  },
  {
    id: "thien_doc_hat",
    name: "Thiên Độc Hạt",
    minDanger: 0.85,
    hp: 44064,
    atk: 2968,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 655776,
    level: 27,
    color: 0x9a5ad0,
    element: "tho",
    // Nằm dưới phế tích thành Trung Châu, chỗ nó thở ra cát chuyển màu tím (nguồn: mục tinh anh, độc vĩ châm + mãnh phác, để lát sau): đòn nặng nhất bãi, gồng 900 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 900,
  },
  // Hai TRÙM U Hồn Điện: Tử Sa Hạt Vương (trùm nhỏ ~45 %, nằm dưới cổng điện) và Hạt Hoàng Thủ Lăng (trùm chương 8, mẹ của Hạt tộc, đứng yên cạnh quan tài đá). Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ
  // (gồng rồi lao thẳng, đập đất vòng lớn). `speed` rất thấp: hai trùm này bám chỗ, mọi đòn là vùng báo trước.
  {
    id: "tu_sa_hat_vuong",
    name: "Tử Sa Hạt Vương",
    minDanger: 0.8,
    hp: 314499,
    atk: 1139,
    speed: 60,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 3732480,
    level: 28,
    color: 0x7a3aa0,
    boss: true,
    element: "tho",
    // Tám chân bám tám cột đá dưới cổng điện, cát quanh đó tím sẫm: lao ngắn (gồng 900 ms) và đập đất vòng vừa
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 140, mult: 1.8, cdMs: 7000 },
  },
  {
    id: "hat_hoang_thu_lang",
    name: "Hạt Hoàng Thủ Lăng",
    minDanger: 0.9,
    hp: 698886,
    atk: 1265,
    speed: 40,
    radius: 34, // 36 -> 34 khi cho sinh (lát 8-A3): ở bản đồ thật một chỗ hẹp làm trùm cỡ 36 kẹt, không tới được người sau 90 s (`nav-real-maps.test.ts`); 34 qua được trong ~11 s
    aggro: 330,
    attackRange: 70,
    attackCd: 1800,
    exp: 8294400,
    level: 30,
    color: 0x3a3a40,
    boss: true,
    element: "tho",
    // Mẹ của Hạt tộc, thân cuộn quanh cỗ quan tài đá, vỏ hóa đá đen, ba nghìn năm chưa rời chỗ một bước: gần như đứng yên, lao ngắn (gồng 1 s) và đập đất vòng lớn
    behavior: "charger",
    windupMs: 1000,
    slam: { windupMs: 1300, radius: 160, mult: 1.8, cdMs: 7000 },
  },
  // ---- Năm quái thường Mê Hạt Hoang (#3746, nhánh Hợp Thể bậc 7, `docs/QUAI_ME_HAT_HOANG_DE_XUAT.md` mục 3): Tự đặt, KHÔNG theo nguồn. `MONSTER_CAP` 0 ở bản đồ mặc định, SINH ở `me_hat_hoang` (A đăng ký sau).
  // Vai/số theo `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai (cùng cách U Hồn Điện); `minDanger` TĂNG CÙNG `exp` (đáp A điểm 1). Thứ tự `exp`: doc_giac_trung 242.352 < quy_dien_chu 328.320 < xuong_rong_tinh 557.280 < sa_giac_xa 596.160 < hu_cot_thuu 655.776 → minDanger 0,15 < 0,35 < 0,50 < 0,68 < 0,85.
  // Mỗi loài một `element` (thổ, Hạt tộc sa mạc); màu ĐỘC đặt riêng bằng `boltElement: am` (tím, như Độc Tước/Độc Thiềm) — KHÔNG đổi `elementMult`. behavior KHỚP hình đã duyệt (Q-89..93):
  // doc_giac_trung/xuong_rong_tinh/quy_dien_chu = Bắn đạn (ranged), sa_giac_xa = Gồng lao (charger), hu_cot_thuu = Đòn nặng + độc (poisoner). KHÔNG khiên/giảm sát thương/khiêu khích/ẩn nấp (đáp A).
  {
    id: "doc_giac_trung",
    name: "Độc Giác Trùng",
    minDanger: 0.15,
    hp: 21010, // Gồng lao (Hàn Lang) x0,85: 24.717 x0,85
    atk: 1182, // = Sa Hạt (Gồng lao) — giữ nhất quán vai
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 242352, // = Sa Hạt (Gồng lao vai)
    level: 25,
    color: 0x3a5a3a,
    element: "tho",
    // Bọ cánh cứng sa mạc vỏ xanh đen, sừng xương chẻ đôi, túi độc lục: cúi sừng húc rồi BẬT CÁNH CỨNG PHUN VÒI ĐỘC qua lưng ra trước (ranged); đạn độc tím boltElement am
    behavior: "ranged",
    boltElement: "am",
  },
  {
    id: "sa_giac_xa",
    name: "Sa Giác Xà",
    minDanger: 0.68, // exp 596.160 (đáp A điểm 1: minDanger tăng cùng exp)
    hp: 40058, // Đòn nặng (Độc Tước) x1,0
    atk: 2698,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 596160, // = Thiên Độc Hạt (Đòn nặng vai)
    level: 27,
    color: 0x4a8a3a,
    element: "tho",
    // Rắn lục sừng sa mạc, yên ngựa vàng cam, đuôi lục lạc xương: VÙI CÁT rồi bật lên ĐỌP trong cột cát (charger); slam cột cát, KHÔNG bắn đạn
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 900, radius: 90, mult: 1.5, cdMs: 7000 },
  },
  {
    id: "quy_dien_chu",
    name: "Quỷ Diện Chu",
    minDanger: 0.35, // exp 328.320 (đáp A điểm 1: minDanger tăng cùng exp)
    hp: 23864, // Bắn đạn (Phong Nha) x1,0
    atk: 1628,
    speed: 140,
    radius: 15,
    aggro: 230,
    attackRange: 40,
    attackCd: 1200,
    exp: 328320, // = Phong Nha (Bắn đạn vai)
    level: 26,
    color: 0x8a2a2a,
    element: "tho",
    // NHỆN sa mạc chân dài, bụng đỏ sẫm vằn HÌNH MẶT QUỶ (KHÔNG phải rùa, KHÔNG giáp dày): GIĂNG LƯỚI TƠ ra trước (ranged); đạn tơ/độc tím boltElement am
    behavior: "ranged",
    boltElement: "am",
  },
  {
    id: "xuong_rong_tinh",
    name: "Xương Rồng Tinh",
    minDanger: 0.5,
    hp: 100571, // Dày (Cốt Tượng): máu dày nhất bãi (giữ vai Dày), behavior ranged
    atk: 648,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 557280, // = Cửu Tiết Hạt (Dày vai)
    level: 26,
    color: 0x3a7a2a,
    element: "tho",
    // Cây xương rồng cổ thụ thành tinh, hoa đỏ trên đỉnh, chân rễ bện: NỞ HOA PHÓNG GAI ĐỘC toả quanh thân (ranged); máu dày hơn quái bắn đạn thường; đạn gai tím boltElement am
    behavior: "ranged",
    boltElement: "am",
  },
  {
    id: "hu_cot_thuu",
    name: "Hủ Cốt Thứu",
    minDanger: 0.85,
    hp: 44064, // Đòn nặng (Độc Tước) x1,1: mạnh nhất quái thường
    atk: 2968,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 655776, // = Thiên Độc Hạt (Đòn nặng vai) x1,1 (~656k)
    level: 27,
    color: 0x6a4a3a,
    element: "tho",
    // Kền kền lưng gù, cánh rách, cổ trụi võng, mặt sọ xương mỏ quặp dãi độc: rụt cổ phóng mỏ MỔ + QUẠT HAI CÁNH DỰNG CUỘN CÁT ĐỘC trước mặt (poisoner); đạn độc tím boltElement am (cần boltRange nên poisoner mới khai được đạn, như doc_thiem/huyet_mi)
    behavior: "poisoner",
    boltSpeed: 230,
    boltRange: 270,
    boltElement: "am",
  },
  // Trùm của bí cảnh Linh Hư (docs/THIET_KE_BI_CANH.md). Không sinh ngoài hoang: `MONSTER_CAP.yeu_vuong = 0` và các bản đồ
  // thường không khai báo loại này. Số liệu cân bằng ở 4c-2 (`server/src/balance/dungeon.ts`, docs/CAN_BANG.md mục "Bí cảnh"):
  // đội 3 người ở ngưỡng `minStep` hạ trùm trong ~6 phút (không ai chết ở ca mô phỏng khó: đứng yên, không né), đội 2 người
  // không kịp `timeLimitMs`, một người không hạ nổi. Là một BAO MÁU: sát thương nhẹ nhưng trận dài, nên cần đan và đồng đội.
  {
    id: "yeu_vuong",
    name: "Linh Hư Yêu Vương",
    minDanger: 0.8,
    hp: 100000,
    atk: 16,
    speed: 120,
    radius: 30,
    aggro: 320,
    attackRange: 60,
    attackCd: 1500,
    exp: 4500,
    level: 14,
    color: 0x5b2a8c,
    boss: true,
  },
  // ---------- Quái con do TRÙM triệu hồi (mục 42, #887 G3; `BossAction` `summon`, `docs/THIET_KE_TRUM.md` mục 6) ----------
  // QUY ƯỚC: không sinh ngoài hoang (`MONSTER_CAP` = 0, bản đồ không khai báo), chỉ xuất hiện khi trùm gọi (`summonAdds`, `maxAdds` giữ số con sống). `exp: 0`
  // và KHÔNG có mục trong `DROP_TABLES`: server còn chặn thêm ở `killMonster` (`MonsterCtrl.addOf`: không tu vi, không rơi đồ / Linh thạch, không nhiệm vụ, không kiếp),
  // nên giết quái con để cày là vô ích. Không `boss`, không `element` (không làm đổi sát thương chiêu của người chơi). Hình ảnh: ảnh dự phòng vẽ bằng code (B vẽ sau).
  // Số là ĐỀ XUẤT khởi đầu (Dev D chốt bằng mô phỏng T5): mỗi con yếu hơn nhiều so với trùm, nguy hiểm vì ĐÔNG và ép người chơi chia sự chú ý, không vì một đòn nặng.
  {
    // Rắn con của Xích Mãng (Trúc Cơ): nhỏ, nhanh, cắn nhẹ; chừng 3% máu và 30% công của trùm, hai con cùng lúc (`maxAdds` 2) bằng ~60% công của trùm.
    id: "ran_con",
    name: "Rắn Con",
    minDanger: 0.78,
    hp: 320,
    atk: 42,
    speed: 140,
    radius: 11,
    aggro: 260,
    attackRange: 28,
    attackCd: 1200,
    exp: 0,
    level: 12,
    color: 0xd9644a,
  },
  // ---- Quái Đại Thừa của Kiếm Trạch (mục 75, đợt 3, #1703 lát 9-A1; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3). `MONSTER_CAP` 0 ở bản đồ mặc định (ngoài `WILD_MONSTERS`) nhưng SINH ở `kiem_trach`
  // (`monsterCap` của `MapDef` trong `map.ts`, bản đồ đã đăng ký + khai). Số = vai Đại Thừa của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai: Gồng lao 43.583 / 2.392 / 1.710.720 / cấp 28; Bắn đạn 42.080 / 2.800 / 1.969.920 / cấp 29;
  // Dày 177.337 / 1.114 / 3.343.680 / cấp 29; Đòn nặng 70.634 / 4.639 / 3.576.960 / cấp 30. `minDanger` tăng cùng `exp` (0,15 / 0,25 / 0,4 / 0,55 / 0,7 / 0,85: sửa thứ tự ở #1711). Hành vi theo vai như Luyện Hư / Hợp Thể.
  {
    id: "am_binh",
    name: "Âm Binh",
    minDanger: 0.15,
    hp: 37046,
    atk: 2033,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 1454112,
    level: 28,
    color: 0x5f7f9a,
    element: "am",
    // Lính chết trận còn mặc giáp rỉ, mắt là hai đốm lửa xanh, đi thành hàng, bước đều như còn nghe trống trận (nguồn: âm quá thủ, âm phong, để lát sau): đàn đông, cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "co_chien_khoi_binh",
    name: "Cổ Chiến Khôi Binh",
    minDanger: 0.25,
    hp: 39225,
    atk: 2153,
    speed: 140,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 1539648,
    level: 28,
    color: 0x8a8f98,
    element: "kim",
    // Lính khôi lỗi của liên quân Đoạn Thiên, giáp khắc số hiệu đội, ba nghìn năm vẫn đi tuần quanh một ải đổ (nguồn: cổ chiến trảm, phá quân kích, thiết bích thủ hộ thể, để lát sau): đàn đông, gồng 700 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 700,
  },
  {
    id: "kiem_linh",
    name: "Kiếm Linh",
    minDanger: 0.4,
    hp: 42080,
    atk: 2800,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 1969920,
    level: 29,
    color: 0xd8e4f0,
    element: "kim",
    // Thanh kiếm cắm trên mộ kiếm khách, chủ chết mà kiếm không chịu nằm, tự rút khỏi đất và ra chiêu y người cầm năm xưa (nguồn: tàn kiếm trảm, kiếm khí tung hoành, vạn kiếm quy tông, để lát sau): đứng xa phóng đạn kiếm né được
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "thiet_giap_am_binh",
    name: "Thiết Giáp Âm Binh",
    minDanger: 0.55,
    hp: 168470,
    atk: 1058,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 3176496,
    level: 29,
    color: 0x4a5568,
    element: "am",
    // Thân binh của một tướng quân chết trận, giáp sắt nặng vẫn kín người dù trong giáp chỉ còn khói xanh, chém thủng giáp khói lại tụ về chỗ cũ (nguồn: âm quá thủ, âm sát trảm, âm phong, để lát sau): dày, chậm, công thấp, KHÔNG đập đất
  },
  {
    id: "am_tuong",
    name: "Âm Tướng",
    minDanger: 0.7,
    hp: 67102,
    atk: 4407,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 3398112,
    level: 30,
    color: 0x7a5fa8,
    element: "am",
    // Đội trưởng cưỡi ngựa xương dẫn âm binh tuần đêm, tay giơ lệnh bài đồng, ai đứng chắn đường đội tuần nó coi là giặc (nguồn: mục tinh anh KHÔNG nhân đôi với `elite.ts`, chỉ chọn hệ số vai cao hơn; âm sát trảm, nhiếp hồn, để lát sau): đòn nặng, gồng lâu 900 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "co_chien_khoi_loi",
    name: "Cổ Chiến Khôi Lỗi",
    minDanger: 0.85,
    hp: 212804,
    atk: 1337,
    speed: 75,
    radius: 24,
    aggro: 150,
    attackRange: 46,
    attackCd: 1800,
    exp: 4012416,
    level: 29,
    color: 0xb0b8c4,
    element: "kim",
    // Khôi lỗi thống lĩnh cao ba trượng, lõi giữa ngực vẫn sáng, đứng giữ ải cổ chờ hiệu lệnh rút quân và coi mọi kẻ tới gần là quân địch (nguồn: liên quân trận, đoạn thiên nhất kích, để lát sau): dày, chậm, ĐẬP ĐẤT báo trước (gồng 1,1 giây)
    slam: { windupMs: 1100, radius: 120, mult: 1.8, cdMs: 7000 },
  },
  // ---- Bốn trùm Kiếm Trạch (mục 75, đợt 3, #1703 lát 9-A2; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `kiem_trach` (`monsterCap` = 1 mỗi trùm trong `map.ts`, đã đăng ký + khai).
  // Số theo hàng "Trùm" Đại Thừa của `docs/KHUNG_HOA_THAN.md` mục 4.1 (1.232.339 / 2.175 / 49.766.400 / cấp 33) cho Ngũ Tổ Tàn Trận (trùm chương 9); ba trùm còn lại theo hệ số của tài liệu đề xuất:
  // Vạn Kiếm Oán Hồn máu x0,6 / công x0,9 / tu vi x0,6 (cấp 32), Đoạn Thiên Chiến Hồn x0,5 / x0,9 / x0,5 (cấp 31), Cổ Chiến Khôi Tướng x0,35 / x0,85 / x0,35 (cấp 30). `minDanger` tăng cùng `exp` (0,76 / 0,8 / 0,86 / 0,92).
  // Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ (gồng rồi lao thẳng). Hình tạm mượn khung có sẵn (xem `gen-assets.mjs`) tới khi B vẽ gói riêng.
  {
    id: "co_chien_khoi_tuong",
    name: "Cổ Chiến Khôi Tướng",
    minDanger: 0.76,
    hp: 431319,
    atk: 1849,
    speed: 110,
    radius: 30,
    aggro: 300,
    attackRange: 58,
    attackCd: 1500,
    exp: 17418240,
    level: 30,
    color: 0xa8b0bc,
    boss: true,
    element: "kim",
    // Khôi lỗi đội trưởng thời Đoạn Thiên, mũ trụ cắm lông đỏ đã bạc, vẫn đếm quân dưới trướng mỗi sáng, thiếu một con là đi tìm: lao thẳng (gồng 900 ms)
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "doan_thien_chien_hon",
    name: "Đoạn Thiên Chiến Hồn",
    minDanger: 0.8,
    hp: 616170,
    atk: 1958,
    speed: 130,
    radius: 30,
    aggro: 310,
    attackRange: 58,
    attackCd: 1500,
    exp: 24883200,
    level: 31,
    color: 0x6a5fa0,
    boss: true,
    element: "kim",
    // Hồn vị tướng cầm cờ của liên quân, chết đứng trên Kiếm Đài mà tay chưa buông cán cờ; lá cờ rách phần phật gọi quân âm đứng dậy: lao thẳng (gồng 900 ms)
    behavior: "charger",
    windupMs: 900,
  },
  {
    id: "van_kiem_oan_hon",
    name: "Vạn Kiếm Oán Hồn",
    minDanger: 0.86,
    hp: 739403,
    atk: 1958,
    speed: 120,
    radius: 34,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 29859840,
    level: 32,
    color: 0xaac8e8,
    boss: true,
    element: "kim",
    // Oán khí của vạn kiếm tu chết ngày Đoạn Thiên ngấm vào bùn Kiếm Trạch thành một bóng người cao ba trượng, thân cắm kín kiếm gãy, đi tới đâu mặt đầm đóng băng tới đó: lao thẳng (gồng 1 s)
    behavior: "charger",
    windupMs: 1000,
  },
  {
    id: "ngu_to_tan_tran",
    name: "Ngũ Tổ Tàn Trận",
    minDanger: 0.92,
    hp: 1232339,
    atk: 2175,
    speed: 60,
    radius: 38, // 40 -> 38 khi cho sinh (lát 9-D): ở bản đồ thật hai chỗ hẹp làm trùm cỡ 40 kẹt / hết giờ (`nav-real-maps.test.ts`); 38 qua được
    aggro: 340,
    attackRange: 70,
    attackCd: 1800,
    exp: 49766400,
    level: 33,
    color: 0xc8a050,
    boss: true,
    element: "kim",
    // Trận nhãn còn sót của đại trận Ngũ Tổ: năm pho tượng đồng năm sắc áo tổ sư cử động cùng một nhịp như một người, gần như đứng yên, mọi đòn là vùng báo trước: lao ngắn (gồng 1 s)
    behavior: "charger",
    windupMs: 1000,
  },
  // ---- Quái Độ Kiếp của Thiên Môn Hạ (mục 75, đợt 3, #1703 lát 10-A1; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4). `MONSTER_CAP` 0 ở bản đồ mặc định (ngoài `WILD_MONSTERS`) nhưng SINH ở `thien_mon_ha`
  // (`monsterCap` của `MapDef` trong `map.ts`, bản đồ đã đăng ký + khai). Nguồn KHÔNG có quái Độ Kiếp riêng: bốn loài "tàn ảnh" gom từ quái các bản đồ trước (hình dựng từ khung quái cũ nhuộm xám băng; mỗi loài là
  // loài RIÊNG có chỉ số Độ Kiếp vì chỉ số gắn với `kind`), hai loài gốc Tiên Giới (hào quang, xích phong ấn). Số = vai Độ Kiếp của `docs/KHUNG_HOA_THAN.md` mục 4.1 x hệ số vai: Gồng lao 76.490 / 4.093 / 10.264.320 / cấp 31;
  // Bắn đạn 73.852 / 4.790 / 11.819.520 / cấp 32; Dày 311.233 / 1.907 / 20.062.080 / cấp 32; Đòn nặng 123.966 / 7.937 / 21.461.760 / cấp 33. `minDanger` tăng cùng `exp` (0,15 / 0,3 / 0,45 / 0,6 / 0,72 / 0,85). Hành vi theo vai.
  {
    id: "tan_anh_am_binh",
    name: "Tàn Ảnh Âm Binh",
    minDanger: 0.15,
    hp: 65017,
    atk: 3479,
    speed: 135,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 8724672,
    level: 31,
    color: 0x8fa3b5,
    element: "am",
    // Bóng lính chết trận còn đứng thành hàng dưới cửa trời, mờ như khói, bước chậm hơn Âm Binh thật (nguồn: Âm Binh, để lát sau): đàn đông, cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "tan_anh_giao",
    name: "Tàn Ảnh Giao",
    minDanger: 0.3,
    hp: 76490,
    atk: 4093,
    speed: 150,
    radius: 14,
    aggro: 260,
    attackRange: 38,
    attackCd: 1100,
    exp: 10264320,
    level: 31,
    color: 0x86aecb,
    element: "bang",
    // Bóng của Giao tộc bị khoá dưới cửa trời, thân dài vẫn quằn quại trong sương (nguồn: Hàn Giao Ấu, Thổ Tức nón băng làm chậm, để lát sau): cận chiến, gồng 800 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 800,
  },
  {
    id: "tan_anh_lang",
    name: "Tàn Ảnh Lang",
    minDanger: 0.45,
    hp: 73852,
    atk: 4790,
    speed: 170,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1000,
    exp: 11819520,
    level: 32,
    color: 0x6c7280,
    element: "am",
    // Bóng sói đen chạy ngược gió trên bậc đá, mỗi lần hú là một vệt tàn ảnh lướt qua (nguồn: Hắc Phong Lang, để lát sau): đứng xa phóng đạn né được
    behavior: "ranged",
    boltSpeed: 320,
    boltRange: 330,
  },
  {
    id: "hao_quang_linh",
    name: "Hào Quang Linh",
    minDanger: 0.6,
    hp: 81237,
    atk: 5269,
    speed: 160,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1100,
    exp: 13001472,
    level: 32,
    color: 0xf2e6b0,
    element: "kim",
    // Linh thể do hào quang quanh cửa trời kết lại, vàng nhạt như sương nắng, nhìn lâu thì mắt hoa (nhân vật gốc Tiên Giới, theo `docs/COT_TRUYEN.md` mục 6.6; hệ Kim là hệ sáng gần nhất): đứng xa phóng đạn sáng CHẬM (báo trước dài, dễ né)
    behavior: "ranged",
    boltSpeed: 260,
    boltRange: 340,
  },
  {
    id: "xich_anh_thu",
    name: "Xích Ảnh Thủ",
    minDanger: 0.72,
    hp: 311233,
    atk: 1907,
    speed: 80,
    radius: 22,
    aggro: 150,
    attackRange: 44,
    attackCd: 1800,
    exp: 20062080,
    level: 32,
    color: 0x5b6575,
    element: "am",
    // Dây xích của phong ấn kết thành hình người, đứng canh lối lên cửa trời, ai tới gần nó vung xích quật xuống (nhân vật gốc Tiên Giới, theo `docs/COT_TRUYEN.md` mục 6.6; hình KÉO người chơi về phía nó chờ có hình kéo cho quái, hiện chưa có): dày, chậm, công thấp, KHÔNG đập đất
  },
  {
    id: "tan_anh_hat",
    name: "Tàn Ảnh Hạt",
    minDanger: 0.85,
    hp: 123966,
    atk: 7937,
    speed: 130,
    radius: 16,
    aggro: 240,
    attackRange: 44,
    attackCd: 1500,
    exp: 21461760,
    level: 33,
    color: 0x7a6a98,
    element: "am",
    // Bóng Hạt tộc bò lên từ cát đã nguội, đuôi châm còn nhỏ giọt khói tím (nguồn: Huyết Vĩ Hạt, độc vĩ châm, để lát sau): đòn nặng nhất bãi, gồng lâu 900 ms rồi lao thẳng
    behavior: "charger",
    windupMs: 900,
  },
  // ---- Ba trùm Thiên Môn Hạ (mục 75, đợt 3, #1703 lát 10-A2; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `thien_mon_ha` (`monsterCap` = 1 mỗi trùm trong `map.ts`, đã đăng ký + khai).
  // Số theo hàng "Trùm" Độ Kiếp của `docs/KHUNG_HOA_THAN.md` mục 4.1 (2.162.809 / 3.721 / 298.598.400 / cấp 36) cho Tàn hồn Yêu Hoàng (trùm chương 10); hai trùm còn lại theo hệ số của tài liệu đề xuất:
  // Hổ Hoàng Tàn Hồn máu x0,6 / công x0,9 / tu vi x0,6 (cấp 35), Tàn Bằng Lão Tổ x0,45 / x0,9 / x0,45 (cấp 34). `minDanger` tăng cùng `exp` (0,87 / 0,91 / 0,95), sâu hơn mọi quái thường Thiên Môn Hạ (Tàn Ảnh Hạt 0,85).
  // Bộ chiêu ở `bosses.ts`; khi `BOSS_MOVES` tắt trùm chạy như cũ (gồng rồi lao thẳng). Hình tạm mượn khung GỐC có sẵn (xem `gen-assets.mjs`) tới khi B vẽ gói riêng.
  {
    id: "tan_bang_lao_to",
    name: "Tàn Bằng Lão Tổ",
    minDanger: 0.87,
    hp: 973264,
    atk: 3349,
    speed: 100,
    radius: 30,
    aggro: 320,
    attackRange: 56,
    attackCd: 1600,
    exp: 134369280,
    level: 34,
    color: 0xb8d4ec,
    boss: true,
    element: "phong",
    // Đời cuối của Bằng tộc còn sống từng thấy Yêu Hoàng, một cánh gãy từ trận Đoạn Thiên chưa liền nên bay nghiêng (nguồn: Phủ Điểu, Băng Tuyết Vũ, Băng Phong Nhận, Yêu Huyết Tái Sinh, Hàn Vũ Tiễn; bộ chiêu ở `bosses.ts`): lao xuống (gồng 1 giây) rồi lao thẳng
    behavior: "charger",
    windupMs: 1000,
  },
  {
    id: "ho_hoang_tan_hon",
    name: "Hổ Hoàng Tàn Hồn",
    minDanger: 0.91,
    hp: 1297685,
    atk: 3349,
    speed: 90,
    radius: 34,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 179159040,
    level: 35,
    color: 0xe8a04a,
    boss: true,
    element: "hoa",
    // Hồn Hổ Hoàng từng theo Yêu Hoàng, chết dưới cửa trời mà lửa trong mình chưa tắt, đi tới đâu vệt lửa ma bám tới đó (nguồn: Bạch Hổ Liệt Sát, Minh Hỏa Phần Hồn, Hổ Uy Áp, Thôn Hồn Bổ Thân, Niết Bàn; bộ chiêu ở `bosses.ts`): lao thẳng (gồng 1 giây)
    behavior: "charger",
    windupMs: 1000,
  },
  {
    id: "tan_hon_yeu_hoang",
    name: "Tàn hồn Yêu Hoàng",
    minDanger: 0.95,
    hp: 2162809,
    atk: 3721,
    speed: 60,
    radius: 36,
    aggro: 340,
    attackRange: 70,
    attackCd: 1800,
    exp: 298598400,
    level: 36,
    color: 0xf0d078,
    boss: true,
    element: "hoa",
    // Tàn hồn của Yêu Hoàng bị Ngũ Tổ chém ngày Đoạn Thiên rồi phong dưới cửa trời, đứng giữa vầng hào quang chưa tắt, gần như đứng yên, mọi đòn đều báo trước dài (nhân vật gốc, nguồn chỉ nhắc: tên chiêu pháp khí `Yêu Hoàng Phiên`; bộ chiêu ở `bosses.ts`): lao thẳng (gồng 1 giây)
    behavior: "charger",
    windupMs: 1000,
  },
  {
    // Phân thân Linh Hư Yêu Vương (bí cảnh Kim Đan): máu rất thấp, bị hạ nhanh. HÀNH VI DỰ KIẾN (server làm ở T2 / #871, KHÔNG ở bước dữ liệu này): nổ vòng nhỏ sau `ttl` giây kể
    // từ lúc xuất hiện hoặc khi bị hạ, nên phải đánh nhanh hoặc tránh ra; hiện tại là quái cận chiến thường (đúng với `BossAction` `summon`: chưa có nổ).
    id: "phan_than_yeu_vuong",
    name: "Phân Thân Yêu Vương",
    minDanger: 0.8,
    hp: 500,
    atk: 40,
    speed: 140,
    radius: 14,
    aggro: 320,
    attackRange: 34,
    attackCd: 1300,
    exp: 0,
    level: 14,
    color: 0x9b6fd0,
  },
  // ---- Hồ tộc ở Hồ Lâm Hải (mục 83 đợt 4, #2038 giai đoạn 2 lát Hồ-A; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 3): `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `ho_lam_hai` (`monsterCap` của `MapDef` trong `map.ts`, lát B đã khai). ----
  // Hình MƯỢN (`art`, #2046): khung `lang` (Hôi Lang, bốn chân gần cáo nhất) / `ho` (Hắc Hổ, cho loài to) + `tint`; KHÔNG vẽ mới. Hệ chỉ để tính khắc / bị khắc của chiêu người chơi.
  // Số là điểm khởi đầu neo `ho` (Trúc Cơ) và Sương Hồ / Độc Thiềm (Kim Đan), lát Hồ-A đo lại bằng `huntRate` / `huntFight`.
  {
    id: "ngan_ho",
    name: "Ngân Hồ",
    minDanger: 0.15,
    hp: 560,
    atk: 40,
    speed: 140,
    radius: 13,
    aggro: 190,
    attackRange: 34,
    attackCd: 1200,
    exp: 30,
    level: 7,
    color: 0xcdd5df,
    element: "moc",
    // Cáo lông bạc dưới trăng: gồng ngắn rồi lao (gồng lao x0,9 của `ho`)
    behavior: "charger",
    windupMs: 800,
    art: { like: "lang", tint: 0xffe9c4 },
  },
  {
    id: "nhi_vi_linh_ho",
    name: "Nhị Vĩ Linh Hồ",
    minDanger: 0.3,
    hp: 700,
    atk: 46,
    speed: 150,
    radius: 13,
    aggro: 140,
    attackRange: 34,
    attackCd: 1250,
    exp: 40,
    level: 8,
    color: 0xf0dcd8,
    element: "hoa",
    // Hồ trắng hai đuôi, nhìn người rồi đổi dáng: aggro thấp (khó chọc), nhanh, gồng lao hơi lâu hơn
    behavior: "charger",
    windupMs: 850,
    art: { like: "lang", tint: 0xff9fa8 },
  },
  {
    id: "hong_diep_ho",
    name: "Hồng Diệp Hồ",
    minDanger: 0.5,
    hp: 1150,
    atk: 64,
    speed: 130,
    radius: 15,
    aggro: 200,
    attackRange: 38,
    attackCd: 1400,
    exp: 50,
    level: 9,
    color: 0xc4532e,
    element: "moc",
    // Cáo lông đỏ như lá phong cuối thu: đòn nặng, máu dày hơn (đòn nặng x1,0)
    art: { like: "ho", tint: 0xff8a5c },
  },
  {
    id: "huyen_ho",
    name: "Huyễn Hồ",
    minDanger: 0.35,
    hp: 2100,
    atk: 135,
    speed: 145,
    radius: 14,
    aggro: 260,
    attackRange: 34,
    attackCd: 1100,
    exp: 188,
    level: 12,
    color: 0xd8a0e0,
    element: "hoa",
    // Ba đuôi ba bóng hình: đứng xa bắn ảnh mị (bắn đạn x1,0)
    behavior: "ranged",
    boltSpeed: 260,
    boltRange: 290,
    boltElement: "hoa",
    art: { like: "lang", tint: 0xe9b8f0 },
  },
  {
    id: "ngu_vi_yeu_ho",
    name: "Ngũ Vĩ Yêu Hồ",
    minDanger: 0.7,
    hp: 2600,
    atk: 135,
    speed: 125,
    radius: 17,
    aggro: 230,
    attackRange: 40,
    attackCd: 1500,
    exp: 222,
    level: 13,
    color: 0xb04a5a,
    element: "moc",
    // Năm đuôi, mỗi đuôi một gương mặt người nó từng ăn: đòn nặng x1,1
    art: { like: "ho", tint: 0xd07a8c },
  },
  {
    id: "cuu_vi_thien_ho",
    name: "Cửu Vĩ Thiên Hồ",
    minDanger: 0.85,
    hp: 3400,
    atk: 150,
    speed: 120,
    radius: 19,
    aggro: 240,
    attackRange: 42,
    attackCd: 1600,
    exp: 295,
    level: 14,
    color: 0xe8c070,
    element: "hoa",
    // Chín đuôi như chín cành đèn lụa: tinh anh của bản đồ (đòn nặng x1,15; nguồn `hu_anh`, KHÔNG nhân đôi với `systems/elite.ts`)
    art: { like: "ho", tint: 0xffd98a },
  },
  // Hai trùm Hồ tộc (lát Hồ-A2, `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 3): kind trùm MỚI mượn khung `ho` qua `art` (KHÔNG vẽ; chín đuôi là nét kể trong bộ chiêu `bosses.ts`, không phải hình). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `ho_lam_hai` (`monsterCap` = 1 mỗi trùm trong `map.ts`).
  // Số khởi đầu theo bảng mục 2 (trùm chương ~50k máu, trùm nhỏ x0,55 máu x0,95 công), đo bằng `server/src/balance/trum.ts`; `radius` giữ gần quái mượn (Hắc Hổ 16).
  {
    id: "ngoc_dien_ho_co",
    name: "Ngọc Diện Hồ Cơ",
    minDanger: 0.8,
    hp: 28000,
    atk: 165,
    speed: 130,
    radius: 21,
    aggro: 300,
    attackRange: 48,
    attackCd: 1500,
    exp: 2400,
    level: 16,
    color: 0xe8b8c8,
    boss: true,
    element: "hoa",
    // Hóa hình ba trăm năm, từng làm chủ mẫu một thế gia: trùm NHỎ, một giai đoạn (Huyễn ảnh, Mị thuật, Hóa hình)
    art: { like: "ho", tint: 0xf5c0d4 },
  },
  {
    id: "van_tuong_ho_vuong",
    name: "Vạn Tướng Hồ Vương",
    minDanger: 0.9,
    hp: 52000,
    atk: 185,
    speed: 125,
    radius: 22,
    aggro: 300,
    attackRange: 50,
    attackCd: 1600,
    exp: 4300,
    level: 17,
    color: 0xf0c070,
    boss: true,
    element: "hoa",
    // Không ai biết mặt thật: trùm CHƯƠNG, ba giai đoạn (Chân Thân từ 55 % gọi Ngân Hồ, Yêu huyết tái sinh từ 30 %)
    art: { like: "ho", tint: 0xffe0a0 },
  },
  // ---- Xà tộc ở Ma Xà Hoang (mục 83 lát Xà-A, #2104; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 4): `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `ma_xa_hoang` (`monsterCap` của `MapDef` trong `map.ts`, lát Xà-B đã khai). ĐẶT Ở CUỐI MONSTERS để KHÔNG đẩy thứ tự T-nn của bosses Hồ (dung-bang-duyet.test.ts: script gán T-nn theo thứ tự MONSTERS). ----
  // Hình MƯỢN (`art`, #2046): khung `han_giao_au` (Hàn Giao Ấu — giao/rắn con non, thân dài, có tranh thật) + `tint`; KHÔNG vẽ mới. Hệ chỉ để tính khắc / bị khắc của chiêu người chơi. (`ran_con` KHÔNG dùng được: là quái triệu hồi, không có khung atlas.)
  // Tất cả Kim Đan (bậc 3, cả bản đồ một bậc như U Hồn Điện); BỎ bậc nguồn `canh_gioi` (1-4), số neo `suong_ho` / `doc_thiem` (Kim Đan) và vai mục 4, đo lại bằng `huntRate`.
  {
    id: "thanh_lan_mang",
    name: "Thanh Lân Mãng",
    minDanger: 0.15,
    hp: 2050,
    atk: 128,
    speed: 145,
    radius: 13,
    aggro: 200,
    attackRange: 34,
    attackCd: 1150,
    exp: 205,
    level: 12,
    color: 0x5ab89a,
    element: "thuy",
    // Rắn xanh dài, vảy cứng như ngọc: gồng ngắn rồi lao (Gồng lao x0,9; nguồn `can_xe`)
    behavior: "charger",
    windupMs: 800,
    art: { like: "han_giao_au", tint: 0x5ab89a },
  },
  {
    id: "xa_tram",
    name: "Miếu Xà",
    minDanger: 0.35,
    hp: 2550,
    atk: 135,
    speed: 120,
    radius: 14,
    aggro: 220,
    attackRange: 38,
    attackCd: 1400,
    exp: 230,
    level: 13,
    color: 0x7a8a5a,
    element: "thuy",
    // Rắn thần làng thân to bằng cột đình, lớn nhờ khói hương: đòn nặng (Đòn nặng x1,0)
    art: { like: "han_giao_au", tint: 0x7a8a5a },
  },
  {
    id: "thanh_lan_xa",
    name: "Thanh Lân Xà",
    minDanger: 0.25,
    hp: 2050,
    atk: 125,
    speed: 135,
    radius: 13,
    aggro: 260,
    attackRange: 40,
    attackCd: 1100,
    exp: 210,
    level: 12,
    color: 0x8ac8b8,
    element: "thuy",
    // Nằm đáy đầm, nước quanh lạnh buốt: đứng xa bắn làn sương lạnh (Bắn đạn x1,0)
    behavior: "ranged",
    boltSpeed: 260,
    boltRange: 280,
    boltElement: "thuy", // chỉ tô màu đạn (thủy); `element` của quái vẫn thủy nên `elementMult` không đổi
    art: { like: "han_giao_au", tint: 0x8ac8b8 },
  },
  {
    id: "bich_lan_xa",
    name: "Bích Lân Xà",
    minDanger: 0.55,
    hp: 2650,
    atk: 138,
    speed: 125,
    radius: 14,
    aggro: 230,
    attackRange: 38,
    attackCd: 1400,
    exp: 250,
    level: 13,
    color: 0x3aaa7a,
    element: "moc",
    // Xanh biếc cuộn trên xà miếu bỏ hoang, đuôi quấn nén hương tàn: đòn nặng + độc (x0,95)
    art: { like: "han_giao_au", tint: 0x3aaa7a },
  },
  {
    id: "xa_ma_mang",
    name: "Ma Xà Thủ",
    minDanger: 0.7,
    hp: 2950,
    atk: 148,
    speed: 120,
    radius: 15,
    aggro: 240,
    attackRange: 40,
    attackCd: 1450,
    exp: 280,
    level: 14,
    color: 0x3a3a44,
    element: "thuy",
    // Canh bãi Ma Xà Hoang, vảy đen bóng như sơn; nhớ từng miếu bị trừ tà đốt: đòn nặng (x1,1; nguồn `tinh_anh`, KHÔNG elite)
    art: { like: "han_giao_au", tint: 0x3a3a44 },
  },
  {
    id: "kim_lan_mang",
    name: "Kim Lân Mãng",
    minDanger: 0.85,
    hp: 3350,
    atk: 152,
    speed: 118,
    radius: 15,
    aggro: 240,
    attackRange: 40,
    attackCd: 1550,
    exp: 305,
    level: 14,
    color: 0xd4a84a,
    element: "thuy",
    // Mãng xà vảy vàng được ba làng thờ làm thần sông: tinh anh của bản đồ, đòn nặng + độc (x1,15; nguồn `ho_the`, KHÔNG elite)
    art: { like: "han_giao_au", tint: 0xd4a84a },
  },
  // ---- Hai trùm Xà tộc ở Ma Xà Hoang (mục 83 lát Xà-A2, #2104; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 4): kind trùm MỚI mượn khung `han_giao_au` qua `art` (KHÔNG vẽ). `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `ma_xa_hoang` (`monsterCap` = 1 mỗi trùm trong `map.ts`, lát Xà-B đã khai). ----
  // ĐẶT SAU sáu loài thường Xà, cuối MONSTERS: KHÔNG đẩy thứ tự T-nn của bosses Hồ (dung-bang-duyet.test.ts). Số khởi đầu theo khuôn 2 trùm Hồ (#2099), đo bằng `server/src/balance/trum.ts`:
  // trùm chương hạ từ proposal 70.000 về ~48.000 (gần Vạn Tướng — bài học Hồ: đội 3-4 hạ 1-3 phút, đừng đặt gần Hắc Giao); trùm nhỏ ~0,58x máu trùm chương (28.000/48.000), công thấp hơn.
  // Xà-A2: hạ máu trùm chương 52.000 -> 48.000 và giảm `xa_doc_vu` (pool) dmgMult 0,15 -> 0,1 — vũng độc là sát thương chủ lực trong ca đứng yên đánh (Hồ không có pool); đứng yên đánh đội 4 quá lâu (~2,6 phút) vì quái con Thanh Lân Mãng hút sát thương.
  {
    id: "huyen_lan_xa_quan",
    name: "Huyền Lân Xà Quân",
    minDanger: 0.8,
    hp: 28000,
    atk: 160,
    speed: 128,
    radius: 19,
    aggro: 300,
    attackRange: 48,
    attackCd: 1500,
    exp: 2300,
    level: 16,
    color: 0x3a7a6a,
    boss: true,
    element: "thuy",
    // Trùm NHỎ một giai đoạn (Quấn siết, Phun độc, Hương hỏa kim thân), KHÔNG triệu hồi: từng được chín huyện lập miếu thờ, miếu bị đốt cả chín, vảy đen còn bám tro hương
    art: { like: "han_giao_au", tint: 0x3a7a6a },
  },
  {
    id: "bach_mieu_xa_vuong",
    name: "Bách Miếu Xà Vương",
    minDanger: 0.9,
    hp: 48000,
    atk: 182,
    speed: 125,
    radius: 20,
    aggro: 300,
    attackRange: 50,
    attackCd: 1600,
    exp: 4000,
    level: 17,
    color: 0x2a4a3a,
    boss: true,
    element: "thuy",
    // Trùm CHƯƠNG ba giai đoạn (từ 50 % Lột xác gọi Thanh Lân Mãng, từ 25 % cuồng nộ): cả trăm miếu Đông Viêm thờ chung một pho tượng rắn, hương khói đều chảy về nó
    art: { like: "han_giao_au", tint: 0x2a4a3a },
  },
  // ---- Hùng tộc ở U Hùng Lĩnh (mục 83 lát Hùng-A1, #2290; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 9): `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `u_hung_linh` (`monsterCap` của `MapDef` trong `map.ts`, lát B đã khai). ĐẶT Ở CUỐI MONSTERS để KHÔNG đẩy thứ tự T-nn / Q-nn của các loài cũ (dung-bang-duyet.test.ts: script gán mã theo thứ tự MONSTERS; loài mượn khung KHÔNG cần mã mới). ----
  // Hình MƯỢN (`art`, #2046): khung `ho` (Hắc Hổ — quadruped có lông, khớp kế hoạch tint) + `tint`; KHÔNG vẽ mới. `ho` radius 16 → radius loài giữ 14-22 (trong giới hạn 6px `monsterArtViolations`; design ghi ~22-26 là do nhầm radius `ho`).
  // Tất cả Nguyên Anh (bậc 4, neo năm vai Nguyên Anh thật mục 9.1: han_lang/phong_nha/cot_tuong/doc_tuoc/thien_han_vuong); BỎ bậc nguồn `canh_gioi`, gấu máu dày chậm lì (vai CHÍNH Đòn nặng như cot_tuong), số khởi đầu đo lại bằng `huntRate`. Trùm (U Hùng Vương) là lát A2, PR riêng.
  {
    id: "hung_au",
    name: "Hùng Ấu",
    minDanger: 0.12,
    hp: 9000,
    atk: 130,
    speed: 132,
    radius: 14,
    aggro: 200,
    attackRange: 40,
    attackCd: 1200,
    exp: 1380,
    level: 16,
    color: 0xe8e8e0,
    // Gấu non lông đen xù lạc mẹ giữa tuyết, gầm như mèo nhưng cào không như mèo: gồng ngắn rồi lao (Gồng lao x0,85; nguồn `can_xe`)
    behavior: "charger",
    windupMs: 850,
    element: "tho",
    art: { like: "ho", tint: 0xe8e8e0 },
  },
  {
    id: "hung_non",
    name: "Hắc Hùng",
    minDanger: 0.25,
    hp: 11500,
    atk: 142,
    speed: 124,
    radius: 16,
    aggro: 210,
    attackRange: 42,
    attackCd: 1300,
    exp: 1650,
    level: 16,
    color: 0x2a2a2a,
    // Đứng dậy giữa tuyết, thở khói; chậm nhưng biết ngươi chạy không xa: gồng rồi lao (Gồng lao x0,95; nguồn `can_xe`)
    behavior: "charger",
    windupMs: 900,
    element: "tho",
    art: { like: "ho", tint: 0x2a2a2a },
  },
  {
    id: "thiet_bi_hung",
    name: "Thiết Bì Hùng",
    minDanger: 0.4,
    hp: 17000,
    atk: 130,
    speed: 82,
    radius: 20,
    aggro: 160,
    attackRange: 44,
    attackCd: 1600,
    exp: 2400,
    level: 17,
    color: 0x8a8a88,
    // Lưng da sắt, phi kiếm tóe lửa; mãnh phác + hộ thể: đòn nặng (Đòn nặng x1,0, máu dày da sắt như Cốt Tượng)
    element: "tho",
    art: { like: "ho", tint: 0x8a8a88 },
  },
  {
    id: "ban_son_hung",
    name: "Bàn Sơn Hùng",
    minDanger: 0.55,
    hp: 19500,
    atk: 138,
    speed: 76,
    radius: 22,
    aggro: 155,
    attackRange: 46,
    attackCd: 1700,
    exp: 2650,
    level: 17,
    color: 0x7a7870,
    // Gấu lớn bằng miếu, lấy tảng đá chặn cửa hang, chưởng chấn đất: đòn nặng + chấn địa (x1,05)
    element: "tho",
    art: { like: "ho", tint: 0x7a7870 },
  },
  {
    id: "kim_boi_hung",
    name: "Kim Bối Hùng",
    minDanger: 0.7,
    hp: 22000,
    atk: 146,
    speed: 72,
    radius: 22,
    aggro: 150,
    attackRange: 46,
    attackCd: 1750,
    exp: 2900,
    level: 18,
    color: 0xb8863a,
    // Lưng lông cứng ánh vàng như đồng, phi kiếm chém tóe lửa; thề giữ núi với kẻ đã chết: đòn nặng (x1,1, hệ kim)
    element: "tho",
    art: { like: "ho", tint: 0xb8863a },
  },
  {
    id: "thai_nhac_hung",
    name: "Thái Nhạc Hùng",
    minDanger: 0.85,
    hp: 24500,
    atk: 152,
    speed: 68,
    radius: 22,
    aggro: 150,
    attackRange: 48,
    attackCd: 1800,
    exp: 3150,
    level: 18,
    color: 0x5a6a4a,
    // Nằm ngủ trên sườn núi nghìn năm, cây mọc trên lưng, thức dậy núi lở: đòn nặng + yêu huyết tái sinh (x1,15, hệ băng)
    element: "bang",
    art: { like: "ho", tint: 0x5a6a4a },
  },
  {
    id: "hung_u_lanh",
    name: "U Lĩnh Hùng",
    minDanger: 0.6,
    hp: 15500,
    atk: 150,
    speed: 120,
    radius: 18,
    aggro: 220,
    attackRange: 44,
    attackCd: 1350,
    exp: 2350,
    level: 17,
    color: 0x6a5a4a,
    // Tinh anh của U Hùng Lĩnh, thề giữ lối hẹp đến khi chết, móng ghim vào đá: gồng rồi lao (Gồng lao x1,1, KHÔNG elite nhân đôi; nguồn `can_xe`)
    behavior: "charger",
    windupMs: 900,
    element: "bang",
    art: { like: "ho", tint: 0x6a5a4a },
  },
  // ---- Hổ tộc ở Liệt Hổ Hoang (mục 83 lát Hổ-A1, #2419; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 10): `MONSTER_CAP` 0 ở bản đồ mặc định nhưng SINH ở `liet_ho_hoang` (`monsterCap` của `MapDef` trong `map.ts`, lát Hổ-B đã khai). ĐẶT Ở CUỐI MONSTERS như Hùng tộc.
  // Hình MƯỢN (`art`, #2046): khung `ho` (Hắc Hổ) + `tint`, KHÔNG vẽ mới; `radius` lệch `ho` (16) <= 6 px. Cả bản đồ MỘT bậc Hóa Thần (5), BỎ bậc nguồn `canh_gioi`; 6 loài thường + 1 tinh anh.
  // Cọp hiếu chiến, KHÔNG bắn đạn (hai loài phun lửa của nguồn để ngoài lát này): vai Gồng lao + Đòn nặng. Số KHÔNG lấy nguyên tài liệu (bản gợi ý đòn nặng 899 công không ai solo nổi): đo bằng `huntRate`,
  // tu vi / giờ ~1,0-1,15x Dã Lang (Lang Hoang) cùng bậc (`yeu-toc-kinh-te.test.ts`). Trùm Bạch Sát Hổ Vương là lát Hổ-A2.
  {
    id: "ho_au",
    name: "Hổ Ấu",
    minDanger: 0.1,
    hp: 6600,
    atk: 390,
    speed: 172,
    radius: 14,
    aggro: 270,
    attackRange: 36,
    attackCd: 1000,
    exp: 6700,
    level: 19,
    color: 0xd8b060,
    // Hổ con mới thay răng, vằn còn mờ: rình rồi lao nhanh (Gồng lao; nguồn `can_xe`)
    behavior: "charger",
    windupMs: 650,
    element: "kim",
    art: { like: "ho", tint: 0xd8b060 },
  },
  {
    id: "bach_van_thieu_ho",
    name: "Bạch Văn Thiếu Hổ",
    minDanger: 0.2,
    hp: 7000,
    atk: 420,
    speed: 176,
    radius: 15,
    aggro: 280,
    attackRange: 36,
    attackCd: 1050,
    exp: 7100,
    level: 19,
    color: 0xe8e4da,
    // Hổ trắng choai rình mồi cả buổi rồi mới vồ (Gồng lao; nguồn `can_xe`, `manh_ho_phac_sat`)
    behavior: "charger",
    windupMs: 700,
    element: "kim",
    art: { like: "ho", tint: 0xe8e4da },
  },
  {
    id: "ho_van",
    name: "Ban Văn Hổ",
    minDanger: 0.3,
    hp: 7600,
    atk: 450,
    speed: 180,
    radius: 16,
    aggro: 290,
    attackRange: 38,
    attackCd: 1100,
    exp: 7900,
    level: 19,
    color: 0xc98a2a,
    // Vằn đen vàng lẫn trong lau sậy, đánh để thử xem người ta có đáng sống không (Gồng lao; nguồn `can_xe`, `manh_phac`)
    behavior: "charger",
    windupMs: 750,
    element: "kim",
    art: { like: "ho", tint: 0xc98a2a },
  },
  {
    id: "ho_kim_cuong",
    name: "Kim Trảo Hổ",
    minDanger: 0.45,
    hp: 11000,
    atk: 465,
    speed: 150,
    radius: 18,
    aggro: 280,
    attackRange: 42,
    attackCd: 1500,
    exp: 9600,
    level: 20,
    color: 0xe0a020,
    // Móng vàng, tiếng gầm làm lá rụng ngược: cận chiến đòn nặng, không gồng (Đòn nặng; nguồn `manh_ho_phac_sat`)
    element: "kim",
    art: { like: "ho", tint: 0xe0a020 },
  },
  {
    id: "bach_van_manh_ho",
    name: "Bạch Văn Mãnh Hổ",
    minDanger: 0.6,
    hp: 12400,
    atk: 475,
    speed: 146,
    radius: 20,
    aggro: 290,
    attackRange: 44,
    attackCd: 1600,
    exp: 10200,
    level: 20,
    color: 0xf4f0e8,
    // Hổ trắng lớn như con trâu, vằn giữa trán tụ thành nét ngang: đòn nặng, máu dày
    element: "kim",
    art: { like: "ho", tint: 0xf4f0e8 },
  },
  {
    id: "ho_liet_vuong",
    name: "Liệt Hổ Tướng",
    minDanger: 0.65,
    hp: 10800,
    atk: 500,
    speed: 174,
    radius: 19,
    aggro: 320,
    attackRange: 42,
    attackCd: 1400,
    exp: 10800,
    level: 21,
    color: 0xb0401a,
    // Tinh anh của Liệt Hổ Hoang, trán một vết đao cũ, không gầm: gồng rồi lao (KHÔNG elite nhân đôi; nguồn `manh_phac`)
    behavior: "charger",
    windupMs: 850,
    element: "kim",
    art: { like: "ho", tint: 0xb0401a },
  },
  {
    id: "bach_ngach_ho",
    name: "Bạch Ngạch Hổ",
    minDanger: 0.7,
    hp: 13200,
    atk: 500,
    speed: 148,
    radius: 21,
    aggro: 300,
    attackRange: 46,
    attackCd: 1700,
    exp: 11200,
    level: 21,
    color: 0xcfc7b0,
    // Trán trắng vằn như chữ Vương, đi tới đâu côn trùng im tới đó: đòn nặng nhất trong bầy
    element: "kim",
    art: { like: "ho", tint: 0xcfc7b0 },
  },
  // ---- Viên tộc ở Linh Viên Sơn (mục 83 lát Viên-A1, #2420; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 11): sinh ở `linh_vien_son` từ lát Viên-B (#2465). ĐẶT Ở CUỐI MONSTERS như Hổ tộc.
  // Hình MƯỢN (`art`): vượn nhỏ mượn khung `lang`, vượn lớn mượn `ho`, + `tint`, KHÔNG vẽ mới. Cả bản đồ một bậc Hóa Thần (5), BỎ bậc nguồn `canh_gioi`; 6 loài thường + 1 tinh anh.
  // Vai: Gồng lao (vượn non), Bắn đạn (ném đá), Đòn nặng (thân đồng da sắt). Số đo bằng `huntRate` với Dã Lang cùng bậc (`yeu-toc-kinh-te.test.ts`). Hai trùm là lát Viên-A2.
  {
    id: "da_vien",
    name: "Dã Viên",
    minDanger: 0.1,
    hp: 6500,
    atk: 385,
    speed: 178,
    radius: 12,
    aggro: 270,
    attackRange: 34,
    attackCd: 1000,
    exp: 6500,
    level: 19,
    color: 0x8a6a4a,
    // Vượn hoang mới biết ném đá và giật đồ (Gồng lao)
    behavior: "charger",
    windupMs: 700,
    element: "tho",
    art: { like: "lang", tint: 0x8a6a4a },
  },
  {
    id: "vien_con",
    name: "Bạch Viên",
    minDanger: 0.2,
    hp: 6900,
    atk: 405,
    speed: 182,
    radius: 12,
    aggro: 280,
    attackRange: 34,
    attackCd: 1000,
    exp: 6900,
    level: 19,
    color: 0xe6e2d4,
    // Vượn trắng tay lần chuỗi quả rừng, nhại tiếng tụng kinh (Gồng lao)
    behavior: "charger",
    windupMs: 700,
    element: "moc",
    art: { like: "lang", tint: 0xe6e2d4 },
  },
  {
    id: "vien_linh",
    name: "Linh Viên",
    minDanger: 0.3,
    hp: 7200,
    atk: 500,
    speed: 176,
    radius: 13,
    aggro: 300,
    attackRange: 34,
    attackCd: 1100,
    exp: 7500,
    level: 19,
    color: 0x6a8a5a,
    // Nghe kinh ba mươi năm, học chiêu người ta nhanh hơn họ học nó (Bắn đạn)
    behavior: "ranged",
    boltSpeed: 300,
    boltRange: 320,
    element: "moc",
    art: { like: "lang", tint: 0x6a8a5a },
  },
  {
    id: "thong_ty_vien",
    name: "Thông Tý Viên",
    minDanger: 0.4,
    hp: 8000,
    atk: 540,
    speed: 172,
    radius: 14,
    aggro: 310,
    attackRange: 36,
    attackCd: 1150,
    exp: 8500,
    level: 20,
    color: 0xb08a3a,
    // Tay dài chạm đất, cổ đeo ấn đồng trộm từ chùa (Bắn đạn)
    behavior: "ranged",
    boltSpeed: 300,
    boltRange: 320,
    element: "kim",
    art: { like: "lang", tint: 0xb08a3a },
  },
  {
    id: "vien_tinh_anh",
    name: "Kim Cương Viên",
    minDanger: 0.5,
    hp: 11200,
    atk: 465,
    speed: 158,
    radius: 19,
    aggro: 310,
    attackRange: 42,
    attackCd: 1500,
    exp: 9900,
    level: 20,
    color: 0xb87333,
    // Thân đồng da sắt, lưng sẹo hương đốt (Đòn nặng tinh anh (KHÔNG elite nhân đôi))
    element: "kim",
    art: { like: "ho", tint: 0xb87333 },
  },
  {
    id: "thinh_kinh_bach_vien",
    name: "Thính Kinh Bạch Viên",
    minDanger: 0.6,
    hp: 9600,
    atk: 480,
    speed: 170,
    radius: 15,
    aggro: 320,
    attackRange: 36,
    attackCd: 1200,
    exp: 10500,
    level: 21,
    color: 0xf2efe4,
    // Ngồi trên mái chùa thuộc lòng kinh, bắt người đi ngang đọc tiếp (Bắn đạn)
    behavior: "ranged",
    boltSpeed: 300,
    boltRange: 320,
    element: "tho",
    art: { like: "ho", tint: 0xf2efe4 },
  },
  {
    id: "bach_mi_vien_ton",
    name: "Bạch Mi Viên Tôn",
    minDanger: 0.75,
    hp: 13500,
    atk: 475,
    speed: 150,
    radius: 21,
    aggro: 300,
    attackRange: 46,
    attackCd: 1700,
    exp: 11600,
    level: 21,
    color: 0xbfc4cc,
    // Lông mày bạc chấm vai, lấy móng chép kinh lên vách đá (Đòn nặng)
    element: "kim",
    art: { like: "ho", tint: 0xbfc4cc },
  },
  // ---- Hai trùm Viên tộc ở Linh Viên Sơn (mục 83 lát Viên-A2, #2443; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 11.3): kind trùm mượn hình `ho` + `tint` (KHÔNG vẽ), sinh ở `linh_vien_son` (#2486). ĐẶT Ở CUỐI MONSTERS.
  {
    id: "vien_lao_to",
    name: "Đại Thánh Viên",
    minDanger: 0.85,
    hp: 99500,
    atk: 190,
    speed: 130,
    radius: 22,
    aggro: 300,
    attackRange: 50,
    attackCd: 1500,
    exp: 104400,
    level: 22,
    color: 0x6a5038,
    boss: true,
    element: "moc",
    art: { like: "ho", tint: 0x6a5038 },
  },
  {
    id: "thinh_phap_vien_vuong",
    name: "Thính Pháp Viên Vương",
    minDanger: 0.92,
    hp: 221030,
    atk: 422,
    speed: 125,
    radius: 22,
    aggro: 300,
    attackRange: 50,
    attackCd: 1500,
    exp: 232000,
    level: 24,
    color: 0xc8c4bc,
    boss: true,
    element: "kim",
    art: { like: "ho", tint: 0xc8c4bc },
  },
  // ---- Trùm chương Hổ tộc ở Liệt Hổ Hoang (mục 83 lát Hổ-A2; `docs/QUAI_YEU_TOC_DE_XUAT.md` mục 10.3): mượn khung `ho` qua `art` (KHÔNG vẽ). Sinh một con ở Liệt Hổ Hoang (lát Hổ-C). Số neo Thiên Lang Vương. ----
  {
    id: "bach_sat_ho_vuong",
    name: "Bạch Sát Hổ Vương",
    minDanger: 0.9,
    hp: 295000,
    atk: 420,
    speed: 128,
    radius: 22,
    aggro: 320,
    attackRange: 58,
    attackCd: 1600,
    exp: 231000,
    level: 24,
    color: 0xf2f4f8,
    boss: true,
    element: "kim",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 130, mult: 1.8, cdMs: 7000 },
    // Lông trắng từ năm lên ba: bầy hổ bảo trong máu nó có một giọt Bạch Hổ huyết, chỗ nó nằm cỏ mọc sắc như lưỡi dao
    art: { like: "ho", tint: 0xf2f4f8 },
  },
  // U Hùng Vương (trùm, #2525): ĐẶT Ở CUỐI MONSTERS để mã thẻ T-nn của trùm cũ không xê dịch
  // ---- U HÙNG VƯƠNG (trùm Nguyên Anh, U Hùng Lĩnh; mục 83 lát Hùng-A2, #2290). `u_hung_linh` sinh 1 con (#2525). Mượn khung `ho` + tint nâu (A chốt mục 9.7): boss:true, radius 30, slam đập đất. Năm cơ chế (Hám Sơn Trọng Chưởng = charge + đập đất, Thiết Bì Hộ Thể = buff, Yêu Huyết Tái Sinh = heal cắt được #1606, Gọi con = summon `hung_non` (Hắc Hùng), Cuồng nộ 25%) đều là DỮ LIỆU trong BossDef (server/src/systems/boss.ts), KHÔNG đổi logic combat. ----
  {
    id: "u_hung_vuong",
    name: "U Hùng Vương",
    minDanger: 0.9,
    hp: 156000,
    atk: 200,
    speed: 100,
    radius: 30,
    aggro: 320,
    attackRange: 60,
    attackCd: 1600,
    exp: 45000,
    level: 22,
    color: 0x3a2a1a,
    boss: true,
    element: "tho",
    behavior: "charger",
    windupMs: 900,
    // Mượn khung quadruped `ho` + tint nâu đậm (A chốt mục 9.7): KHÔNG vẽ mới, "gấu to lì" nằm ở radius 30 + thanh máu + vết thệ ấn trong lời kể
    art: { like: "ho", tint: 0x7a5638 },
    // Hám Sơn Trọng Chưởng một phần: vừa lao vừa ĐẬP ĐẤT vòng lớn (gồng 1,2 s, vòng 150 px, x1,85 công, 7 s một lần) — "to lớn lì lợm" nằm ở radius + thanh máu + vết thệ ấn trong lời kể (tranh cỡ `ho`)
    slam: { windupMs: 1200, radius: 150, mult: 1.85, cdMs: 7000 },
  },
  // ---- Năm trùm Hàn Giao Lĩnh (mục 121, #3478 PR 2; `docs/QUAI_HAN_GIAO_LINH_DE_XUAT.md` mục 4). CHƯA SINH (`MONSTER_CAP` 0, bản đồ `han_giao_linh` chưa đăng ký): hình trùm M vẽ (#3438), atlas bí danh mượn khung có sẵn (gen-assets.mjs:13805-13809). Bộ chiêu nhiều đòn (BOSSES + bossViolations) là PR 3 chờ hình CT tick; khi BOSS_MOVES tắt / chưa có BossDef, trùm chạy như quái thường (gồng rồi lao, có slam).
  // Mỗi trùm = bậc Trùm (chương) của KHUNG realm 6 (`docs/KHUNG_HOA_THAN.md` mục 4.1): máu 394.242 / công 732 / tu vi 1.382.400 / cấp 27 (số khởi đầu; tinh chỉnh khi viết BOSSES). `minDanger` 0,9 (trùm chương). Element theo mục 4 (hệ chính). radius 30-34 theo mẫu Trùm + cỡ khung mượn; aggro 320; slam đập đất vòng lớn như Giao Hoàng. ĐẶT Ở CUỐI MONSTERS để KHÔNG đẩy thứ tự T-nn của trùm cũ.
  {
    // HG-01 Ngư Nhân Thống Lĩnh (Bãi Neo Đắm): thủ lĩnh Ngư Nhân, thủy+kim, gọi Ngư Nhân Liệp Thủ. Mượn khung Yêu Vương. Động tác M: Cắm Neo Dậy Sóng.
    id: "ngu_nhan_thong_linh",
    name: "Ngư Nhân Thống Lĩnh",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x2a8fa0,
    boss: true,
    element: "thuy",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 150, mult: 1.8, cdMs: 7000 },
  },
  {
    // HG-02 Trấn Uyên Giao (Đàn tế giữa hồ): giao tinh anh, băng+thủy, báo trước dài (Giao Long Ngâm choáng hoi5). Mượn khung Hắc Giao. Động tác M: Nhất Vấn Thành Băng.
    id: "tran_uyen_giao",
    name: "Trấn Uyên Giao",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x7fd8f0,
    boss: true,
    element: "bang",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 150, mult: 1.8, cdMs: 7000 },
  },
  {
    // HG-03 Hải Ca Ngư Cơ (Đầm Sen Lạnh): Ngư Nhân thường, thủy+băng, Hải Ca Mê Hồn mê (hoi4). Mượn khung Yêu Vương. Động tác M: Hải Ca Mê Hồn (= chiêu hai_ca_me_hon).
    id: "hai_ca_ngu_co",
    name: "Hải Ca Ngư Cơ",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 30,
    aggro: 320,
    attackRange: 60,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x40c0a0,
    boss: true,
    element: "thuy",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 150, mult: 1.8, cdMs: 7000 },
  },
  {
    // HG-04 Phúc Hải Giao (Cao nguyên Gọi Triều): VUA Giao tộc (trùm thu_bao canh hồ băng sâu), thủy+băng, "vảy tổ tiên rồng" phòng thủ. Mượn khung Hắc Giao. Động tác M: Băng Lân Phong Hải.
    id: "phuc_hai_giao",
    name: "Phúc Hải Giao",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 34,
    aggro: 320,
    attackRange: 64,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x1a4a8f,
    boss: true,
    element: "thuy",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 160, mult: 1.8, cdMs: 7000 },
  },
  {
    // HG-05 Giao Thủ Mộ (Mộ Rồng, tên A chốt — gốc Tiên Giới, VKTT KHÔNG có): giao canh mộ, băng+thủy. Mượn khung Thiên Hàn Vương. Động tác M: Long Cốt Hộ Mộ.
    id: "giao_thu_mo",
    name: "Giao Thủ Mộ",
    minDanger: 0.9,
    hp: 394242,
    atk: 732,
    speed: 115,
    radius: 32,
    aggro: 320,
    attackRange: 62,
    attackCd: 1600,
    exp: 1382400,
    level: 27,
    color: 0x6a7f9a,
    boss: true,
    element: "bang",
    behavior: "charger",
    windupMs: 900,
    slam: { windupMs: 1200, radius: 150, mult: 1.8, cdMs: 7000 },
  },
];

/** Người chơi cao hơn quái quá số bậc này thì tu vi bắt đầu giảm */
export const KILL_EXP_FREE_GAP = 4;

/**
 * Tu vi khi hạ quái (cả con; nhiều người đánh thì chia theo sát thương).
 * Cao hơn quái quá KILL_EXP_FREE_GAP bậc thì mỗi bậc giảm 15%, thấp nhất còn 25%,
 * để người chơi chuyển sang quái mạnh hơn thay vì cày quái yếu.
 */
export function killExp(m: MonsterKind, realm: number, tier: number): number {
  const gap = stepOf(realm, tier) - m.level - KILL_EXP_FREE_GAP;
  const mult = gap > 0 ? Math.max(0.25, 1 - 0.15 * gap) : 1;
  return Math.max(1, Math.round(m.exp * mult));
}

export const MONSTER_BY_ID: Record<string, MonsterKind> = Object.fromEntries(
  MONSTERS.map((m) => [m.id, m]),
);

/** Số quái tối đa mỗi loại trên bản đồ */
export const MONSTER_CAP: Record<string, number> = {
  tho: 40,
  lang: 30,
  ho: 16,
  mang: 2,
  // Thanh Xà: trùm CẦM ĐƯỜNG Lạc Hà (CD5 #1065), KHÔNG sinh ngoài hoang — chỉ kẻ cầm đầu bầy chặn đường `lac_ha`
  thanh_xa: 0,
  yeu_vuong: 0, // trùm bí cảnh: không sinh ở bản đồ thường
  // Quái con do trùm triệu hồi (#887): KHÔNG sinh tự nhiên ở bản đồ nào; chỉ `summonAdds` dựng
  ran_con: 0,
  phan_than_yeu_vuong: 0,
  // Quái Kim Đan: không sinh ở bản đồ mặc định; Âm Sương Trạch khai báo số lượng riêng (`MapDef.monsterCap`, #404)
  suong_ho: 0,
  thach_quy: 0,
  doc_thiem: 0,
  hac_giao: 0,
  // Quái Nguyên Anh (M7.5b): không sinh ở bản đồ mặc định; Hàn Vân Lĩnh khai báo số lượng riêng (`MapDef.monsterCap`)
  han_lang: 0,
  phong_nha: 0,
  cot_tuong: 0,
  doc_tuoc: 0,
  thien_han_vuong: 0,
  // Quái Hóa Thần của Lang Hoang (D1 #1466 lát A1): 0 ở bản đồ mặc định; SINH ở `lang_hoang` (`monsterCap` của `MapDef` trong `map.ts`)
  da_lang: 0,
  hac_phong_lang: 0,
  huyet_nguyet_lang: 0,
  xich_diem_lang: 0,
  thuong_nguyet_lang: 0,
  ngan_nguyet_lang: 0,
  lang_vuong: 0,
  thien_lang_vuong: 0,
  // Quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): 0 ở bản đồ mặc định; SINH ở `uy_van` (`monsterCap` của `MapDef` trong `map.ts`)
  luyen_huyet_de_tu: 0,
  nga_quy: 0,
  cuong_thi: 0,
  huyet_mi: 0,
  huyet_anh: 0,
  huyet_sat_chan_truyen: 0,
  huyet_hai_lao_ma: 0,
  huyet_ma_ho_phap: 0,
  // Quái Luyện Hư của Triều Khư (#1663 lát 7-A1): 0 ở bản đồ mặc định; SINH ở `trieu_khu` (`monsterCap` của `MapDef` trong `map.ts`)
  han_giao_au: 0,
  nich_hon: 0,
  hai_u_linh: 0,
  thuy_thi: 0,
  huyen_bang_giao: 0,
  han_giao_ho_ve: 0,
  // Năm quái thường Hàn Giao Lĩnh (#3478 PR 1): chưa sinh ở đâu (lát đăng ký bản đồ `han_giao_linh` khai `monsterCap`)
  boi_son_quy: 0,
  han_son_quy: 0,
  liet_khong_ung: 0,
  tran_mon_thach_tuong: 0,
  co_an_linh: 0,
  // Ba trùm Giao của Triều Khư (#1663 lát 7-A2): 0 ở bản đồ mặc định; SINH ở `trieu_khu` (`monsterCap` = 1 mỗi trùm trong `map.ts`)
  tram_uyen_lao_giao: 0,
  long_huyet_giao_vuong: 0,
  giao_hoang: 0,
  // Năm trùm Hàn Giao Lĩnh (#3478 PR 2): CHƯA sinh ở đâu (lát đăng ký bản đồ `han_giao_linh` khai `monsterCap`); số 0 giữ cho `DEFAULT_MAP.monsterCap === MONSTER_CAP` và mọi quái có cap tra được
  ngu_nhan_thong_linh: 0,
  tran_uyen_giao: 0,
  hai_ca_ngu_co: 0,
  phuc_hai_giao: 0,
  giao_thu_mo: 0,
  // Quái + trùm Hạt tộc của U Hồn Điện (#1663 lát 8-A): 0 ở bản đồ mặc định; SINH ở `u_hon_dien` (`monsterCap` của `MapDef` trong `map.ts`)
  sa_hat: 0,
  me_hat_ve: 0,
  thiet_giap_hat: 0,
  huyet_vi_hat: 0,
  cuu_tiet_hat: 0,
  thien_doc_hat: 0,
  tu_sa_hat_vuong: 0,
  hat_hoang_thu_lang: 0,
  // Năm quái thường Mê Hạt Hoang (#3746 lát A): mặc định 0, chỉ sinh ở `me_hat_hoang` (A đăng ký bản đồ khai `monsterCap`). Năm TRÙM (song_vi_cot_hat, luu_sa_nghi_su, thoi_nhat_giap_trung, doc_hoa_tien_chuong, me_hat_te_tu) thêm ở lát trùm, khi dựng base stats trong `MONSTERS` (trùm phải có trong `MONSTER_BY_ID` thì `checkMonsterCap` mới qua)
  doc_giac_trung: 0,
  sa_giac_xa: 0,
  quy_dien_chu: 0,
  xuong_rong_tinh: 0,
  hu_cot_thuu: 0,
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): mặc định 0, chỉ sinh ở bản đồ `kiem_trach` (`monsterCap` khai ở lát 9-D)
  am_binh: 0,
  co_chien_khoi_binh: 0,
  kiem_linh: 0,
  thiet_giap_am_binh: 0,
  am_tuong: 0,
  co_chien_khoi_loi: 0,
  // Bốn trùm Kiếm Trạch (#1703 lát 9-A2): mặc định 0, chỉ sinh ở bản đồ `kiem_trach` (`monsterCap` = 1 mỗi trùm, lát 9-D)
  co_chien_khoi_tuong: 0,
  doan_thien_chien_hon: 0,
  van_kiem_oan_hon: 0,
  ngu_to_tan_tran: 0,
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): 0 ở bản đồ mặc định; SINH ở `thien_mon_ha` (`monsterCap` của `MapDef` trong `map.ts`)
  tan_anh_am_binh: 0,
  tan_anh_giao: 0,
  tan_anh_lang: 0,
  hao_quang_linh: 0,
  xich_anh_thu: 0,
  tan_anh_hat: 0,
  // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2): mặc định 0, chỉ sinh ở bản đồ `thien_mon_ha` (`monsterCap` = 1 mỗi trùm, lát 10-D)
  tan_bang_lao_to: 0,
  ho_hoang_tan_hon: 0,
  tan_hon_yeu_hoang: 0,
  // Hồ tộc ở Hồ Lâm Hải (#2038 lát Hồ-A): 0 ở bản đồ mặc định (Lạc Hà không có); SINH ở `ho_lam_hai` (`monsterCap` của `MapDef` trong `map.ts`)
  ngan_ho: 0,
  nhi_vi_linh_ho: 0,
  hong_diep_ho: 0,
  huyen_ho: 0,
  ngu_vi_yeu_ho: 0,
  cuu_vi_thien_ho: 0,
  ngoc_dien_ho_co: 0,
  van_tuong_ho_vuong: 0,
  // Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A): 0 ở bản đồ mặc định (Lạc Hà / Hồ Lâm Hải không có); SINH ở `ma_xa_hoang` (`monsterCap` của `MapDef` trong `map.ts`)
  thanh_lan_mang: 0,
  xa_tram: 0,
  thanh_lan_xa: 0,
  bich_lan_xa: 0,
  xa_ma_mang: 0,
  kim_lan_mang: 0,
  // Hai trùm Xà (#2104 lát Xà-A2): 0 ở bản đồ mặc định; SINH ở `ma_xa_hoang` (`monsterCap` = 1 mỗi trùm trong `map.ts`)
  huyen_lan_xa_quan: 0,
  bach_mieu_xa_vuong: 0,
  // Hùng tộc ở U Hùng Lĩnh (#2290 lát Hùng-A1): sinh theo `monsterCap` của `u_hung_linh` (#2508), giữ 0 ở bản đồ mặc định
  hung_au: 0,
  hung_non: 0,
  thiet_bi_hung: 0,
  ban_son_hung: 0,
  kim_boi_hung: 0,
  thai_nhac_hung: 0,
  hung_u_lanh: 0,
  // Hổ tộc ở Liệt Hổ Hoang (#2419 lát Hổ-A1): 0 ở bản đồ mặc định; SINH ở `liet_ho_hoang` (`monsterCap` của `MapDef` trong `map.ts`)
  ho_au: 0,
  bach_van_thieu_ho: 0,
  ho_van: 0,
  ho_kim_cuong: 0,
  bach_van_manh_ho: 0,
  ho_liet_vuong: 0,
  bach_ngach_ho: 0,
  // Viên tộc ở Linh Viên Sơn (#2420 lát Viên-A1): 0 ở bản đồ mặc định; SINH ở `linh_vien_son` (`monsterCap` của `MapDef` trong `map.ts`)
  da_vien: 0,
  vien_con: 0,
  vien_linh: 0,
  thong_ty_vien: 0,
  vien_tinh_anh: 0,
  thinh_kinh_bach_vien: 0,
  bach_mi_vien_ton: 0,
  // Hai trùm Viên (#2443 lát Viên-A2): 0 ở Lạc Hà; `linh_vien_son` sinh mỗi trùm 1 (#2486)
  vien_lao_to: 0,
  thinh_phap_vien_vuong: 0,
  // Trùm Hổ: mặc định 0, chỉ sinh ở bản đồ `liet_ho_hoang` (`monsterCap` = 1, lát Hổ-C)
  bach_sat_ho_vuong: 0,
  // U Hùng Vương (trùm, #2525): 0 ở Lạc Hà; `u_hung_linh` sinh 1
  u_hung_vuong: 0,
};
/**
 * Loài quái CHỈ do trùm triệu hồi (#887): không sinh ngoài hoang, `exp` 0, không bảng rơi đồ / Linh thạch (`DROP_TABLES` / `COIN_DROPS` KHÔNG có mục), không nhiệm vụ / kiếp
 * (server chặn ở `killMonster` qua `MonsterCtrl.addOf`). Test dữ liệu (`boss-adds.test.ts`) giữ quy ước; hai test "mọi quái có bảng rơi" miễn cho các loài này.
 */
export const SUMMON_ONLY_KINDS: readonly string[] = ["ran_con", "phan_than_yeu_vuong"];
export const MONSTER_RESPAWN_MS = 10000;

/**
 * Quái sinh ra ngoài hoang ở bản đồ mặc định (`MONSTER_CAP` > 0). Trùm bí cảnh (`yeu_vuong`) không nằm đây: mô hình cân
 * bằng săn quái ngoài hoang (`server/src/balance`) dùng danh sách này để không tính nó như một bãi săn.
 */
export const WILD_MONSTERS: MonsterKind[] = MONSTERS.filter((m) => (MONSTER_CAP[m.id] ?? 0) > 0);

// ---------- Tin nhắn client -> server ----------
export interface InputMsg {
  seq: number;
  dx: number;
  dy: number;
} // dx,dy: hướng đã chuẩn hóa (-1..1)
export interface AttackMsg {
  angle: number;
}
export interface SkillMsg {
  id: "sword";
  angle: number;
}
export interface MeditateMsg {
  on: boolean;
}
export interface ChatMsg {
  text: string;
}

// ---------- Tin nhắn server -> client ----------
export type FxMsg =
  | { kind: "slash"; by: string; x: number; y: number; angle: number }
  | { kind: "sword"; by: string; x: number; y: number; angle: number; range: number }
  | { kind: "mslash"; by: string; x: number; y: number; angle: number }
  | { kind: "levelup"; by: string; x: number; y: number; major: boolean }
  | { kind: "breakfail"; by: string; x: number; y: number }
  /** Người chơi dùng chiêu `skill` (id `SkillDef`, client tra `fx` + hệ để vẽ) tại (x, y) theo hướng `angle`; `range` là tầm thật server tính (px) */
  | {
      kind: "cast";
      by: string;
      skill: string;
      x: number;
      y: number;
      angle: number;
      range: number;
      /**
       * Tầng chiêu của người dùng, 1..`SKILL_TIER_MAX` (`docs/THANG_HAO_NHOANG.md` mục 3, #2887): chỉ để client vẽ hào nhoáng hơn, KHÔNG đổi tầm / sát thương.
       * TUỲ CHỌN (không tăng `PROTOCOL_VERSION`): client coi thiếu / hỏng là 1 và kẹp vào khoảng; client cũ bỏ qua trường lạ.
       */
      lv?: number;
    }
  /** Báo trước đòn của quái (telegraph): vùng `circle` (bán kính `r`), `cone` (`r`, `angle`, `arc`) hoặc `line` (`r` dài, `w` rộng, `angle`) tồn tại `ms`, rồi mới đáp đòn */
  | {
      kind: "warn";
      shape: "circle" | "cone" | "line";
      x: number;
      y: number;
      r: number;
      angle?: number;
      arc?: number;
      /** Bề rộng vùng báo (px), CHỈ dùng với `line`: bằng đúng bề rộng server tính khi đáp đòn */
      w?: number;
      /**
       * Bán kính TRONG (px), CHỈ dùng với `circle` (M42 trùm, vành khuyên): vùng nguy hiểm là `[r0, r]`, giữa `r0` là chỗ an toàn. Thiếu = hình tròn đặc.
       * Client cũ không biết trường này vẽ cả hình tròn đặc: thận trọng hơn, không nguy hiểm.
       */
      r0?: number;
      ms: number;
    }
  /**
   * Trùm (mục 42) bắt đầu vận chiêu `ability` (id trong `BossDef.abilities`): thanh máu trùm hiện tên chiêu trong `ms`. (x, y) = chỗ trùm đứng (để `sendNear` chỉ gửi cho người ở gần). Client cũ bỏ qua `fx` lạ.
   * `angle` (rad, đã lượng tử như `Monster.angle`): hướng đòn khoá lúc bắt đầu vận, để xoay hình chiêu (#2987). Máy chủ cũ không gửi: client coi là 0; client cũ bỏ qua trường lạ.
   */
  | {
      kind: "bossCast";
      by: string;
      x: number;
      y: number;
      ability: string;
      ms: number;
      angle?: number;
    }
  /** Trùm chuyển sang giai đoạn `phase` (chỉ số trong `BossDef.phases`): tiếng gầm, hiệu ứng, cập nhật thanh máu. */
  | { kind: "bossPhase"; by: string; x: number; y: number; phase: number }
  /** Trùm bí cảnh vào cuồng nộ (đánh quá lâu). */
  | { kind: "bossEnrage"; by: string; x: number; y: number }
  /**
   * Trùm (mục 42) dựng GIÁP (chiêu `buff` hoặc hành động vào giai đoạn): trong `ms` (ms) mọi sát thương trùm nhận được nhân `mult` (0 < `mult` <= 1, ví dụ 0,5 = chịu nửa sát thương).
   * Gửi MỘT lần lúc dựng (không gửi lại mỗi tick); dựng lại lúc đang có giáp thì `fx` mới thay thế `fx` cũ. Client tự đếm `ms` để tắt vầng giáp; trùm chết / reset thì thực thể
   * biến mất nên không cần tin "hết giáp". (x, y) = chỗ trùm đứng (để `sendNear` chỉ gửi cho người ở gần). Client cũ bỏ qua `fx` lạ.
   */
  | { kind: "bossArmor"; by: string; x: number; y: number; ms: number; mult: number }
  /**
   * Trùm triệu hồi `n` quái con (>= 1, đã trừ phần vượt `BossDef.maxAdds` và chỗ không dựng được): gửi MỘT lần mỗi lần gọi, chỉ khi có ít nhất một con thật sự xuất hiện.
   * (x, y) = chỗ trùm đứng; quái con tự hiện qua state như mọi quái, `fx` chỉ để vẽ hiệu ứng gọi hồn / tiếng. Client cũ bỏ qua `fx` lạ.
   */
  | { kind: "bossSummon"; by: string; x: number; y: number; n: number }
  /**
   * Kết quả chiêu HỒI MÁU của trùm (hình `heal`, #1606): `state` = `"done"` (vận công xong, trùm hồi `amount` khí huyết, >= 1) hoặc `"cut"` (đội dồn đủ sát thương trong lúc trùm vận công nên chiêu
   * bị CẮT, `amount` = 0). Gửi MỘT lần lúc đáp (lúc BẮT ĐẦU vận công đã có `bossCast` mang `ability` + `ms`, client tra hình `heal` của chiêu ở `BOSS_BY_KIND` để vẽ vòng vận công). (x, y) = chỗ trùm
   * đứng (để `sendNear` chỉ gửi cho người ở gần). Client cũ bỏ qua `fx` lạ (nhưng không vẽ vòng vận công: tăng `PROTOCOL_VERSION` khi dữ liệu thật dùng `heal`).
   */
  | { kind: "bossHeal"; by: string; x: number; y: number; state: "done" | "cut"; amount: number }
  /** Đạn tầm xa bắn ra lúc này: bay thẳng từ (x, y) theo `angle` với `speed` (px/giây) tối đa `range` px; client tự vẽ, server tự kiểm trúng */
  | {
      kind: "bolt";
      /** Id thực thể quái bắn (như `by` của `mslash`): client tra loài để vẽ đạn riêng. TUỲ CHỌN; thiếu, hoặc quái không còn trong vùng nhìn, thì vẽ theo `element` */
      by?: string;
      x: number;
      y: number;
      angle: number;
      speed: number;
      range: number;
      element?: Element;
    }
  /**
   * ĐẠN của người chơi, theo TỪNG ĐOẠN (mục 51, CT1b): bay thẳng từ (x, y) theo `angle` với `speed` (px/giây) trong `ms` (thời gian tới chỗ dừng do MÁY CHỦ tính: ô chặn, trúng,
   * hết tầm). Mỗi lần nảy / xuyên đổi hướng máy chủ gửi `pbolt` MỚI từ điểm đó (client KHÔNG tự mô phỏng nảy). `skill` = id `SkillDef` (tra `fx` + hệ để vẽ). Phần trúng đã có `dmg`.
   */
  | {
      kind: "pbolt";
      by: string;
      skill: string;
      x: number;
      y: number;
      angle: number;
      speed: number;
      ms: number;
    }
  /** SÉT LAN: đường nảy theo thứ tự, `pts` = toạ độ phẳng [x0, y0, x1, y1, ...] (2 tới `CHAIN_FX_POINTS_MAX` điểm nguyên, điểm đầu là người dùng); (x, y) = chỗ người dùng đứng (để `sendNear` chỉ gửi cho người ở gần). Client vẽ tia nối tiếp; phần trúng có `dmg`. */
  | { kind: "chain"; by: string; skill: string; x: number; y: number; pts: number[] }
  /**
   * VẬT THỂ BỀN (`zone` / `trap` / `totem` / `aura`) vừa dựng: `id` (số nguyên tăng dần THEO PHÒNG) để `fxEnd` gỡ đúng cái; (x, y) tâm, `r` bán kính, `ms` thời gian tồn tại tối đa. `zone` / `trap` /
   * `totem` ĐỨNG YÊN ở (x, y); `aura` BÁM THEO người dùng `by` (client vẽ theo vị trí của thực thể `by`, (x, y) chỉ là chỗ lúc dựng). Gửi MỘT lần (`sendNear`); người đi VÀO vùng nhìn sau lúc dựng KHÔNG thấy nó (sát thương vẫn tính), nối lại mạng thì hình mất: chấp nhận vì vật thể ngắn.
   */
  | {
      kind: "zone" | "trap" | "totem" | "aura";
      by: string;
      skill: string;
      id: number;
      x: number;
      y: number;
      r: number;
      ms: number;
    }
  /** Vật thể bền `id` kết thúc SỚM hơn `ms`: `pop` (bẫy nổ) hoặc `gone` (chủ chết / rời / qua cổng, bị thay, vùng cũ nhất bị đẩy). (x, y) = chỗ vật thể đứng (để `sendNear` chỉ gửi cho người ở gần). */
  | { kind: "fxEnd"; id: number; x: number; y: number; why: "pop" | "gone" };
// CHIÊU VẬN (`SkillDef.windupMs`, mục 51): trạng thái `windup` chỉ nằm trong danh sách RIÊNG của người vận (`StatusMsg` gửi chủ), người đứng cạnh KHÔNG nhận nó. Người khác biết ai đang vận nhờ tin
// `fx` `cast` máy chủ gửi lúc BẮT ĐẦU vận (client tra `windupMs` từ `skill` để vẽ vòng tụ khí trong chừng đó); hiệu ứng của hình (`pbolt` / `chain` / `zone`...) gửi lúc ĐÁP, sau `windupMs`.
// Vận bị ngắt (choáng, chết, hồn lìa xác, qua cổng) thì máy chủ KHÔNG gửi thêm tin nào: client tự tắt vòng tụ khí khi thấy người vận choáng / chết hoặc quá `windupMs` (hở tối đa `WINDUP_MAX_MS`).
/** Số điểm tối đa của `FxMsg` `chain` (người dùng + `SKILL_LIMITS.chainBouncesMax` lần nảy + 1 mục tiêu đầu). */
export const CHAIN_FX_POINTS_MAX = 6;
export interface DmgMsg {
  target: string;
  amount: number;
  x: number;
  y: number;
  crit?: boolean;
  toPlayer?: boolean;
  /**
   * Đòn này ĂN COMBO (mục 51, CT1b: chiêu có `combo` gỡ DẤU `mark_<hệ>` trên mục tiêu và nhân sát thương): client vẽ vụ nổ dấu theo hệ ngay chỗ trúng (x, y). TUỲ CHỌN: client cũ bỏ qua
   * trường lạ nên chỉ thấy con số to hơn (review B ở #1084). Máy chủ chỉ đặt `true` khi thật sự gỡ dấu.
   */
  combo?: boolean;
}
export interface ChatOut {
  from: string;
  text: string;
  sys?: boolean;
  /**
   * Kênh chat đội (lệnh `/p <nội dung>`) hoặc chat tông môn (lệnh `/s <nội dung>`, M3 bước 6): chỉ gửi cho thành viên,
   * kể cả thành viên ở bản đồ khác; bỏ trống là chat chung **cả server** (mọi bản đồ / phòng, đi qua kênh chung giữa các phòng, M3 bước 1)
   */
  channel?: "party" | "sect";
  /**
   * Danh hiệu của người nói (M9, `docs/PHAN_CONG_M9.md`): ID NGẮN (`TITLE_ID_RE`, cùng `Player.title`), client tra `TITLES` ra chữ; thiếu / rỗng = không đeo danh hiệu.
   * Máy chủ điền từ `Player.title` LÚC GỬI (không bao giờ tin client). Tin hệ thống (`sys`) và chat không có người nói thì bỏ trống. Client KHÔNG hiện id lạ ra màn hình
   * (máy chủ mới hơn client). Chỉ hiện khi cờ `?social=1` bật (đến khi M9 phát hành).
   */
  titleId?: string;
}
/** Tin RIÊNG `recovery`: còn bao lâu (ms) nữa khí huyết / linh lực mới hồi vì vừa giao chiến (mục 130); 0 = không còn bị chặn. */
export interface RecoveryMsg {
  waitMs: number;
}
export interface ToastMsg {
  text: string;
  tone?: "good" | "bad" | "info";
}

/**
 * Tuỳ chọn khi vào phòng. Chế độ cũ (`AUTH_MODE=legacy`, mặc định cho dev / test / bot): `name` + `secret`. Chế độ tài khoản
 * (`AUTH_MODE=account`, bắt buộc khi chạy thật): chỉ `token` phiên (xem `shared/src/account.ts`); server bỏ qua trường không dùng.
 * `v`: phiên bản giao thức của client (`PROTOCOL_VERSION`, `shared/src/protocol.ts`); thiếu = client cũ (0). Server từ chối client
 * quá cũ bằng `JOIN_CLIENT_OUTDATED` TRƯỚC khi xác thực.
 */
export interface JoinOptions {
  name?: string;
  secret?: string;
  token?: string;
  v?: number;
  /**
   * Nhịp gửi tin của client ở tiền cảnh (ms, `NET_BEAT_MS` ở `net-guard.ts`). Có khai (trong khoảng hợp lệ) thì máy chủ áp luật "im lặng quá
   * `NET_SILENCE_GHOST_MS` thì thành hồn lìa xác" cho người này; không khai (client cũ) thì giữ hành vi cũ.
   */
  beatMs?: number;
  /**
   * Giới tính nhân vật (`shared/src/appearance.ts`, docs/THIET_KE_GIOI_TINH_NHAN_VAT.md): CHỈ có tác dụng khi máy chủ TẠO hồ sơ mới
   * (lần vào đầu tiên của đạo hiệu); nhân vật đã có hồ sơ thì bỏ qua (không ai đổi dáng bằng cách gửi lại). Giá trị lạ / thiếu = nam.
   */
  gender?: Gender;
  /**
   * Ngoại hình ban đầu (mục 81, `shared/src/look.ts`, docs/THIET_KE_NGOAI_HINH.md mục 5.2): chuỗi `encodeLook`. Như `gender`: CHỈ có tác dụng khi máy chủ TẠO hồ sơ mới,
   * và chỉ với mục khởi đầu (`sanitizeLook` chế độ `create`); hồ sơ có sẵn bỏ qua. Thiếu / rác = bộ mặc định của nhân vật tạo mới.
   */
  look?: string;
}
