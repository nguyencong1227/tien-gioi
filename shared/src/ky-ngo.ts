// Kỳ ngộ dọc đường (QUYET_DINH_M3 mục 121 B1; `docs/THIET_KE_DOT_5.md`): khung chung cho sự kiện có lời kể và lựa chọn,
// đoạt xá (`doat-xa.ts`) là một loại. Luật cứng nằm ở CẤU TRÚC kiểu: kết cục không có trường nào làm mất kiếp, tụt cảnh
// giới hay lấy đồ. Dữ liệu chỉ khai báo; máy chủ quyết định mọi kết quả, client chỉ gửi mã lựa chọn.
import { MONSTER_BY_ID } from "./game";
import { ITEM_BY_ID } from "./items";

export type ChiSoThucHai = "thanThuc" | "daoTam";
/** Nơi sự kiện có thể tìm tới: ngoài trấn hoặc trong trấn. */
export type NoiKyNgo = "duong" | "tran";

/** Trần của một kết cục: dữ liệu vượt trần bị `kyNgoViolations` từ chối. */
export const KY_NGO_TU_VI_PCT_MAX = 2;
export const KY_NGO_STAT_MAX = 5;
export const KY_NGO_WEAKEN_MS_MAX = 10 * 60_000;
/** Linh thạch của một kết cục; trần ngày theo người chơi do máy chủ áp. Số đề xuất, chờ mô phỏng. */
export const KY_NGO_COIN_MAX = 20;
export const KY_NGO_COIN_DAY_CAP = 100;
export const KY_NGO_TEXT_MAX = 400;
export const KY_NGO_CHOICES_MAX = 4;

export interface KetCucKyNgo {
  /** Câu báo cho người chơi. */
  log: string;
  /** Tu vi, tính theo phần trăm thanh bậc hiện tại. */
  tuViPct?: number;
  itemId?: string;
  /** Linh thạch nhận thêm (nguyên, không âm): không kết cục nào lấy tiền của người chơi. */
  coin?: number;
  /** Cộng chỉ số thức hải (máy chủ còn áp trần ngày). */
  stat?: Partial<Record<ChiSoThucHai, number>>;
  /** Suy yếu có hạn (ms). */
  weakenMs?: number;
  /** Mở bước kế của chuỗi. */
  setFlag?: string;
}

export interface LuaChonKyNgo {
  id: string;
  label: string;
  /** Chỉ hiện khi đủ chỉ số; mỗi sự kiện phải còn ít nhất một lựa chọn không điều kiện. */
  requires?: { stat: ChiSoThucHai; min: number };
  /** Có `fight` thì đánh thật với tàn hồn: thắng -> `ok`, thua -> `fail`. Không gieo xúc xắc. */
  fight?: { monsterId: string };
  ok: KetCucKyNgo;
  /** Bắt buộc khi có `fight`. */
  fail?: KetCucKyNgo;
}

export interface SuKienKyNgo {
  id: string;
  title: string;
  noi: NoiKyNgo;
  /** Chỉ số cảnh giới trong `REALMS`, tính cả hai đầu. */
  minRealm: number;
  maxRealm: number;
  weight: number;
  /** Thời gian chơi tối thiểu trước khi sự kiện này tìm tới lần nữa. */
  cooldownPlayMs: number;
  oncePerLife?: boolean;
  requiresFlag?: string;
  /** DX-3: dấu hiệu báo trước, luôn hiện cho mọi người. */
  signs?: string[];
  /** Thần thức đủ cao thì thấy thêm một gợi ý. */
  hint?: { minThanThuc: number; text: string };
  text: string;
  choices: LuaChonKyNgo[];
}

const CJK = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const own = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
const inRange = (v: number, max: number): boolean => Number.isFinite(v) && v >= 0 && v <= max;

