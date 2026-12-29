// Đoạt xá (QUYET_DINH_M3 mục 118.8, 119; `docs/THIET_KE_THO_NGUYEN.md` mục 6): khung dữ liệu sự kiện.
// Luật cứng nằm ở CẤU TRÚC kiểu: kết cục không có trường nào làm mất kiếp, tụt cảnh giới hay lấy đồ; người chơi không tự đoạt xá.
// Dữ liệu (DX-1, DX-3) chỉ khai báo; máy chủ quyết định mọi kết quả, client chỉ gửi mã lựa chọn.
import { MONSTER_BY_ID } from "./game";
import { ITEM_BY_ID } from "./items";

export type ChiSoThucHai = "thanThuc" | "daoTam";
/** Nơi sự kiện có thể tìm tới: ngoài trấn hoặc trong trấn. */
export type NoiDoatXa = "duong" | "tran";

/** Trần của một kết cục: dữ liệu vượt trần bị `doatXaViolations` từ chối. */
export const DOAT_XA_TU_VI_PCT_MAX = 2;
export const DOAT_XA_STAT_MAX = 5;
export const DOAT_XA_WEAKEN_MS_MAX = 10 * 60_000;
export const DOAT_XA_TEXT_MAX = 400;
export const DOAT_XA_CHOICES_MAX = 4;

export interface KetCucDoatXa {
  /** Câu báo cho người chơi. */
  log: string;
  /** Tu vi, tính theo phần trăm thanh bậc hiện tại. */
  tuViPct?: number;
  itemId?: string;
  /** Cộng chỉ số thức hải (máy chủ còn áp trần ngày). */
  stat?: Partial<Record<ChiSoThucHai, number>>;
  /** Suy yếu có hạn (ms). */
  weakenMs?: number;
  /** Mở bước kế của chuỗi. */
  setFlag?: string;
}

export interface LuaChonDoatXa {
  id: string;
  label: string;
  /** Chỉ hiện khi đủ chỉ số; mỗi sự kiện phải còn ít nhất một lựa chọn không điều kiện. */
  requires?: { stat: ChiSoThucHai; min: number };
  /** Có `fight` thì đánh thật với tàn hồn: thắng -> `ok`, thua -> `fail`. Không gieo xúc xắc. */
  fight?: { monsterId: string };
  ok: KetCucDoatXa;
  /** Bắt buộc khi có `fight`. */
  fail?: KetCucDoatXa;
}

export interface SuKienDoatXa {
  id: string;
  title: string;
  noi: NoiDoatXa;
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
  choices: LuaChonDoatXa[];
}

const CJK = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const own = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
const inRange = (v: number, max: number): boolean => Number.isFinite(v) && v >= 0 && v <= max;

/** Lỗi của bảng sự kiện (rỗng = hợp lệ). */
export function doatXaViolations(list: readonly SuKienDoatXa[]): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const flags = new Set(
    list.flatMap((e) => e.choices.flatMap((c) => [c.ok.setFlag, c.fail?.setFlag])),
  );
  for (const e of list) {
    const bad = (m: string) => out.push(`${e.id}: ${m}`);
    const text = (t: string, what: string) => {
      if (!t.trim() || t.length > DOAT_XA_TEXT_MAX || CJK.test(t))
        bad(`chữ không hợp lệ (${what})`);
    };
    const ketCuc = (k: KetCucDoatXa, what: string) => {
      text(k.log, `${what}.log`);
      if (k.tuViPct !== undefined && !inRange(k.tuViPct, DOAT_XA_TU_VI_PCT_MAX)) bad("tuViPct");
      if (k.itemId !== undefined && !own(ITEM_BY_ID, k.itemId)) bad(`vật phẩm lạ ${k.itemId}`);
      if (Object.values(k.stat ?? {}).some((v) => !inRange(v, DOAT_XA_STAT_MAX))) bad("stat");
      if (k.weakenMs !== undefined && !inRange(k.weakenMs, DOAT_XA_WEAKEN_MS_MAX)) bad("weakenMs");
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
    if (e.choices.length < 1 || e.choices.length > DOAT_XA_CHOICES_MAX) bad("số lựa chọn");
    if (e.choices.every((c) => c.requires)) bad("không có lựa chọn nào không điều kiện");
    if (new Set(e.choices.map((c) => c.id)).size !== e.choices.length) bad("trùng id lựa chọn");
    for (const c of e.choices) {
      text(c.label, `${c.id}.label`);
      ketCuc(c.ok, c.id);
      if (c.fail) ketCuc(c.fail, c.id);
      if (c.fight && !own(MONSTER_BY_ID, c.fight.monsterId)) bad(`quái lạ ${c.fight.monsterId}`);
      if (!!c.fight !== !!c.fail) bad(`${c.id}: fight và fail đi cùng nhau`);
    }
  }
  return out;
}

// ---------- Tin nhắn (chỉ thêm, gửi riêng cho chủ) ----------

export const DOAT_XA_MSG = { offer: "doatXaOffer", choose: "doatXaChoose" } as const;

/** Server -> chủ: chữ đã lọc theo chỉ số; `null` = đóng hộp. */
export type DoatXaOfferMsg = {
  eventId: string;
  title: string;
  lines: string[];
  choices: { id: string; label: string }[];
} | null;

/** Client -> server. */
export interface DoatXaChooseMsg {
  eventId: string;
  choiceId: string;
}
