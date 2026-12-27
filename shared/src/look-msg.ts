// Tin nhắn đổi ngoại hình / ngoại trang (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 5.2, 8): tên tin, kiểu và bộ đọc KHÔNG TIN.
//
// Hợp đồng (máy chủ đăng ký bằng `this.on(...)` có giới hạn tần suất, `rate-limit.ts`, ở PR máy chủ L1b #1998):
//  - `lookSet` (client -> máy chủ): đổi ô NGOẠI TRANG (tủ đồ). Máy chủ chạy `sanitizeLook(..., mode: "wear")`: ô sai thì GIỮ giá trị cũ, không ném lỗi.
//  - `lookSalon` (client -> máy chủ): đổi ô GỐC (da, mặt, mắt, tóc, màu tóc; `LOOK_MODE_KEYS.salon`) ở Thợ Tóc `npcId` (phải đứng trong `NPC_RANGE`), mất `LOOK_SALON_FEE`
//    Linh thạch trừ lần miễn phí đầu; chỉ giới tính không đổi được.
//  - `lookBuy` (client -> máy chủ): mua mục `shop` `id` ở NPC phục sức `npcId`: trừ ví -> LƯU hồ sơ -> cấp vào kho (chỉ được MẤT, không bao giờ tăng).
//  - `wardrobe` (máy chủ -> CHỦ, riêng tư): các `id` ngoại trang đang sở hữu (KHÔNG gửi `code`: `code` chỉ duy nhất trong một ô). Gửi khi vào phòng,
//    sau cấp / mua / `lookSet` / `lookSalon` (kể cả khi bị từ chối, để client đồng bộ lại).
//  - Tin sai kiểu bị bỏ không trả lời (bộ đọc trả `undefined`).
//  - KHÔNG tăng `PROTOCOL_VERSION`: chỉ thêm tin và trường tuỳ chọn (máy chủ cũ bỏ qua tin mới, client cũ không đọc `wardrobe`).
import { COSMETIC_ID_RE, WARDROBE_MAX } from "./cosmetics";
import { LOOK_STR_MAX } from "./look";

export const LOOK_MSG = {
  set: "lookSet",
  salon: "lookSalon",
  buy: "lookBuy",
  wardrobe: "wardrobe",
} as const;

/**
 * Phí Linh thạch của MỘT lần đổi ngoại hình gốc ở Thợ Tóc (sau lần miễn phí đầu của mỗi nhân vật). **Số tạm của A (L1a): D / E cân lại theo
 * `docs/NGHE_NHO_KINH_TE.md` (một đan hồi huyết cấp 1 giá ~12 Linh thạch)**; một chỗ để sửa.
 */
export const LOOK_SALON_FEE = 200;

/** id NPC trong tin nhắn: chữ thường, số, gạch dưới (như `NPCS`). */
export const LOOK_NPC_ID_RE = /^[a-z][a-z0-9_]{0,39}$/;

export interface LookSetMsg {
  look: string;
}

export interface LookSalonMsg {
  npcId: string;
  look: string;
}

export interface LookBuyMsg {
  npcId: string;
  id: string;
}

/** Máy chủ -> chủ. `salonFree`: còn lần đổi miễn phí; `salonFee`: phí các lần sau (= `LOOK_SALON_FEE`, gửi kèm để client không tự đoán). */
export interface WardrobeMsg {
  owned: string[];
  salonFree: boolean;
  salonFee: number;
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

function field(raw: unknown, key: string): unknown {
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) && hasOwn(raw, key)
    ? (raw as Record<string, unknown>)[key]
    : undefined;
}

/** Chuỗi ngoại hình: không rỗng, <= `LOOK_STR_MAX` (nội dung do `sanitizeLook` quyết, ở đây chỉ chặn kích cỡ). */
function lookStr(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 && v.length <= LOOK_STR_MAX ? v : undefined;
}

export function parseLookSet(raw: unknown): LookSetMsg | undefined {
  const look = lookStr(field(raw, "look"));
  return look === undefined ? undefined : { look };
}

export function parseLookSalon(raw: unknown): LookSalonMsg | undefined {
  const npcId = field(raw, "npcId");
  const look = lookStr(field(raw, "look"));
  if (typeof npcId !== "string" || !LOOK_NPC_ID_RE.test(npcId) || look === undefined)
    return undefined;
  return { npcId, look };
}

export function parseLookBuy(raw: unknown): LookBuyMsg | undefined {
  const npcId = field(raw, "npcId");
  const id = field(raw, "id");
  if (typeof npcId !== "string" || !LOOK_NPC_ID_RE.test(npcId)) return undefined;
  if (typeof id !== "string" || !COSMETIC_ID_RE.test(id)) return undefined;
  return { npcId, id };
}

/** Client đọc `wardrobe` từ máy chủ (có thể mới hơn / lạ): id sai kiểu bị bỏ, tối đa `WARDROBE_MAX`; không phải đối tượng thì `undefined`. */
export function parseWardrobeMsg(raw: unknown): WardrobeMsg | undefined {
  const owned = field(raw, "owned");
  if (!Array.isArray(owned)) return undefined;
  const ids: string[] = [];
  for (const id of owned) {
    if (ids.length >= WARDROBE_MAX) break;
    if (typeof id === "string" && COSMETIC_ID_RE.test(id) && !ids.includes(id)) ids.push(id);
  }
  const fee = field(raw, "salonFee");
  return {
    owned: ids,
    salonFree: field(raw, "salonFree") === true,
    salonFee: typeof fee === "number" && Number.isInteger(fee) && fee >= 0 ? fee : LOOK_SALON_FEE,
  };
}