/** Lỗi của bảng sự kiện (rỗng = hợp lệ). */
export function kyNgoViolations(list: readonly SuKienKyNgo[]): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const flags = new Set(
    list.flatMap((e) => e.choices.flatMap((c) => [c.ok.setFlag, c.fail?.setFlag])),
  );
  for (const e of list) {
    const bad = (m: string) => out.push(`${e.id}: ${m}`);
    const text = (t: string, what: string) => {
      if (!t.trim() || t.length > KY_NGO_TEXT_MAX || CJK.test(t)) bad(`chữ không hợp lệ (${what})`);
    };
    const ketCuc = (k: KetCucKyNgo, what: string) => {
      text(k.log, `${what}.log`);
      if (k.tuViPct !== undefined && !inRange(k.tuViPct, KY_NGO_TU_VI_PCT_MAX)) bad("tuViPct");
      if (k.coin !== undefined && !(Number.isInteger(k.coin) && inRange(k.coin, KY_NGO_COIN_MAX)))
        bad("coin");
      if (k.itemId !== undefined && !own(ITEM_BY_ID, k.itemId)) bad(`vật phẩm lạ ${k.itemId}`);
      if (Object.values(k.stat ?? {}).some((v) => !inRange(v, KY_NGO_STAT_MAX))) bad("stat");
      if (k.weakenMs !== undefined && !inRange(k.weakenMs, KY_NGO_WEAKEN_MS_MAX)) bad("weakenMs");
    };
    if (ids.has(e.id)) bad("trùng id");
    ids.add(e.id);
    if (!(e.minRealm >= 0 && e.minRealm <= e.maxRealm)) bad("dải cảnh giới");
    if (!(e.weight > 0 && e.cooldownPlayMs > 0)) bad("weight / cooldownPlayMs");
    if (e.requiresFlag !== undefined && !flags.has(e.requiresFlag))
      bad("requiresFlag không ai đặt");
    text(e.title, "title");
    text(e.text, "text");
    e.signs?.forEach((s) => text(s, "signs"));
    if (e.hint) text(e.hint.text, "hint");
    if (e.choices.length < 1 || e.choices.length > KY_NGO_CHOICES_MAX) bad("số lựa chọn");
    if (e.choices.every((c) => c.requires)) bad("không có lựa chọn nào không điều kiện");
    if (new Set(e.choices.map((c) => c.id)).size !== e.choices.length) bad("trùng id lựa chọn");
    for (const c of e.choices) {
      text(c.label, `${c.id}.label`);
      ketCuc(c.ok, c.id);
      if (c.fail) ketCuc(c.fail, c.id);
      if (c.fight && !own(MONSTER_BY_ID, c.fight.monsterId)) bad(`quái lạ ${c.fight.monsterId}`);
      // Trùm có chiêu / quái con riêng: server `fightable()` từ chối => `supported()===false` => sự kiện bị loại NGẪM, KHÔNG bao giờ
      // xuất hiện dù bảng khai báo hợp lệ. Bắt ngay ở check:content để khỏi để bảng khai báo trùm mà máy chủ lặng lẽ bỏ (Refs #3470 —
      // C bắt `huyet_hai_lao_ma` bị loại; khớp server `systems/ky-ngo.ts` `fightable()`).
      if (c.fight) {
        const m = MONSTER_BY_ID[c.fight.monsterId];
        if (m?.boss === true)
          bad(`quái trùm ${c.fight.monsterId} (kỳ ngộ chỉ đánh tàn hồn thường, KHÔNG dùng trùm)`);
      }
      if (!!c.fight !== !!c.fail) bad(`${c.id}: fight và fail đi cùng nhau`);
    }
  }
  return out;
}

// ---------- Tin nhắn (chỉ thêm, gửi riêng cho chủ; dùng chung cho mọi loại kỳ ngộ) ----------

export const KY_NGO_MSG = { offer: "kyNgoOffer", choose: "kyNgoChoose" } as const;

/** Server -> chủ: chữ đã lọc theo chỉ số; `null` = đóng hộp. */
export type KyNgoOfferMsg = {
  eventId: string;
  title: string;
  lines: string[];
  choices: { id: string; label: string }[];
} | null;

/** Client -> server. */
export interface KyNgoChooseMsg {
  eventId: string;
  choiceId: string;
}
